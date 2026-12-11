-- Row level security. Anonymous users read published content only.
-- Leads, applications, notifications and audit rows are written by server routes
-- using the service role key (which bypasses RLS); there are no anon insert policies.

create or replace function staff_active() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from staff_profiles where id = auth.uid() and active)
$$;
create or replace function staff_role_of() returns staff_role language sql stable security definer set search_path = public as $$
  select role from staff_profiles where id = auth.uid() and active
$$;
create or replace function staff_can_market(m text) returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from staff_profiles p where p.id = auth.uid() and p.active
    and (p.role in ('super_admin','director') or m = any(p.markets)))
$$;
create or replace function staff_can_publish() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from staff_profiles p where p.id = auth.uid() and p.active
    and (p.role in ('super_admin','director') or p.can_publish))
$$;
create or replace function staff_can_edit_content() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from staff_profiles p where p.id = auth.uid() and p.active
    and p.role in ('super_admin','director','content_manager','market_manager'))
$$;
create or replace function staff_recruiter_for(v uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from staff_profiles p where p.id = auth.uid() and p.active and (
    p.role = 'super_admin'
    or (p.role = 'director' and p.can_access_recruiting)
    or (p.role = 'recruiter' and exists(select 1 from vacancies x where x.id = v and x.recruiter_id = p.id))))
$$;

do $$
declare t text;
begin
  foreach t in array array['staff_profiles','markets','industry_groups','industries','service_groups','services',
    'engagement_models','rates','content_pages','content_revisions','faqs','site_settings','leads','lead_notes',
    'lead_stage_history','vacancies','applications','application_notes','application_stage_history',
    'notifications','audit_log'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

-- ---- public read of published content ----
create policy pub_markets on markets for select using (status = 'published');
create policy pub_industry_groups on industry_groups for select using (true);
create policy pub_industries on industries for select using (status = 'published' and confirmed_scope);
create policy pub_service_groups on service_groups for select using (true);
create policy pub_services on services for select using (status = 'published');
create policy pub_models on engagement_models for select using (status = 'published');
create policy pub_rates on rates for select using (status = 'published' and approved_at is not null);
create policy pub_pages on content_pages for select using (status = 'published');
create policy pub_faqs on faqs for select using (status = 'published');
create policy pub_settings on site_settings for select using (key like 'public.%');
create policy pub_vacancies on vacancies for select using (status in ('published','closed'));
-- published revision only
create policy pub_revisions on content_revisions for select
  using (exists(select 1 from content_pages p where p.published_revision = content_revisions.id and p.status = 'published'));

-- ---- staff: content ----
create policy staff_self on staff_profiles for select using (id = auth.uid() or staff_role_of() = 'super_admin');
create policy staff_admin_write on staff_profiles for all using (staff_role_of() = 'super_admin') with check (staff_role_of() = 'super_admin');

do $$
declare t text;
begin
  foreach t in array array['industry_groups','industries','service_groups','services','engagement_models','faqs','site_settings','content_pages','content_revisions'] loop
    execute format('create policy staff_read_%1$s on %1$I for select using (staff_active())', t);
    execute format('create policy staff_edit_%1$s on %1$I for insert with check (staff_can_edit_content())', t);
    execute format('create policy staff_upd_%1$s on %1$I for update using (staff_can_edit_content()) with check (staff_can_edit_content())', t);
  end loop;
end $$;

-- status = published may only be set by a publisher. Enforced here so direct API calls cannot bypass it.
create or replace function guard_publish() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT' and new.status::text = 'published' and auth.uid() is not null and not staff_can_publish())
     or (tg_op = 'UPDATE' and new.status::text = 'published' and old.status::text <> 'published' and auth.uid() is not null and not staff_can_publish()) then
    raise exception 'publish permission required';
  end if;
  return new;
end $$;
do $$
declare t text;
begin
  foreach t in array array['services','engagement_models','rates','industries','markets','faqs','content_pages','content_revisions'] loop
    execute format('create trigger %1$s_guard before insert or update on %1$I for each row execute function guard_publish()', t);
  end loop;
end $$;

create policy staff_read_markets on markets for select using (staff_active());
create policy staff_upd_markets on markets for update using (staff_can_market(slug) and staff_can_edit_content()) with check (staff_can_market(slug));
create policy staff_read_rates on rates for select using (staff_active());
create policy staff_ins_rates on rates for insert with check (staff_can_edit_content());
create policy staff_upd_rates on rates for update using (staff_can_edit_content()) with check (staff_can_edit_content());

-- ---- staff: leads (market scope) ----
create policy staff_leads_read on leads for select using (staff_active() and coalesce(market,'other') in ('au','uk','us','other') and
  (staff_role_of() in ('super_admin','director') or staff_can_market(market)));
create policy staff_leads_upd on leads for update using (staff_can_market(market) and staff_role_of() <> 'recruiter')
  with check (staff_can_market(market));
create policy staff_lead_notes_r on lead_notes for select using (exists(select 1 from leads l where l.id = lead_id));
create policy staff_lead_notes_w on lead_notes for insert with check (exists(select 1 from leads l where l.id = lead_id and staff_can_market(l.market)));
create policy staff_lead_hist_r on lead_stage_history for select using (exists(select 1 from leads l where l.id = lead_id));

-- ---- staff: recruiting ----
create policy staff_vac_all on vacancies for select using (staff_active() and (staff_role_of() <> 'recruiter' or recruiter_id = auth.uid()));
create policy staff_vac_w on vacancies for insert with check (staff_role_of() in ('super_admin') or (staff_role_of()='director'));
create policy staff_vac_u on vacancies for update using (staff_recruiter_for(id)) with check (staff_recruiter_for(id));
create policy staff_app_r on applications for select using (staff_recruiter_for(vacancy_id));
create policy staff_app_u on applications for update using (staff_recruiter_for(vacancy_id)) with check (staff_recruiter_for(vacancy_id));
create policy staff_appnote_r on application_notes for select using (exists(select 1 from applications a where a.id = application_id and staff_recruiter_for(a.vacancy_id)));
create policy staff_appnote_w on application_notes for insert with check (exists(select 1 from applications a where a.id = application_id and staff_recruiter_for(a.vacancy_id)));
create policy staff_apphist_r on application_stage_history for select using (exists(select 1 from applications a where a.id = application_id and staff_recruiter_for(a.vacancy_id)));

-- ---- notifications / audit: super admin read only; writes via service role ----
create policy notif_read on notifications for select using (staff_role_of() = 'super_admin');
create policy audit_read on audit_log for select using (staff_role_of() = 'super_admin');

-- ---- column-level limits for anonymous reads ----
-- RLS filters rows; these grants hide internal columns (recruiter, alert recipients, routing emails).
revoke select on vacancies from anon;
grant select (id, slug, title, department, location, employment_type, work_mode, experience, purpose,
  responsibilities, qualifications, working_hours, compensation, screening_questions, status,
  opens_at, closes_at, timezone) on vacancies to anon;
revoke select on markets from anon;
grant select (slug, name, sort, timezone, collaboration_hours, working_language, terminology,
  supported_tools, relationship_lead_name, relationship_lead_title, body, status) on markets to anon;
revoke select on rates from anon;
grant select (id, service_slug, model_slug, label, price_type, amount_min, amount_max, currency, unit,
  limits, inclusions, addons, setup_fee, tax_note, assumptions, status, approved_at) on rates to anon;
