import { revalidatePath } from 'next/cache';
import { requireStaff, canSeeLeads, audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const STATUSES = ['new', 'in_review', 'replied', 'closed', 'spam'];

export default async function Messages() {
  const staff = await requireStaff();
  if (!canSeeLeads(staff)) return <p>You do not have access to messages.</p>;
  const sb = await sessionClient(); // RLS applies market scope
  const { data: msgs } = await sb.from('contact_messages').select('id, created_at, kind, name, email, phone, company, market, topic, preferred_time, message, status').order('created_at', { ascending: false }).limit(100);
  const subs = await sb.from('subscribers').select('id, created_at, email, market, status', { count: 'exact' }).order('created_at', { ascending: false }).limit(50);

  async function setStatus(form: FormData) {
    'use server';
    const s = await requireStaff();
    const id = String(form.get('id')); const status = String(form.get('status'));
    if (!STATUSES.includes(status)) return;
    const sb = await sessionClient();
    const { error } = await sb.from('contact_messages').update({ status }).eq('id', id); // RLS rejects out-of-scope rows
    if (!error) await audit(s.id, 'message_status', 'contact_message', id, { status });
    revalidatePath('/admin/messages');
  }

  return (
    <>
      <h1 className="text-3xl">Messages and callbacks</h1>
      <p className="mt-2 text-sm text-ink-soft">General messages and callback requests from the contact form. Priced enquiries are under Leads.</p>
      <ul className="mt-6 space-y-3">
        {(msgs ?? []).length === 0 && <li className="card text-ink-soft">No messages yet.</li>}
        {(msgs ?? []).map((m) => (
          <li key={m.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-navy">{m.name}{m.company ? `, ${m.company}` : ''} <span className="ml-2 rounded-full bg-gold-100 px-2 py-0.5 text-xs">{m.kind === 'callback' ? 'Callback' : 'Message'}</span></p>
                <p className="text-sm text-ink-soft"><a className="underline" href={`mailto:${m.email}`}>{m.email}</a>{m.phone ? ` · ${m.phone}` : ''} · {m.market.toUpperCase()} · {new Date(m.created_at).toLocaleString('en-GB')}</p>
                {m.topic && <p className="text-sm text-ink-soft">Topic: {m.topic}</p>}
                {m.preferred_time && <p className="text-sm text-ink-soft">Best time: {m.preferred_time}</p>}
              </div>
              <form action={setStatus} className="flex gap-2">
                <input type="hidden" name="id" value={m.id} />
                <label className="sr-only" htmlFor={`s-${m.id}`}>Status</label>
                <select id={`s-${m.id}`} name="status" defaultValue={m.status} className="input w-auto">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                <button className="btn-outline">Save</button>
              </form>
            </div>
            {m.message && <p className="mt-3 whitespace-pre-wrap text-sm">{m.message}</p>}
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl">Subscribers</h2>
      {subs.error ? <p className="mt-2 text-sm text-ink-soft">Your role cannot view subscribers.</p> : (
        <>
          <p className="mt-2 text-sm text-ink-soft">{subs.count ?? 0} sign-ups, all pending until an email provider is connected and a confirmation flow is added. Latest 50 shown.</p>
          <div className="mt-3 overflow-x-auto rounded-card bg-white shadow-card"><table className="w-full text-left text-sm"><thead className="bg-navy text-white"><tr>{['Date', 'Email', 'Market', 'Status'].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-warm-300">{(subs.data ?? []).map((s) => <tr key={s.id}><td className="p-3">{new Date(s.created_at).toLocaleDateString('en-GB')}</td><td className="p-3">{s.email}</td><td className="p-3">{s.market.toUpperCase()}</td><td className="p-3">{s.status}</td></tr>)}</tbody></table></div>
        </>
      )}
    </>
  );
}
