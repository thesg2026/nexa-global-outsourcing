import { revalidatePath } from 'next/cache';
import { requireContentEditor, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Faqs() {
  const staff = await requireContentEditor();
  const sb = await sessionClient();
  const { data: faqs } = await sb.from('faqs').select('*').order('scope').order('sort');
  const statuses = canPublish(staff) ? ['draft', 'in_review', 'published', 'archived'] : ['draft', 'in_review'];

  async function save(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    const id = fd(form, 'id');
    const row = { scope: fd(form, 'scope') || 'global', question: fd(form, 'question'), answer: fd(form, 'answer'), sort: Number(fd(form, 'sort') || 0), status: fd(form, 'status') || 'draft' };
    if (id) await sb.from('faqs').update(row).eq('id', id); else await sb.from('faqs').insert(row);
    if (row.status === 'published') { await audit(s.id, 'publish', 'faq', id || undefined); refreshPublicSite(); }
    revalidatePath('/admin/faqs');
  }
  async function remove(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    await sb.from('faqs').update({ status: 'archived' }).eq('id', fd(form, 'id'));
    await audit(s.id, 'archive', 'faq', fd(form, 'id'));
    refreshPublicSite();
    revalidatePath('/admin/faqs');
  }

  const Row = ({ f }: { f?: NonNullable<typeof faqs>[number] }) => (
    <form action={save} className="card grid gap-3 md:grid-cols-4">
      <input type="hidden" name="id" value={f?.id ?? ''} />
      <div className="md:col-span-3"><label className="label">Question</label><input name="question" defaultValue={f?.question ?? ''} required className="input" /></div>
      <div><label className="label">Scope (global or a slug)</label><input name="scope" defaultValue={f?.scope ?? 'global'} className="input" /></div>
      <div className="md:col-span-4"><label className="label">Answer</label><textarea name="answer" rows={2} defaultValue={f?.answer ?? ''} required className="input" /></div>
      <div><label className="label">Order</label><input name="sort" type="number" defaultValue={f?.sort ?? 0} className="input" /></div>
      <div><label className="label">Status</label><select name="status" defaultValue={f?.status ?? 'draft'} className="input">{statuses.map((x) => <option key={x}>{x}</option>)}</select></div>
      <div className="flex items-end gap-2 md:col-span-2"><button className="btn-outline">{f ? 'Save' : 'Add FAQ'}</button>{f && <button formAction={remove} className="btn-outline">Archive</button>}</div>
    </form>
  );

  return (
    <>
      <h1 className="text-3xl">FAQs</h1>
      <div className="mt-6 space-y-3">{(faqs ?? []).map((f) => <Row key={f.id} f={f} />)}</div>
      <h2 className="mt-10 text-2xl">Add an FAQ</h2>
      <div className="mt-3"><Row /></div>
    </>
  );
}
