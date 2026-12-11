import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireStaff, canSeeRecruiting, isPrivileged } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';
import { fd } from '@/lib/admin';

export const dynamic = 'force-dynamic';
const STAGES = ['new', 'screening', 'shortlisted', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'];

export default async function Vacancies() {
  const staff = await requireStaff();
  if (!canSeeRecruiting(staff)) return <p>You do not have access to recruiting.</p>;
  const sb = await sessionClient();
  const [{ data: vacancies }, { data: apps }] = await Promise.all([
    sb.from('vacancies').select('id, slug, title, status, closes_at, timezone').order('created_at', { ascending: false }),
    sb.from('applications').select('vacancy_id, stage').eq('cv_confirmed', true),
  ]);
  const counts = new Map<string, Record<string, number>>();
  (apps ?? []).forEach((a) => { const c = counts.get(a.vacancy_id) ?? {}; c[a.stage] = (c[a.stage] ?? 0) + 1; counts.set(a.vacancy_id, c); });
  const canCreate = staff.role === 'super_admin' || isPrivileged(staff);

  async function create(form: FormData) {
    'use server';
    const s = await requireStaff();
    if (!(s.role === 'super_admin' || s.role === 'director')) redirect('/admin?error=forbidden');
    const sb = await sessionClient();
    const slug = fd(form, 'slug');
    const { data, error } = await sb.from('vacancies').insert({
      slug, title: fd(form, 'title'), department: 'TBC', location: 'TBC', employment_type: 'TBC', work_mode: 'TBC', purpose: 'Draft', status: 'draft',
    }).select('id').single();
    redirect(error ? '/admin/vacancies' : `/admin/vacancies/${data.id}`);
  }

  return (
    <>
      <h1 className="text-3xl">Vacancies</h1>
      <ul className="mt-6 space-y-3">
        {(vacancies ?? []).length === 0 && <li className="card text-ink-soft">No vacancies yet.</li>}
        {(vacancies ?? []).map((v) => (
          <li key={v.id} className="card">
            <div className="flex flex-wrap items-center justify-between gap-2"><Link href={`/admin/vacancies/${v.id}`} className="font-semibold">{v.title}</Link><span className="text-sm">{v.status}</span></div>
            <p className="mt-2 text-xs text-ink-soft">{STAGES.map((s) => `${s}: ${counts.get(v.id)?.[s] ?? 0}`).join(' · ')}</p>
          </li>
        ))}
      </ul>
      {canCreate && (
        <form action={create} className="card mt-8 flex flex-wrap items-end gap-3">
          <div><label className="label" htmlFor="title">New vacancy title</label><input id="title" name="title" required className="input" /></div>
          <div><label className="label" htmlFor="slug">URL slug</label><input id="slug" name="slug" required pattern="[a-z0-9-]+" className="input" /></div>
          <button className="btn-gold">Create draft</button>
        </form>
      )}
    </>
  );
}
