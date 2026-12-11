-- Public marketing assets and private candidate files are separate buckets.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml','application/pdf']),
  ('cvs',   'cvs',   false, 5242880, array['application/pdf'])
on conflict (id) do nothing;

-- media: anyone reads, content editors write
create policy media_read on storage.objects for select using (bucket_id = 'media');
create policy media_write on storage.objects for insert with check (bucket_id = 'media' and public.staff_can_edit_content());
create policy media_update on storage.objects for update using (bucket_id = 'media' and public.staff_can_edit_content());
create policy media_delete on storage.objects for delete using (bucket_id = 'media' and public.staff_can_publish());

-- cvs: no anon access at all. Uploads and signed URLs are issued by server routes (service role)
-- after checking the staff member's vacancy permission. No client-side policy is granted on purpose.
