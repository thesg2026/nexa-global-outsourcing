-- NEXA schema. Apply in order: 0001 schema, 0002 rls, 0003 storage.
create extension if not exists pgcrypto;

-- ---------- enums ----------
create type content_status as enum ('draft','in_review','published','archived');
create type staff_role as enum ('super_admin','director','content_manager','market_manager','recruiter');
create type lead_status as enum ('new','in_review','contacted','qualified','proposal_sent','won','lost','spam');
create type application_stage as enum ('new','screening','shortlisted','interview','offer','hired','rejected','withdrawn');
create type vacancy_status as enum ('draft','published','paused','closed');
create type price_type as enum ('fixed','from','range','custom');
create type notification_status as enum ('queued','sent','failed','dead');

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- staff ----------
create table staff_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role staff_role not null,
  markets text[] not null default '{}',          -- e.g. {au,uk,us}; empty = none unless super_admin/director
  can_publish boolean not null default false,
  can_access_recruiting boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger staff_profiles_u before update on staff_profiles for each row execute function set_updated_at();

-- ---------- markets / industries ----------
create table markets (
  slug text primary key check (slug in ('au','uk','us')),
  name text not null,
  sort int not null default 0,
  timezone text not null,               -- IANA, client-side time zone
  collaboration_hours text,
  working_language text not null default 'English',
  terminology jsonb not null default '{}',
  supported_tools text[] not null default '{}',
  relationship_lead_name text,
  relationship_lead_title text,
  contact_email text,                   -- routing target for enquiries
  body jsonb not null default '{}',
  status content_status not null default 'draft',
  updated_at timestamptz not null default now()
);

create table industry_groups (
  slug text primary key,
  name text not null,
  sort int not null default 0
);

create table industries (
  slug text primary key,
  group_slug text not null references industry_groups(slug),
  name text not null,
  summary text not null,
  finance_work text not null,
  confirmed_scope boolean not null default false,  -- show as capability only after NEXA confirms
  related_service_slugs text[] not null default '{}',
  status content_status not null default 'draft',
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- services and pricing ----------
create table service_groups (
  slug text primary key,
  name text not null,
  sort int not null default 0
);

create table services (
  slug text primary key,
  kind text not null check (kind in ('core','workstream')),
  group_slug text references service_groups(slug),
  name text not null,
  summary text not null,
  scope text not null,
  deliverables text[] not null default '{}',
  client_supplies text[] not null default '{}',
  approval_owner text,
  pricing_basis text not null,
  related_slugs text[] not null default '{}',
  own_page boolean not null default true,         -- false = section within a broader page
  parent_slug text,                                -- page this section is grouped under
  status content_status not null default 'draft',
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table engagement_models (
  slug text primary key,
  name text not null,
  buys text not null,
  price_presentation text not null,
  sort int not null default 0,
  status content_status not null default 'draft'
);

-- A rate is only public when status = 'published' AND approved_at is not null.
create table rates (
  id uuid primary key default gen_random_uuid(),
  service_slug text references services(slug) on delete cascade,
  model_slug text references engagement_models(slug) on delete cascade,
  label text not null,
  price_type price_type not null default 'custom',
  amount_min numeric(12,2),
  amount_max numeric(12,2),
  currency char(3) not null default 'USD',
  unit text,                         -- e.g. 'per month'
  limits text,                       -- volume limits
  inclusions text[] not null default '{}',
  addons text[] not null default '{}',
  setup_fee numeric(12,2),
  tax_note text,
  assumptions text,
  status content_status not null default 'draft',
  approved_at timestamptz,
  approved_by uuid references staff_profiles(id),
  updated_at timestamptz not null default now(),
  check (service_slug is not null or model_slug is not null),
  check (price_type = 'custom' or amount_min is not null)
);

-- ---------- pages, revisions ----------
create table content_pages (
  slug text primary key,                 -- 'home','about','why-nexa','contact','privacy','terms', ...
  title text not null,
  meta_description text,
  status content_status not null default 'draft',
  published_revision uuid,
  updated_at timestamptz not null default now()
);
create table content_revisions (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null references content_pages(slug) on delete cascade,
  version int not null,
  blocks jsonb not null,                 -- structured blocks, validated app-side
  status content_status not null default 'draft',
  created_by uuid references staff_profiles(id),
  created_at timestamptz not null default now(),
  unique (page_slug, version)
);
alter table content_pages add constraint content_pages_pub_fk
  foreign key (published_revision) references content_revisions(id) deferrable initially deferred;

create table faqs (
  id uuid primary key default gen_random_uuid(),
  scope text not null default 'global',  -- 'global' or a service/market/industry slug
  question text not null,
  answer text not null,
  sort int not null default 0,
  status content_status not null default 'draft'
);

create table site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- leads ----------
create table leads (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,         -- idempotency key from the browser
  enquiry_type text not null check (enquiry_type in ('quote','partnership')),
  client_type text check (client_type in ('business','accounting_firm')),
  market text check (market in ('au','uk','us','other')),
  services text[] not null default '{}',
  full_finance_function boolean not null default false,
  plan text,
  name text not null,
  email text not null,
  company text not null,
  country text not null,
  software text,
  workload text,
  desired_start date,
  message text,
  source_url text,
  campaign jsonb not null default '{}',
  status lead_status not null default 'new',
  owner_id uuid references staff_profiles(id),
  priority smallint not null default 0,
  next_follow_up date,
  duplicate_of uuid references leads(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_status_idx on leads(status, created_at desc);
create index leads_market_idx on leads(market);
create index leads_email_idx on leads(lower(email));
create trigger leads_u before update on leads for each row execute function set_updated_at();

create table lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  author_id uuid references staff_profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);
create table lead_stage_history (
  id bigserial primary key,
  lead_id uuid not null references leads(id) on delete cascade,
  from_status lead_status,
  to_status lead_status not null,
  actor_id uuid,
  at timestamptz not null default now()
);
create or replace function log_lead_stage() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    insert into lead_stage_history(lead_id, from_status, to_status, actor_id) values (new.id, null, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into lead_stage_history(lead_id, from_status, to_status, actor_id) values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end $$;
create trigger leads_stage after insert or update on leads for each row execute function log_lead_stage();

-- ---------- careers ----------
create table vacancies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  department text not null,
  location text not null,
  employment_type text not null,
  work_mode text not null,
  experience text,
  purpose text not null,
  responsibilities text[] not null default '{}',
  qualifications text[] not null default '{}',
  working_hours text,
  compensation text,                         -- only when NEXA approves
  screening_questions jsonb not null default '[]',
  status vacancy_status not null default 'draft',
  opens_at timestamptz,
  closes_at timestamptz,
  timezone text not null default 'Asia/Kathmandu',
  recruiter_id uuid references staff_profiles(id),
  alert_emails text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger vacancies_u before update on vacancies for each row execute function set_updated_at();

-- Single source of truth for "is this role accepting applications now".
create or replace function vacancy_is_open(v vacancies) returns boolean language sql stable as $$
  select v.status = 'published'
     and (v.opens_at is null or v.opens_at <= now())
     and (v.closes_at is null or v.closes_at > now())
$$;

create table applications (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  reference text not null unique,
  vacancy_id uuid not null references vacancies(id),
  full_name text not null,
  email text not null,
  phone text,
  location text,
  years_experience numeric(4,1),
  links text[] not null default '{}',
  answers jsonb not null default '{}',
  cv_path text,                              -- key in private bucket 'cvs'
  cv_confirmed boolean not null default false,
  stage application_stage not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index applications_vac_idx on applications(vacancy_id, stage);
create trigger applications_u before update on applications for each row execute function set_updated_at();

create table application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  author_id uuid references staff_profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);
create table application_stage_history (
  id bigserial primary key,
  application_id uuid not null references applications(id) on delete cascade,
  from_stage application_stage,
  to_stage application_stage not null,
  actor_id uuid,
  at timestamptz not null default now()
);
create or replace function log_application_stage() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    insert into application_stage_history(application_id, from_stage, to_stage, actor_id) values (new.id, null, new.stage, auth.uid());
  elsif new.stage is distinct from old.stage then
    insert into application_stage_history(application_id, from_stage, to_stage, actor_id) values (new.id, old.stage, new.stage, auth.uid());
  end if;
  return new;
end $$;
create trigger applications_stage after insert or update on applications for each row execute function log_application_stage();

-- ---------- notifications and audit ----------
create table notifications (
  id uuid primary key default gen_random_uuid(),
  kind text not null,                        -- lead_ack, lead_staff, application_ack, application_staff
  recipient text not null,
  payload jsonb not null default '{}',       -- no CVs, no sensitive notes
  status notification_status not null default 'queued',
  attempts int not null default 0,
  last_error text,
  next_attempt_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_due_idx on notifications(status, next_attempt_at);

create table audit_log (
  id bigserial primary key,
  actor_id uuid,
  action text not null,                      -- publish, price_change, role_change, assign, export, cv_access ...
  target_type text not null,
  target_id text,
  at timestamptz not null default now(),
  detail jsonb not null default '{}'         -- never CV contents, secrets or unneeded personal data
);
create index audit_at_idx on audit_log(at desc);
