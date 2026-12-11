import { revalidatePath } from 'next/cache';
import { requireStaff, canSeeRecruiting, audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
const STAGES = ['new', 'screening', 'shortlisted', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'];

export default async function Applications({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const staff = await requireStaff();
  if (!canSeeRecruiting(staff)) return <p>You do not have access to recruiting.</p>;
  const sp = await searchParams;
  const sb = await sessionClient(); // RLS: only applications for jobs this user may manage
  let q = sb.from('applications').select('id, reference, full_name, email, stage, created_at, vacancies(title)').eq('cv_confirmed', true).order('created_at', { ascending: false }).limit(100);
  if (sp.stage) q = q.eq('stage', sp.stage);
  const { data } = await q;

  async function setStage(form: FormData) {
    'use server';
    const s = await requireStaff();
    const id = String(form.get('id')); const stage = String(form.get('stage'));
    if (!STAGES.includes(stage)) return;
    const sb = await sessionClient();
    const { error } = await sb.from('applications').update({ stage }).eq('id', id);
    if (!error) await audit(s.id, 'application_stage', 'application', id, { stage });
    revalidatePath('/admin/applications');
  }

  return (
    <>
      <h1 className="text-3xl">Applications</h1>
      <div className="mt-6 overflow-x-auto rounded-card bg-white shadow-card">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-navy text-white"><tr>{['Reference', 'Candidate', 'Role', 'CV', 'Stage'].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-warm-300">
            {(data ?? []).length === 0 && <tr><td colSpan={5} className="p-6 text-center text-ink-soft">No applications yet.</td></tr>}
            {(data ?? []).map((a: any) => (
              <tr key={a.id}>
                <td className="p-3"><a className="underline" href={`/admin/applications/${a.id}`}>{a.reference}</a></td>
                <td className="p-3"><div className="font-medium">{a.full_name}</div><div className="text-ink-soft">{a.email}</div></td>
                <td className="p-3">{a.vacancies?.title}</td>
                <td className="p-3"><a className="underline" href={`/admin/applications/${a.id}/cv`} target="_blank" rel="noreferrer">Open CV</a></td>
                <td className="p-3"><form action={setStage} className="flex gap-1"><input type="hidden" name="id" value={a.id} />
                  <select name="stage" defaultValue={a.stage} aria-label="Stage" className="input w-auto">{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
                  <button className="btn-outline !min-h-9 !px-3">Save</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
