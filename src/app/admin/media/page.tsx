import { revalidatePath } from 'next/cache';
import { requireContentEditor, canPublish, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'];
const MAX = 10 * 1024 * 1024;

export default async function Media({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const staff = await requireContentEditor();
  const sp = await searchParams;
  const sb = await sessionClient();
  const { data: assets } = await sb.from('media_assets').select('*').order('created_at', { ascending: false });
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;

  async function upload(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0 || file.size > MAX || !ALLOWED.includes(file.type)) return;
    const alt = fd(form, 'alt_text');
    if (file.type.startsWith('image/') && !alt) return; // alt text is required for images
    const safe = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
    const path = `${new Date().getFullYear()}/${crypto.randomUUID().slice(0, 8)}-${safe}`;
    const sb = await sessionClient();
    const up = await sb.storage.from('media').upload(path, file, { contentType: file.type });
    if (up.error) return;
    await sb.from('media_assets').insert({ path, alt_text: alt || null, caption: fd(form, 'caption') || null, source_note: fd(form, 'source_note') || null, mime: file.type, bytes: file.size, uploaded_by: s.id });
    await audit(s.id, 'media_upload', 'media', path);
    revalidatePath('/admin/media');
  }

  async function updateMeta(form: FormData) {
    'use server';
    await requireContentEditor();
    const sb = await sessionClient();
    await sb.from('media_assets').update({ alt_text: fd(form, 'alt_text') || null, caption: fd(form, 'caption') || null, source_note: fd(form, 'source_note') || null }).eq('id', fd(form, 'id'));
    revalidatePath('/admin/media');
  }

  async function remove(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    const path = fd(form, 'path');
    // Usage check: refuse while the file path appears in any page revision or resource.
    const { data: inUse } = await sb.rpc('media_in_use', { p_path: path });
    if (inUse !== false) return; // unknown or in use: do not delete
    await sb.storage.from('media').remove([path]);
    await sb.from('media_assets').delete().eq('id', fd(form, 'id'));
    await audit(s.id, 'media_delete', 'media', path);
    revalidatePath('/admin/media');
  }

  return (
    <>
      <h1 className="text-3xl">Media library</h1>
      <form action={upload} className="card mt-6 grid gap-3 md:grid-cols-2">
        <div><label className="label" htmlFor="file">File (image or PDF, up to 10 MB)</label><input id="file" name="file" type="file" required accept={ALLOWED.join(',')} className="input" /></div>
        <div><label className="label" htmlFor="alt_text">Alt text (required for images)</label><input id="alt_text" name="alt_text" className="input" /></div>
        <div><label className="label" htmlFor="caption">Caption</label><input id="caption" name="caption" className="input" /></div>
        <div><label className="label" htmlFor="source_note">Source or licence</label><input id="source_note" name="source_note" className="input" placeholder="NEXA photo, licensed stock (provider, licence id), illustration" /></div>
        <div><button className="btn-gold">Upload</button></div>
      </form>
      <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(assets ?? []).map((a) => (
          <li key={a.id} className="card">
            {a.mime?.startsWith('image/') ? <img src={base + a.path} alt={a.alt_text ?? ''} className="mb-3 h-40 w-full rounded-lg object-cover" /> : <p className="mb-3 text-sm">PDF</p>}
            <p className="break-all text-xs text-ink-soft">{a.path}</p>
            <form action={updateMeta} className="mt-2 space-y-2"><input type="hidden" name="id" value={a.id} />
              <input name="alt_text" defaultValue={a.alt_text ?? ''} aria-label="Alt text" placeholder="Alt text" className="input" />
              <input name="caption" defaultValue={a.caption ?? ''} aria-label="Caption" placeholder="Caption" className="input" />
              <input name="source_note" defaultValue={a.source_note ?? ''} aria-label="Source or licence" placeholder="Source or licence" className="input" />
              <button className="btn-outline !min-h-9">Save</button></form>
            {canPublish(staff) && <form action={remove} className="mt-2"><input type="hidden" name="id" value={a.id} /><input type="hidden" name="path" value={a.path} /><button className="text-sm underline">Delete (blocked while in use)</button></form>}
          </li>
        ))}
      </ul>
    </>
  );
}
