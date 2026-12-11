alter function public.log_lead_stage() set search_path = public;
alter function public.log_application_stage() set search_path = public;
alter function public.set_updated_at() set search_path = public;
alter function public.vacancy_is_open(public.vacancies) set search_path = public;
-- Trigger function: never needs to be callable over the REST API.
revoke execute on function public.guard_publish() from public, anon, authenticated;
-- staff_* helpers stay executable: RLS policies call them as the requesting role, and they return false for anon.
