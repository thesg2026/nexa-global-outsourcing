import { notFound, redirect } from 'next/navigation';
import { requireStaff, canSeeLeads, isPrivileged, audit } from '@/lib/auth';
import { sessionClient, serviceClient } from '@/lib/supabase/server';
import { fd } from '@/lib/admin';

export const dynamic = 'force-dynamic';
const STATUSES = ['new', 'in_review', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost', 'spam'];

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireStaff();
  if (!canSeeLeads(staff)) redirect('/admin');
  const sb = await sessionClient();
  const { data: l } = await sb.from('leads').select('*').eq('id', id).maybeSingle(); // RLS: market scope
  if (!l) notFound();
  const [{ data: notes }, { data: hist }, { data: dupes }, { data: owners }] = await Promise.all([
    sb.from('lead_notes').select('id, body, created_at, author_id').eq('lead_id', id).order('created_at', { ascending: false }),
    sb.from('lead_stage_history').select('from_status, to_status, at').eq('lead_id', id).order('at', { ascending: false }),
    sb.from('leads').select('id, created_at, status').ilike('email', l.email).neq('id', id),
    serviceClient().from('staff_profiles').select('id, full_name, markets, role').eq('active', true).neq('role', 'recruiter'),
  ]);
  const assignable = (owners ?? []).filter((o) => ['super_admin', 'director'].includes(o.role) || (l.market && (o.markets as string[]).includes(l.market)));

  async function update(form: FormData) {
    'use server';
    const s = await requireStaff();
    if (!canSeeLeads(s)) redirect('/admin');
    const sb = await sessionClient();
    const status = fd(form, 'status');
    if (!STATUSES.includes(status)) return;
    const patch: Record<string, unknown> = { status, priority: Number(fd(form, 'priority') || 0), next_follow_up: fd(form, 'next_follow_up') || null };
    const owner = fd(form, 'owner_id');
    if (owner !== (l!.owner_id ?? '')) patch.owner_id = owner || null;
    const { error } = await sb.from('leads').update(patch).eq('id', id);
    if (!error && 'owner_id' in patch) await audit(s.id, 'assign', 'lead', id, { owner: patch.owner_id });
    redirect(`/admin/leads/${id}`);
  }
  async function addNote(form: FormData) {
    'use server';
    const s = await requireStaff();
    const body = fd(form, 'body');
    if (!body) return;
    const sb = await sessionClient();
    await sb.from('lead_notes').insert({ lead_id: id, author_id: s.id, body });
    redirect(`/admin/leads/${id}`);
  }
  async function markDuplicate(form: FormData) {
    'use server';
    const s = await requireStaff();
    const sb = await sessionClient();
    await sb.from('leads').update({ duplicate_of: fd(form, 'of'), status: 'spam' }).eq('id', id);
    await audit(s.id, 'mark_duplicate', 'lead', id, { of: fd(form, 'of') });
    redirect(`/admin/leads/${id}`);
  }

  return (
    <>
      <h1 className="text-3xl">{l.name} · {l.company}</h1>
      <p className="mt-1 text-sm text-ink-soft">Ref {l.id.slice(0, 8).toUpperCase()} · received {new Date(l.created_at).toLocaleString('en-GB')} · {l.enquiry_type}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card text-sm">
          <h2 className="text-xl">Enquiry</h2>
          <dl className="mt-3 grid grid-cols-3 gap-2">
            {([['Email', l.email], ['Country', l.country], ['Market', l.market?.toUpperCase()], ['Client type', l.client_type], ['Plan', l.plan], ['Software', l.software], ['Workload', l.workload], ['Desired start', l.desired_start], ['Source', l.source_url]] as [string, string | null][]).map(([k, v]) => v ? <div key={k} className="contents"><dt className="font-medium text-navy">{k}</dt><dd className="col-span-2 break-words">{v}</dd></div> : null)}
            <dt className="font-medium text-navy">Services</dt><dd className="col-span-2">{l.full_finance_function ? 'Full finance function; ' : ''}{(l.services as string[]).join(', ')}</dd>
            {l.message && <><dt className="font-medium text-navy">Message</dt><dd className="col-span-2 whitespace-pre-wrap">{l.message}</dd></>}
          </dl>
        </section>

        <form action={update} className="card grid gap-3 text-sm">
          <h2 className="text-xl">Follow-up</h2>
          <div><label className="label" htmlFor="status">Status</label><select id="status" name="status" defaultValue={l.status} className="input">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label className="label" htmlFor="owner_id">Owner</label><select id="owner_id" name="owner_id" defaultValue={l.owner_id ?? ''} className="input"><option value="">Unassigned</option>{assignable.map((o) => <option key={o.id} value={o.id}>{o.full_name}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="priority">Priority (0 to 3)</label><input id="priority" name="priority" type="number" min={0} max={3} defaultValue={l.priority} className="input" /></div>
            <div><label className="label" htmlFor="next_follow_up">Next follow-up</label><input id="next_follow_up" name="next_follow_up" type="date" defaultValue={l.next_follow_up ?? ''} className="input" /></div>
          </div>
          <button className="btn-gold">Save</button>
        </form>
      </div>

      {(dupes ?? []).length > 0 && (
        <section className="card mt-6 text-sm"><h2 className="text-xl">Possible duplicates (same email)</h2>
          <ul className="mt-2 space-y-2">{dupes!.map((d) => <li key={d.id} className="flex items-center justify-between"><a className="underline" href={`/admin/leads/${d.id}`}>{d.id.slice(0, 8).toUpperCase()} · {d.status} · {new Date(d.created_at).toLocaleDateString('en-GB')}</a>
            <form action={markDuplicate}><input type="hidden" name="of" value={d.id} /><button className="btn-outline !min-h-9">Mark this lead a duplicate of it</button></form></li>)}</ul></section>
      )}

      <section className="card mt-6"><h2 className="text-xl">Private notes</h2>
        <form action={addNote} className="mt-3 flex gap-2"><label className="sr-only" htmlFor="body">Note</label><textarea id="body" name="body" rows={2} className="input" required /><button className="btn-outline">Add</button></form>
        <ul className="mt-4 space-y-2 text-sm">{(notes ?? []).map((n) => <li key={n.id} className="rounded bg-warm p-3"><p className="whitespace-pre-wrap">{n.body}</p><p className="mt-1 text-xs text-ink-soft">{new Date(n.created_at).toLocaleString('en-GB')}</p></li>)}</ul></section>

      <section className="card mt-6 text-sm"><h2 className="text-xl">Stage history</h2>
        <ul className="mt-2 space-y-1">{(hist ?? []).map((h, i) => <li key={i}>{new Date(h.at).toLocaleString('en-GB')}: {h.from_status ?? 'created'} → {h.to_status}</li>)}</ul></section>
      {isPrivileged(staff) && <p className="mt-6 text-sm"><a className="underline" href="/admin/leads/export">Export leads (CSV)</a></p>}
    </>
  );
}
