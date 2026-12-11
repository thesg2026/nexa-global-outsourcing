import { notFound, redirect } from 'next/navigation';
import { requireContentEditor, canPublish, refreshPublicSite, fd, lines } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function ServiceEdit({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const staff = await requireContentEditor();
  const sb = await sessionClient();
  const { data: s } = await sb.from('services').select('*').eq('slug', slug).maybeSingle();
  if (!s) notFound();

  async function save(form: FormData) {
    'use server';
    const me = await requireContentEditor();
    const sb = await sessionClient();
    const action = fd(form, 'action'); // save | review | publish | archive
    const patch: Record<string, unknown> = {
      name: fd(form, 'name'), summary: fd(form, 'summary'), scope: fd(form, 'scope'),
      deliverables: lines(fd(form, 'deliverables')), client_supplies: lines(fd(form, 'client_supplies')),
      approval_owner: fd(form, 'approval_owner') || null, pricing_basis: fd(form, 'pricing_basis'),
      related_slugs: fd(form, 'related').split(',').map((x) => x.trim()).filter(Boolean),
    };
    // Content changes to a live service go back through review so unreviewed copy never replaces approved copy silently.
    patch.status = action === 'publish' ? 'published' : action === 'review' ? 'in_review' : action === 'archive' ? 'archived' : (s!.status === 'published' ? 'in_review' : s!.status);
    const { error } = await sb.from('services').update(patch).eq('slug', slug);
    if (!error && ['publish', 'archive'].includes(action)) { await audit(me.id, action, 'service', slug); refreshPublicSite(); }
    redirect(`/admin/services/${slug}`);
  }

  return (
    <>
      <h1 className="text-3xl">{s.name}</h1>
      <p className="mt-1 text-sm text-ink-soft">Status: {s.status} · {s.kind}</p>
      <form action={save} className="card mt-6 space-y-4">
        <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" defaultValue={s.name} className="input" required /></div>
        <div><label className="label" htmlFor="summary">Description</label><textarea id="summary" name="summary" defaultValue={s.summary} rows={2} className="input" required /></div>
        <div><label className="label" htmlFor="scope">Scope</label><textarea id="scope" name="scope" defaultValue={s.scope} rows={3} className="input" required /></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label" htmlFor="deliverables">Deliverables (one per line)</label><textarea id="deliverables" name="deliverables" defaultValue={(s.deliverables as string[]).join('\n')} rows={5} className="input" /></div>
          <div><label className="label" htmlFor="client_supplies">Client supplies (one per line)</label><textarea id="client_supplies" name="client_supplies" defaultValue={(s.client_supplies as string[]).join('\n')} rows={5} className="input" /></div>
          <div><label className="label" htmlFor="approval_owner">Who approves</label><input id="approval_owner" name="approval_owner" defaultValue={s.approval_owner ?? ''} className="input" /></div>
          <div><label className="label" htmlFor="pricing_basis">Pricing basis</label><input id="pricing_basis" name="pricing_basis" defaultValue={s.pricing_basis} className="input" required /></div>
          <div className="md:col-span-2"><label className="label" htmlFor="related">Related service slugs (comma separated)</label><input id="related" name="related" defaultValue={(s.related_slugs as string[]).join(', ')} className="input" /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button name="action" value="save" className="btn-outline">Save</button>
          <button name="action" value="review" className="btn-outline">Submit for review</button>
          {canPublish(staff) && <button name="action" value="publish" className="btn-gold">Publish</button>}
          {canPublish(staff) && s.status === 'published' && <button name="action" value="archive" className="btn-outline">Archive</button>}
        </div>
      </form>
    </>
  );
}
