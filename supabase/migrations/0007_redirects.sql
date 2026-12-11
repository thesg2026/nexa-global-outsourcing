create table redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text not null unique check (from_path like '/%' and from_path not like '%//%'),
  to_path text not null check (to_path like '/%' or to_path like 'https://%'),
  permanent boolean not null default true,
  note text,
  created_by uuid references staff_profiles(id),
  created_at timestamptz not null default now(),
  check (from_path <> to_path)
);
alter table redirects enable row level security;
create policy pub_redirects on redirects for select using (true);
create policy staff_ins_redirects on redirects for insert with check (staff_can_publish());
create policy staff_upd_redirects on redirects for update using (staff_can_publish()) with check (staff_can_publish());
create policy staff_del_redirects on redirects for delete using (staff_can_publish());
