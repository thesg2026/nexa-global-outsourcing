import { revalidatePath } from 'next/cache';
import { requireStaff, canSeeLeads, audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const STATUSES = ['new', 'in_review', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost', 'spam'];
const PAGE = 25;

export default async function Leads({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const staff = await requireStaff();
  if (!canSeeLeads(staff)) return <p>You do not have access to leads.</p>;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1));

  const sb = await sessionClient(); // RLS applies market scope
  let q = sb.from('leads').select('id, created_at, name, company, email, market, enquiry_type, services, status, next_follow_up', { count: 'exact' }).order('created_at', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (sp.status) q = q.eq('status', sp.status);
  if (sp.market) q = q.eq('market', sp.market);
  const { data: leads, count } = await q;

  async function setStatus(form: FormData) {
    'use server';
    const s = await requireStaff();
    const id = String(form.get('id'));
    const status = String(form.get('status'));
    if (!STATUSES.includes(status)) return;
    const sb = await sessionClient();
    const { error } = await sb.from('leads').update({ status }).eq('id', id); // RLS rejects out-of-scope records
    if (!error) await audit(s.id, 'lead_status', 'lead', id, { status });
    revalidatePath('/admin/leads');
  }

  return (
    <>
      <h1 className="text-3xl">Leads</h1>
      <form className="mt-4 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={sp.status ?? ''} className="input w-auto"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <label className="sr-only" htmlFor="market">Market</label>
        <select id="market" name="market" defaultValue={sp.market ?? ''} className="input w-auto"><option value="">All markets</option><option value="au">AU</option><option value="uk">UK</option><option value="us">US</option><option value="other">Other</option></select>
        <button className="btn-outline">Filter</button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-card bg-white shadow-card">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="bg-navy text-white"><tr>{['Received', 'Contact', 'Market', 'Type', 'Services', 'Status'].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-warm-300">
            {(leads ?? []).length === 0 && <tr><td colSpan={6} className="p-6 text-center text-ink-soft">No enquiries match.</td></tr>}
            {(leads ?? []).map((l) => (
              <tr key={l.id}>
                <td className="p-3">{new Date(l.created_at).toLocaleDateString('en-GB')}</td>
                <td className="p-3"><div className="font-medium"><a className="underline" href={`/admin/leads/${l.id}`}>{l.name}</a></div><div className="text-ink-soft">{l.company} · {l.email}</div></td>
                <td className="p-3 uppercase">{l.market}</td><td className="p-3">{l.enquiry_type}</td>
                <td className="p-3">{(l.services as string[]).join(', ') || 'Full function'}</td>
                <td className="p-3">
                  <form action={setStatus} className="flex gap-1"><input type="hidden" name="id" value={l.id} />
                    <select name="status" defaultValue={l.status} aria-label="Status" className="input w-auto">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                    <button className="btn-outline !min-h-9 !px-3">Save</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-soft">{count ?? 0} total · page {page}</p>
      <div className="mt-2 flex gap-3 text-sm">
        {page > 1 && <a className="underline" href={`?${new URLSearchParams({ ...(sp as Record<string, string>), page: String(page - 1) })}`}>Previous</a>}
        {(count ?? 0) > page * PAGE && <a className="underline" href={`?${new URLSearchParams({ ...(sp as Record<string, string>), page: String(page + 1) })}`}>Next</a>}
      </div>
    </>
  );
}
