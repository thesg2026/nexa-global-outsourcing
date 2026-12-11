import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/server';
import { fd } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export default async function Activity({ searchParams }: { searchParams: Promise<{ action?: string }> }) {
  const s = await requireStaff();
  if (s.role !== 'super_admin') redirect('/admin?error=forbidden');
  const { action } = await searchParams;
  const db = serviceClient();
  let q = db.from('audit_log').select('id, actor_id, action, target_type, target_id, at, detail').order('at', { ascending: false }).limit(100);
  if (action) q = q.eq('action', action);
  const [{ data: log }, { data: problems }] = await Promise.all([
    q,
    db.from('notifications').select('id, kind, recipient, status, attempts, last_error, created_at').in('status', ['failed', 'dead']).order('created_at', { ascending: false }).limit(50),
  ]);

  async function retry(form: FormData) {
    'use server';
    const s = await requireStaff();
    if (s.role !== 'super_admin') redirect('/admin');
    await serviceClient().from('notifications').update({ status: 'queued', attempts: 0, next_attempt_at: new Date().toISOString() }).eq('id', fd(form, 'id'));
    revalidatePath('/admin/activity');
  }

  return (
    <>
      <h1 className="text-3xl">Activity</h1>
      <h2 className="mt-8 text-2xl">Email delivery problems</h2>
      {(problems ?? []).length === 0 ? <p className="mt-2 text-ink-soft">No failed notifications.</p> : (
        <ul className="mt-3 space-y-2 text-sm">{problems!.map((n) => (
          <li key={n.id} className="card flex flex-wrap items-center justify-between gap-2"><span>{n.kind} → {n.recipient} · {n.status} · {n.attempts} attempts · {n.last_error}</span>
            <form action={retry}><input type="hidden" name="id" value={n.id} /><button className="btn-outline !min-h-9">Retry</button></form></li>))}</ul>
      )}
      <h2 className="mt-10 text-2xl">Audit log</h2>
      <form className="mt-3 flex gap-2"><label className="sr-only" htmlFor="action">Filter by action</label><input id="action" name="action" defaultValue={action} placeholder="publish, price_change, role_change…" className="input" /><button className="btn-outline">Filter</button></form>
      <div className="mt-4 overflow-x-auto rounded-card bg-white shadow-card">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-navy text-white"><tr><th className="p-3">When</th><th className="p-3">Action</th><th className="p-3">Target</th><th className="p-3">Actor</th></tr></thead>
          <tbody className="divide-y divide-warm-300">{(log ?? []).map((l) => <tr key={l.id}><td className="p-3">{new Date(l.at).toLocaleString('en-GB')}</td><td className="p-3">{l.action}</td><td className="p-3">{l.target_type} {l.target_id}</td><td className="p-3 text-xs">{l.actor_id?.slice(0, 8)}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
