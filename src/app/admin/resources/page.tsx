import { revalidatePath } from 'next/cache';
import { requireContentEditor, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';
import { parseBlocks, serializeBlocks, blocksSchema } from '@/lib/blocks';

export const dynamic = 'force-dynamic';
const KINDS = ['article', 'case_study', 'sample', 'checklist', 'testimonial', 'logo', 'certification'];

export default async function ResourcesAdmin({ searchParams }: { searchParams: Promise<{ kind?: string; err?: string }> }) {
  const staff = await requireContentEditor();
  const sp = await searchParams;
  const kind = KINDS.includes(sp.kind ?? '') ? sp.kind! : 'article';
  const sb = await sessionClient();
  const { data: items } = await sb.from('resources').select('*').eq('kind', kind).order('sort');
  const statuses = canPublish(staff) ? ['draft', 'in_review', 'published', 'archived'] : ['draft', 'in_review'];

  async function save(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    const id = fd(form, 'id');
    const { blocks, error } = parseBlocks(fd(form, 'body'));
    if (error) return;
    const row = {
      kind: fd(form, 'kind'), slug: fd(form, 'slug'), title: fd(form, 'title'), summary: fd(form, 'summary') || null, body: blocks,
      evidence_note: fd(form, 'evidence_note') || null, permission_confirmed: form.get('permission_confirmed') === 'on',
      status: fd(form, 'status') || 'draft',
    };
    if (id) await sb.from('resources').update(row).eq('id', id); else await sb.from('resources').insert(row);
    if (row.status === 'published') { await audit(s.id, 'publish', 'resource', id || row.slug); refreshPublicSite(); }
    revalidatePath('/admin/resources');
  }

  const Form = ({ r }: { r?: NonNullable<typeof items>[number] }) => {
    const parsed = blocksSchema.safeParse(r?.body);
    return (
      <form action={save} className="card grid gap-3 md:grid-cols-3">
        <input type="hidden" name="id" value={r?.id ?? ''} /><input type="hidden" name="kind" value={kind} />
        <div><label className="label">Title</label><input name="title" defaultValue={r?.title ?? ''} required className="input" /></div>
        <div><label className="label">URL slug</label><input name="slug" defaultValue={r?.slug ?? ''} required pattern="[a-z0-9-]+" className="input" /></div>
        <div><label className="label">Status</label><select name="status" defaultValue={r?.status ?? 'draft'} className="input">{statuses.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div className="md:col-span-3"><label className="label">Summary</label><input name="summary" defaultValue={r?.summary ?? ''} className="input" /></div>
        <div className="md:col-span-3"><label className="label">Content</label><textarea name="body" rows={8} defaultValue={parsed.success ? serializeBlocks(parsed.data) : ''} className="input font-mono" /></div>
        <div className="md:col-span-2"><label className="label">Evidence / approval note (internal)</label><input name="evidence_note" defaultValue={r?.evidence_note ?? ''} className="input" placeholder="Who approved this, and the basis for any outcome claim" /></div>
        <label className="flex items-end gap-2 text-sm"><input type="checkbox" name="permission_confirmed" defaultChecked={r?.permission_confirmed} /> Client permission confirmed</label>
        <div><button className="btn-outline">{r ? 'Save' : 'Create'}</button></div>
      </form>
    );
  };

  return (
    <>
      <h1 className="text-3xl">Resources and proof</h1>
      <p className="mt-2 text-sm text-ink-soft">Testimonials, logos and client stories never appear publicly unless the client permission box is ticked and the item is published.</p>
      <nav aria-label="Resource types" className="mt-4 flex flex-wrap gap-2">{KINDS.map((k) => <a key={k} href={`?kind=${k}`} className={`btn ${k === kind ? 'bg-navy text-white' : 'border border-navy text-navy'}`}>{k.replace('_', ' ')}</a>)}</nav>
      <div className="mt-6 space-y-3">{(items ?? []).map((r) => <Form key={r.id} r={r} />)}</div>
      <h2 className="mt-10 text-2xl">New {kind.replace('_', ' ')}</h2>
      <div className="mt-3"><Form /></div>
    </>
  );
}
