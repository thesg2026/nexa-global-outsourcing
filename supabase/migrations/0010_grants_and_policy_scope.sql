-- This project does not auto-grant table privileges to the API roles, so grant them explicitly.
-- RLS policies still decide which rows are visible; these grants only make the policies reachable.

-- Anonymous visitors: read published content tables (rows filtered by the pub_* policies).
grant select on services, engagement_models, industries, industry_groups, service_groups,
  content_pages, content_revisions, faqs, site_settings, resources to anon;

-- Signed-in staff: table access, narrowed by RLS and by the absence of write policies on private tables.
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- The audit and notification tables are written only by the server (service role).
revoke insert, update, delete on audit_log, notifications from authenticated;

-- History triggers must write rows even though staff have no insert policy on the history tables.
create or replace function log_lead_stage() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into lead_stage_history(lead_id, from_status, to_status, actor_id) values (new.id, null, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into lead_stage_history(lead_id, from_status, to_status, actor_id) values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end $$;
create or replace function log_application_stage() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into application_stage_history(application_id, from_stage, to_stage, actor_id) values (new.id, null, new.stage, auth.uid());
  elsif new.stage is distinct from old.stage then
    insert into application_stage_history(application_id, from_stage, to_stage, actor_id) values (new.id, old.stage, new.stage, auth.uid());
  end if;
  return new;
end $$;
revoke execute on function log_lead_stage(), log_application_stage() from public, anon, authenticated;

-- Public-facing policies on tables with internal columns apply to anonymous visitors only,
-- so a signed-in non-staff account can never read recruiter, alert-email or routing columns.
drop policy pub_vacancies on vacancies;
create policy pub_vacancies on vacancies for select to anon using (status in ('published','closed'));
drop policy pub_markets on markets;
create policy pub_markets on markets for select to anon using (status = 'published');
drop policy pub_rates on rates;
create policy pub_rates on rates for select to anon using (status = 'published' and approved_at is not null);
