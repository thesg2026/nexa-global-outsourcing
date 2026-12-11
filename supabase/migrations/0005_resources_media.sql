create table resources (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('article','case_study','sample','checklist','testimonial','logo','certification')),
  slug text not null,
  title text not null,
  summary text,
  body jsonb not null default '[]',
  meta jsonb not null default '{}',
  evidence_note text,
  permission_confirmed boolean not null default false,
  status content_status not null default 'draft',
  sort int not null default 0,
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);
create trigger resources_u before update on resources for each row execute function set_updated_at();

create table media_assets (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  alt_text text,
  caption text,
  source_note text,
  mime text,
  bytes bigint,
  uploaded_by uuid references staff_profiles(id),
  created_at timestamptz not null default now()
);

alter table resources enable row level security;
alter table media_assets enable row level security;

-- Public sees published resources only; client-evidence kinds also need confirmed permission.
create policy pub_resources on resources for select
  using (status = 'published' and (kind in ('article','sample','checklist','certification') or permission_confirmed));
create policy staff_read_resources on resources for select using (staff_active());
create policy staff_ins_resources on resources for insert with check (staff_can_edit_content());
create policy staff_upd_resources on resources for update using (staff_can_edit_content()) with check (staff_can_edit_content());
create trigger resources_guard before insert or update on resources for each row execute function guard_publish();

create policy staff_read_media on media_assets for select using (staff_active());
create policy staff_ins_media on media_assets for insert with check (staff_can_edit_content());
create policy staff_upd_media on media_assets for update using (staff_can_edit_content()) with check (staff_can_edit_content());
create policy staff_del_media on media_assets for delete using (staff_can_publish());
create policy pub_media on media_assets for select using (true);

create policy staff_write_settings_ins on site_settings for insert with check (staff_can_publish());
create policy staff_write_settings_upd on site_settings for update using (staff_can_publish()) with check (staff_can_publish());

-- Revert a page to an earlier revision as a NEW draft revision (never overwrites history).
create or replace function restore_revision(p_revision uuid) returns uuid
language plpgsql security invoker set search_path = public as $$
declare r content_revisions; nv int; nid uuid;
begin
  select * into r from content_revisions where id = p_revision;
  if r.id is null then raise exception 'revision not found'; end if;
  select coalesce(max(version),0)+1 into nv from content_revisions where page_slug = r.page_slug;
  insert into content_revisions(page_slug, version, blocks, status, created_by)
    values (r.page_slug, nv, r.blocks, 'draft', auth.uid()) returning id into nid;
  return nid;
end $$;

-- Publish a revision atomically; the prior public version stays live until this runs.
create or replace function publish_revision(p_revision uuid) returns void
language plpgsql security invoker set search_path = public as $$
declare r content_revisions;
begin
  if not staff_can_publish() then raise exception 'publish permission required'; end if;
  select * into r from content_revisions where id = p_revision;
  if r.id is null then raise exception 'revision not found'; end if;
  update content_revisions set status = 'published' where id = r.id;
  update content_pages set published_revision = r.id, status = 'published', updated_at = now() where slug = r.page_slug;
end $$;
revoke execute on function restore_revision(uuid), publish_revision(uuid) from public, anon;

revoke select on media_assets from anon;
grant select (id, path, alt_text, caption) on media_assets to anon;
