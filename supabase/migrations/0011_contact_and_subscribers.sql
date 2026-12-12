-- General contact / callback messages and newsletter subscribers. Public forms write through the server API (service role);
-- anon and authenticated users have no direct access. Staff read and update through RLS.

create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  submission_id uuid not null unique,
  kind text not null default 'message' check (kind in ('message','callback')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (char_length(phone) <= 40),
  company text check (char_length(company) <= 160),
  market text not null default 'other' check (market in ('au','uk','us','other')),
  topic text check (char_length(topic) <= 80),
  preferred_time text check (char_length(preferred_time) <= 120),
  message text check (char_length(message) <= 2000),
  source_url text check (char_length(source_url) <= 500),
  status text not null default 'new' check (status in ('new','in_review','replied','closed','spam'))
);
create index contact_messages_created_idx on contact_messages (created_at desc);

create table subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null check (char_length(email) between 3 and 200),
  market text not null default 'other' check (market in ('au','uk','us','other')),
  source_url text check (char_length(source_url) <= 500),
  status text not null default 'pending' check (status in ('pending','active','unsubscribed'))
);
create unique index subscribers_email_uq on subscribers (lower(email));

alter table contact_messages enable row level security;
alter table subscribers enable row level security;

create policy staff_msgs_read on contact_messages for select
  using (staff_active() and staff_role_of() not in ('recruiter','content_manager') and (staff_role_of() in ('super_admin','director') or staff_can_market(market)));
create policy staff_msgs_upd on contact_messages for update
  using (staff_active() and staff_role_of() not in ('recruiter','content_manager') and staff_can_market(market))
  with check (staff_can_market(market));
create policy staff_subs_read on subscribers for select
  using (staff_active() and staff_role_of() in ('super_admin','director','market_manager'));

revoke all on contact_messages, subscribers from anon, authenticated;
grant select, update on contact_messages to authenticated;
grant select on subscribers to authenticated;
grant all on contact_messages, subscribers to service_role;
