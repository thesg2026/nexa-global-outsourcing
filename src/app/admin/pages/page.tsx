import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireContentEditor, fd } from '@/lib/admin';
import { sessionClient } from '@/lib/supabase/server';
import { defaultPages } from '@/content/pages';

export const dynamic = 'force-dynamic';

export default async function Pages() {
  await requireContentEditor();
  const sb = await sessionClient();
  const { data: pages } = await sb.from('content_pages').select('slug, title, status, updated_at').order('slug');
  const existing = new Set((pages ?? []).map((p) => p.slug));
  const missing = Object.keys(defaultPages).filter((s) => !existing.has(s));

  async function create(form: FormData) {
    'use server';
    await requireContentEditor();
    const slug = fd(form, 'slug');
    const def = defaultPages[slug];
    if (!def) return;
    const sb = await sessionClient();
    const { error } = await sb.from('content_pages').insert({ slug, title: def.title, meta_description: def.description, status: 'draft' });
    if (!error) {
      await sb.from('content_revisions').insert({ page_slug: slug, version: 1, blocks: def.blocks, status: 'draft' });
    }
    redirect(`/admin/pages/${slug}`);
  }

  return (
    <>
      <h1 className="text-3xl">Pages</h1>
      <ul className="mt-6 space-y-2">
        {(pages ?? []).map((p) => <li key={p.slug} className="card flex justify-between"><Link href={`/admin/pages/${p.slug}`} className="font-semibold">{p.title} <span className="font-normal text-ink-soft">/{p.slug}</span></Link><span className="text-sm">{p.status}</span></li>)}
      </ul>
      {missing.length > 0 && (
        <form action={create} className="mt-8 flex flex-wrap items-end gap-2">
          <div><label className="label" htmlFor="slug">Bring a default page into the editor</label>
            <select id="slug" name="slug" className="input">{missing.map((s) => <option key={s} value={s}>{defaultPages[s].title}</option>)}</select></div>
          <button className="btn-gold">Create draft</button>
        </form>
      )}
      <p className="mt-6 text-sm text-ink-soft">Unpublished pages keep showing the reviewed default copy on the public site.</p>
    </>
  );
}
