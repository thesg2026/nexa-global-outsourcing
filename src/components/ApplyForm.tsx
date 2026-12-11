'use client';
import { useRef, useState } from 'react';

export default function ApplyForm({ vacancy, questions }: { vacancy: string; questions: { id: string; label: string }[] }) {
  const submissionId = useRef(crypto.randomUUID()); // reused on retry so the server dedupes
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === 'sending') return;
    const f = new FormData(e.currentTarget);
    const cv = f.get('cv');
    if (!(cv instanceof File) || cv.type !== 'application/pdf') { setMsg('Please attach your CV as a PDF.'); setState('error'); return; }
    f.set('submission_id', submissionId.current);
    f.set('vacancy', vacancy);
    f.set('consent', f.get('consent') ? 'true' : 'false');
    setState('sending');
    try {
      const r = await fetch('/api/applications', { method: 'POST', body: f });
      const j = await r.json();
      if (r.ok) { setMsg(j.reference); setState('done'); } else { setMsg(j.error ?? 'Something went wrong.'); setState('error'); }
    } catch { setMsg('Connection interrupted. You can safely press Submit again.'); setState('error'); }
  }

  if (state === 'done') return <div className="card mt-8" role="status"><h2 className="text-2xl">Application received</h2><p className="mt-2">Your reference is <strong>{msg}</strong>. We have emailed a confirmation.</p></div>;

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {[['full_name', 'Full name', 'text', true], ['email', 'Email', 'email', true], ['phone', 'Phone', 'tel', false], ['location', 'Current location', 'text', false], ['years_experience', 'Years of experience', 'number', false], ['links', 'Relevant link (LinkedIn or portfolio)', 'url', false]].map(([n, l, t, req]) => (
        <div key={n as string}><label className="label" htmlFor={n as string}>{l as string}{req ? ' *' : ''}</label><input id={n as string} name={n as string} type={t as string} required={!!req} className="input" /></div>
      ))}
      {questions.map((q) => (
        <div key={q.id}><label className="label" htmlFor={`q_${q.id}`}>{q.label}</label><textarea id={`q_${q.id}`} name={`q_${q.id}`} rows={3} className="input" /></div>
      ))}
      <div><label className="label" htmlFor="cv">CV (PDF) *</label><input id="cv" name="cv" type="file" accept="application/pdf" required className="input" /></div>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" /> I have read the privacy notice and agree to NEXA processing my application for this role.</label>
      {state === 'error' && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      <button className="btn-gold" disabled={state === 'sending'}>{state === 'sending' ? 'Submitting…' : 'Submit application'}</button>
    </form>
  );
}
