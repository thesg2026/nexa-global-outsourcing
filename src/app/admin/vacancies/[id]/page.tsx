import { notFound, redirect } from 'next/navigation';
import { requireStaff, canSeeRecruiting, audit } from '@/lib/auth';
import { sessionClient, serviceClient } from '@/lib/supabase/server';
import { fd, lines, refreshPublicSite } from '@/lib/admin';
import { zonedToUtc, utcToZoned } from '@/lib/time';

export const dynamic = 'force-dynamic';

export default async function VacancyEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireStaff();
  if (!canSeeRecruiting(staff)) redirect('/admin');
  const sb = await sessionClient();
  const { data: v } = await sb.from('vacancies').select('*').eq('id', id).maybeSingle(); // RLS scope
  if (!v) notFound();
  const { data: recruiters } = await serviceClient().from('staff_profiles').select('id, full_name').in('role', ['recruiter', 'super_admin', 'director']).eq('active', true);
  const canAssign = staff.role === 'super_admin' || staff.role === 'director';

  async function save(form: FormData) {
    'use server';
    const s = await requireStaff();
    if (!canSeeRecruiting(s)) redirect('/admin');
    const sb = await sessionClient();
    const tz = fd(form, 'timezone') || 'Asia/Kathmandu';
    const questions = lines(fd(form, 'questions')).map((label, i) => ({ id: `q${i + 1}`, label }));
    const patch: Record<string, unknown> = {
      title: fd(form, 'title'), department: fd(form, 'department'), location: fd(form, 'location'), employment_type: fd(form, 'employment_type'),
      work_mode: fd(form, 'work_mode'), experience: fd(form, 'experience') || null, purpose: fd(form, 'purpose'),
      responsibilities: lines(fd(form, 'responsibilities')), qualifications: lines(fd(form, 'qualifications')),
      working_hours: fd(form, 'working_hours') || null, compensation: fd(form, 'compensation') || null,
      screening_questions: questions, timezone: tz,
      opens_at: zonedToUtc(fd(form, 'opens_at'), tz), closes_at: zonedToUtc(fd(form, 'closes_at'), tz),
      alert_emails: fd(form, 'alert_emails').split(',').map((x) => x.trim()).filter(Boolean),
      status: fd(form, 'status'),
    };
    if (s.role === 'super_admin' || s.role === 'director') patch.recruiter_id = fd(form, 'recruiter_id') || null;
    const { error } = await sb.from('vacancies').update(patch).eq('id', id);
    if (!error) { await audit(s.id, `vacancy_${patch.status}`, 'vacancy', id); refreshPublicSite(); }
    redirect(`/admin/vacancies/${id}${error ? '?err=1' : ''}`);
  }

  return (
    <>
      <h1 className="text-3xl">{v.title}</h1>
      <p className="mt-1 text-sm text-ink-soft"><a className="underline" href={`/careers/${v.slug}`} target="_blank">Public page</a> (shows live state only when published and open).</p>
      <form action={save} className="card mt-6 grid gap-4 md:grid-cols-2">
        <div><label className="label" htmlFor="title">Title</label><input id="title" name="title" defaultValue={v.title} className="input" required /></div>
        <div><label className="label" htmlFor="department">Department</label><input id="department" name="department" defaultValue={v.department} className="input" required /></div>
        <div><label className="label" htmlFor="location">Location</label><input id="location" name="location" defaultValue={v.location} className="input" required /></div>
        <div><label className="label" htmlFor="employment_type">Employment type</label><input id="employment_type" name="employment_type" defaultValue={v.employment_type} className="input" required /></div>
        <div><label className="label" htmlFor="work_mode">Work mode</label><input id="work_mode" name="work_mode" defaultValue={v.work_mode} className="input" required /></div>
        <div><label className="label" htmlFor="experience">Experience</label><input id="experience" name="experience" defaultValue={v.experience ?? ''} className="input" /></div>
        <div className="md:col-span-2"><label className="label" htmlFor="purpose">Role purpose</label><textarea id="purpose" name="purpose" defaultValue={v.purpose} rows={3} className="input" required /></div>
        <div><label className="label" htmlFor="responsibilities">Responsibilities (one per line)</label><textarea id="responsibilities" name="responsibilities" defaultValue={(v.responsibilities as string[]).join('\n')} rows={5} className="input" /></div>
        <div><label className="label" htmlFor="qualifications">Qualifications (one per line)</label><textarea id="qualifications" name="qualifications" defaultValue={(v.qualifications as string[]).join('\n')} rows={5} className="input" /></div>
        <div><label className="label" htmlFor="working_hours">Working hours</label><input id="working_hours" name="working_hours" defaultValue={v.working_hours ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="compensation">Compensation (only if approved)</label><input id="compensation" name="compensation" defaultValue={v.compensation ?? ''} className="input" /></div>
        <div className="md:col-span-2"><label className="label" htmlFor="questions">Screening questions (one per line)</label><textarea id="questions" name="questions" defaultValue={(v.screening_questions as { label: string }[]).map((q) => q.label).join('\n')} rows={3} className="input" /></div>
        <div><label className="label" htmlFor="timezone">Time zone for open/close times</label><input id="timezone" name="timezone" defaultValue={v.timezone} className="input" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label" htmlFor="opens_at">Opens</label><input id="opens_at" name="opens_at" type="datetime-local" defaultValue={utcToZoned(v.opens_at, v.timezone)} className="input" /></div>
          <div><label className="label" htmlFor="closes_at">Closes</label><input id="closes_at" name="closes_at" type="datetime-local" defaultValue={utcToZoned(v.closes_at, v.timezone)} className="input" /></div>
        </div>
        <div><label className="label" htmlFor="alert_emails">Alert recipients (comma separated)</label><input id="alert_emails" name="alert_emails" defaultValue={(v.alert_emails as string[]).join(', ')} className="input" /></div>
        {canAssign && <div><label className="label" htmlFor="recruiter_id">Assigned recruiter</label><select id="recruiter_id" name="recruiter_id" defaultValue={v.recruiter_id ?? ''} className="input"><option value="">Unassigned</option>{(recruiters ?? []).map((r) => <option key={r.id} value={r.id}>{r.full_name}</option>)}</select></div>}
        <div><label className="label" htmlFor="status">Status</label><select id="status" name="status" defaultValue={v.status} className="input"><option value="draft">Draft</option><option value="published">Published</option><option value="paused">Paused</option><option value="closed">Closed</option></select></div>
        <div className="md:col-span-2"><button className="btn-gold">Save vacancy</button></div>
      </form>
    </>
  );
}
