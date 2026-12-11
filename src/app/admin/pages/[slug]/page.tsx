import { notFound, redirect } from 'next/navigation';
import { requireContentEditor, requirePublisher, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';
import { parseBlocks, serializeBlocks, blocksSchema } from '@/lib/blocks';
import Blocks from '@/components/Blocks';

export const dynamic = 'force-dynamic';

export default async function PageEditor({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ err?: string; ok?: string }> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const staff = await requireContentEditor();
  const sb = await sessionClient();
  const { data: page } = await sb.from('content_pages').select('*').eq('slug', slug).maybeSingle();
  if (!page) notFound();
  const { data: revs } = await sb.from('content_revisions').select('id, version, status, blocks, created_at').eq('page_slug', slug).order('version', { ascending: false });
  const latest = revs?.[0];
  const parsed = blocksSchema.safeParse(latest?.blocks);
  const text = parsed.success ? serializeBlocks(parsed.data) : '';

  async function save(form: FormData) {
    'use server';
    await requireContentEditor();
    const sb = await sessionClient();
    const { blocks, error } = parseBlocks(fd(form, 'body'));
    if (error) redirect(`/admin/pages/${slug}?err=${encodeURIComponent(error)}`);
    await sb.from('content_pages').update({ title: fd(form, 'title'), meta_description: fd(form, 'description') }).eq('slug', slug);
    const { data: last } = await sb.from('content_revisions').select('version').eq('page_slug', slug).order('version', { ascending: false }).limit(1).maybeSingle();
    const { data: me } = await sb.auth.getUser();
    const { error: e } = await sb.from('content_revisions').insert({ page_slug: slug, version: (last?.version ?? 0) + 1, blocks, status: 'draft', created_by: me.user?.id });
    redirect(`/admin/pages/${slug}?${e ? 'err=' + encodeURIComponent(e.message) : 'ok=saved'}`);
  }

  async function submitReview(form: FormData) {
    'use server';
    await requireContentEditor();
    const sb = await sessionClient();
    await sb.from('content_revisions').update({ status: 'in_review' }).eq('id', fd(form, 'rev')).eq('status', 'draft');
    redirect(`/admin/pages/${slug}?ok=in-review`);
  }

  async function publish(form: FormData) {
    'use server';
    const s = await requirePublisher();
    const sb = await sessionClient();
    const { error } = await sb.rpc('publish_revision', { p_revision: fd(form, 'rev') });
    if (error) redirect(`/admin/pages/${slug}?err=${encodeURIComponent(error.message)}`);
    await audit(s.id, 'publish', 'page', slug, { revision: fd(form, 'rev') });
    refreshPublicSite();
    redirect(`/admin/pages/${slug}?ok=published`);
  }

  async function restore(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    const { error } = await sb.rpc('restore_revision', { p_revision: fd(form, 'rev') });
    if (!error) await audit(s.id, 'restore_revision', 'page', slug, { revision: fd(form, 'rev') });
    redirect(`/admin/pages/${slug}?${error ? 'err=' + encodeURIComponent(error.message) : 'ok=restored-as-draft'}`);
  }

  return (
    <>
      <h1 className="text-3xl">Edit /{slug}</h1>
      {sp.err && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">{sp.err}</p>}
      {sp.ok && <p role="status" className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800">Done: {sp.ok}</p>}

      <form action={save} className="mt-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label" htmlFor="title">Title</label><input id="title" name="title" defaultValue={page.title} className="input" required /></div>
          <div><label className="label" htmlFor="description">Meta description</label><input id="description" name="description" defaultValue={page.meta_description ?? ''} className="input" maxLength={170} /></div>
        </div>
        <div>
          <label className="label" htmlFor="body">Content</label>
          <textarea id="body" name="body" rows={18} defaultValue={text} className="input font-mono" />
          <p className="mt-1 text-xs text-ink-soft">## Heading · ### Sub-heading · - list item · &gt; note · [Button label](/link) · blank line between blocks. Plain text only.</p>
        </div>
        <button className="btn-gold">Save as new draft</button>
      </form>

      <h2 className="mt-10 text-2xl">Preview of latest revision</h2>
      <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card"><p className="mb-2 text-xs uppercase text-ink-soft">Desktop</p>{parsed.success ? <Blocks blocks={parsed.data} /> : <p>Nothing to preview.</p>}</div>
        <div className="card"><p className="mb-2 text-xs uppercase text-ink-soft">Mobile (360px)</p><div className="mx-auto max-w-[360px]">{parsed.success && <Blocks blocks={parsed.data} />}</div></div>
      </div>

      <h2 className="mt-10 text-2xl">Revisions</h2>
      <ul className="mt-3 space-y-2">
        {(revs ?? []).map((r) => (
          <li key={r.id} className="card flex flex-wrap items-center justify-between gap-3">
            <span>v{r.version} · {r.status} · {new Date(r.created_at).toLocaleString('en-GB')}{page.published_revision === r.id && ' · LIVE'}</span>
            <span className="flex gap-2">
              {r.status === 'draft' && <form action={submitReview}><input type="hidden" name="rev" value={r.id} /><button className="btn-outline !min-h-9">Submit for review</button></form>}
              {canPublish(staff) && r.status !== 'published' && <form action={publish}><input type="hidden" name="rev" value={r.id} /><button className="btn-gold !min-h-9">Publish</button></form>}
              <form action={restore}><input type="hidden" name="rev" value={r.id} /><button className="btn-outline !min-h-9">Restore as draft</button></form>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
