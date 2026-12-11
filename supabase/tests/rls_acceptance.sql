-- Role-by-role access test. Run in the Supabase SQL editor (or via the MCP execute_sql tool) on a NON-PRODUCTION project.
-- It builds fixtures, switches database roles, and ends by raising an exception so that nothing is saved.
-- Read the RESULTS in the error text; every line should match its "(expect ...)" note.
do $$
declare
  out text := ''; n int;
  u_mm uuid := gen_random_uuid(); u_cm uuid := gen_random_uuid(); u_rec uuid := gen_random_uuid(); u_dir uuid := gen_random_uuid(); u_rec2 uuid := gen_random_uuid();
  v1 uuid; v2 uuid; l_au uuid; l_uk uuid;
begin
  insert into auth.users(id, email, instance_id, aud, role) select x, x::text||'@test.invalid', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'
    from unnest(array[u_mm,u_cm,u_rec,u_dir,u_rec2]) x;
  insert into staff_profiles(id, full_name, role, markets, can_publish) values
    (u_mm,'MM','market_manager','{au}',false),(u_cm,'CM','content_manager','{}',false),
    (u_rec,'REC1','recruiter','{}',false),(u_rec2,'REC2','recruiter','{}',false),(u_dir,'DIR','director','{}',false);
  insert into vacancies(slug,title,department,location,employment_type,work_mode,purpose,status,recruiter_id,alert_emails)
    values ('t-pub','Pub','d','l','e','w','p','published',u_rec,array['secret@x.invalid']) returning id into v1;
  insert into vacancies(slug,title,department,location,employment_type,work_mode,purpose,status,recruiter_id)
    values ('t-draft','Draft','d','l','e','w','p','draft',u_rec2) returning id into v2;
  insert into applications(submission_id,reference,vacancy_id,full_name,email,cv_confirmed) values
    (gen_random_uuid(),'T-1',v1,'A','a@x.invalid',true),(gen_random_uuid(),'T-2',v2,'B','b@x.invalid',true);
  insert into leads(submission_id,enquiry_type,market,name,email,company,country) values (gen_random_uuid(),'quote','au','L1','l1@x.invalid','C','AU') returning id into l_au;
  insert into leads(submission_id,enquiry_type,market,name,email,company,country) values (gen_random_uuid(),'quote','uk','L2','l2@x.invalid','C','UK') returning id into l_uk;

  set local role anon;
  select count(*) into n from services; out := out || format('anon sees draft services: %s (expect 0)%s', n, E'\n');
  select count(*) into n from vacancies; out := out || format('anon sees vacancies: %s (expect 1)%s', n, E'\n');
  begin perform alert_emails from vacancies; out := out || E'anon read alert_emails: ALLOWED (BAD)\n'; exception when others then out := out || E'anon read alert_emails: denied (ok)\n'; end;
  begin perform contact_email from markets; out := out || E'anon read market contact_email: ALLOWED (BAD)\n'; exception when others then out := out || E'anon read market contact_email: denied (ok)\n'; end;
  begin select count(*) into n from leads; out := out || format('anon leads rows: %s (BAD if >0)%s', n, E'\n'); exception when others then out := out || E'anon leads: denied (ok)\n'; end;
  begin select count(*) into n from applications; out := out || format('anon applications rows: %s (BAD if >0)%s', n, E'\n'); exception when others then out := out || E'anon applications: denied (ok)\n'; end;
  begin select count(*) into n from audit_log; out := out || format('anon audit rows: %s%s', n, E'\n'); exception when others then out := out || E'anon audit: denied (ok)\n'; end;
  begin insert into leads(submission_id,enquiry_type,market,name,email,company,country) values (gen_random_uuid(),'quote','au','X','x@x.invalid','C','AU'); out := out || E'anon insert lead: ALLOWED (BAD)\n'; exception when others then out := out || E'anon insert lead: blocked (ok)\n'; end;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub',u_mm,'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from leads; out := out || format('market manager (au) sees leads: %s (expect 1)%s', n, E'\n');
  update leads set status='contacted' where id = l_uk; get diagnostics n = row_count; out := out || format('market manager updates uk lead: %s (expect 0)%s', n, E'\n');
  update leads set status='contacted' where id = l_au; get diagnostics n = row_count; out := out || format('market manager updates au lead: %s (expect 1)%s', n, E'\n');
  select count(*) into n from applications; out := out || format('market manager sees applications: %s (expect 0)%s', n, E'\n');
  begin update services set status='published' where slug='monthly-bookkeeping'; get diagnostics n = row_count; out := out || format('market manager publishes: %s rows (expect blocked or 0)%s', n, E'\n'); exception when others then out := out || format('market manager publishes: blocked (%s)%s', sqlerrm, E'\n'); end;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub',u_cm,'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from leads; out := out || format('content manager sees leads: %s (expect 0)%s', n, E'\n');
  begin update services set status='published' where slug='monthly-bookkeeping'; out := out || E'content manager publishes: ALLOWED (BAD)\n'; exception when others then out := out || E'content manager publishes: blocked (ok)\n'; end;
  update services set status='in_review' where slug='monthly-bookkeeping'; get diagnostics n = row_count; out := out || format('content manager submits for review: %s (expect 1)%s', n, E'\n');
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub',u_rec,'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from applications; out := out || format('recruiter1 sees applications: %s (expect 1)%s', n, E'\n');
  select count(*) into n from leads; out := out || format('recruiter sees leads: %s (expect 0)%s', n, E'\n');
  update applications set stage='shortlisted' where vacancy_id = v2; get diagnostics n = row_count; out := out || format('recruiter1 shortlists unassigned candidate: %s (expect 0)%s', n, E'\n');
  update applications set stage='shortlisted' where vacancy_id = v1; get diagnostics n = row_count; out := out || format('recruiter1 shortlists own candidate: %s (expect 1)%s', n, E'\n');
  reset role;
  select count(*) into n from application_stage_history where to_stage='shortlisted'; out := out || format('stage history rows: %s (expect 1)%s', n, E'\n');

  update staff_profiles set active=false where id = u_mm;
  perform set_config('request.jwt.claims', json_build_object('sub',u_mm,'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from leads; out := out || format('deactivated staff sees leads: %s (expect 0)%s', n, E'\n');
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub',u_dir,'role','authenticated')::text, true);
  set local role authenticated;
  update services set status='published' where slug='monthly-bookkeeping'; get diagnostics n = row_count; out := out || format('director publishes: %s (expect 1)%s', n, E'\n');
  reset role;
  perform set_config('request.jwt.claims', '', true);   -- a real anonymous request carries no user
  set local role anon;
  select count(*) into n from services; out := out || format('anon sees published services: %s (expect 1)%s', n, E'\n');
  reset role;

  raise exception E'RESULTS\n%', out;   -- aborts the transaction: nothing is saved
end $$;
