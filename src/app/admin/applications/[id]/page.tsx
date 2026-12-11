import { notFound, redirect } from 'next/navigation';
import { requireStaff, canSeeRecruiting } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';
import { fd } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export default async function Candidate({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireStaff();
  if (!canSeeRecruiting(staff)) redirect('/admin');
  const sb = await sessionClient();
  const { data: a } = await sb.from('applications').select('*, vacancies(title, screening_questions)').eq('id', id).maybeSingle(); // RLS: assigned jobs only
  if (!a) notFound();
  const [{ data: notes }, { data: hist }] = await Promise.all([
    sb.from('application_notes').select('id, body, created_at').eq('application_id', id).order('created_at', { ascending: false }),
    sb.from('application_stage_history').select('from_stage, to_stage, at').eq('application_id', id).order('at', { ascending: false }),
  ]);
  const questions = ((a.vacancies as { screening_questions: { id: string; label: string }[] } | null)?.screening_questions ?? []);

  async function addNote(form: FormData) {
    'use server';
    const s = await requireStaff();
    const body = fd(form, 'body');
    if (!body) return;
    const sb = await sessionClient();
    await sb.from('application_notes').insert({ application_id: id, author_id: s.id, body });
    redirect(`/admin/applications/${id}`);
  }

  return (
    <>
      <h1 className="text-3xl">{a.full_name}</h1>
      <p className="mt-1 text-sm text-ink-soft">{(a.vacancies as { title: string } | null)?.title} · {a.reference} · stage {a.stage}</p>
      <section className="card mt-6 text-sm">
        <dl className="grid grid-cols-3 gap-2">
          <dt className="font-medium text-navy">Email</dt><dd className="col-span-2">{a.email}</dd>
          {a.phone && <><dt className="font-medium text-navy">Phone</dt><dd className="col-span-2">{a.phone}</dd></>}
          {a.location && <><dt className="font-medium text-navy">Location</dt><dd className="col-span-2">{a.location}</dd></>}
          {a.years_experience != null && <><dt className="font-medium text-navy">Experience</dt><dd className="col-span-2">{a.years_experience} years</dd></>}
          {(a.links as string[]).map((l) => <div key={l} className="contents"><dt className="font-medium text-navy">Link</dt><dd className="col-span-2 break-all"><a className="underline" href={l} rel="noopener noreferrer">{l}</a></dd></div>)}
        </dl>
        {questions.map((q) => <div key={q.id} className="mt-3"><p className="font-medium text-navy">{q.label}</p><p className="whitespace-pre-wrap">{(a.answers as Record<string, string>)[q.id]}</p></div>)}
        <a className="btn-outline mt-4" href={`/admin/applications/${id}/cv`} target="_blank" rel="noreferrer">Open CV</a>
      </section>
      <section className="card mt-6"><h2 className="text-xl">Private notes</h2>
        <form action={addNote} className="mt-3 flex gap-2"><label className="sr-only" htmlFor="body">Note</label><textarea id="body" name="body" rows={2} className="input" required /><button className="btn-outline">Add</button></form>
        <ul className="mt-4 space-y-2 text-sm">{(notes ?? []).map((n) => <li key={n.id} className="rounded bg-warm p-3"><p className="whitespace-pre-wrap">{n.body}</p><p className="mt-1 text-xs text-ink-soft">{new Date(n.created_at).toLocaleString('en-GB')}</p></li>)}</ul></section>
      <section className="card mt-6 text-sm"><h2 className="text-xl">Stage history</h2>
        <ul className="mt-2 space-y-1">{(hist ?? []).map((h, i) => <li key={i}>{new Date(h.at).toLocaleString('en-GB')}: {h.from_stage ?? 'created'} → {h.to_stage}</li>)}</ul></section>
    </>
  );
}
