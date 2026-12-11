'use client';
import { useRef, useState } from 'react';

type Opt = { slug: string; name: string };
type Initial = { type: 'quote' | 'partnership'; client?: string; service?: string; market?: string; plan?: string };

export default function QuoteForm({ services, models, initial }: { services: Opt[]; models: Opt[]; initial: Initial }) {
  // One id per form instance: retries and double clicks reuse it, so the server never saves duplicates.
  const submissionId = useRef(crypto.randomUUID());
  const [selected, setSelected] = useState<string[]>(initial.service ? [initial.service] : []);
  const [full, setFull] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === 'sending') return;
    const f = new FormData(e.currentTarget);
    setState('sending'); setErrors({});
    const body = {
      submission_id: submissionId.current,
      enquiry_type: initial.type,
      client_type: f.get('client_type') || undefined,
      market: f.get('market'),
      services: selected, full_finance_function: full,
      plan: f.get('plan') || undefined,
      name: f.get('name'), email: f.get('email'), company: f.get('company'), country: f.get('country'),
      software: f.get('software') || undefined, workload: f.get('workload') || undefined,
      desired_start: f.get('desired_start') || undefined, message: f.get('message') || undefined,
      source_url: document.referrer || window.location.href,
      campaign: Object.fromEntries([...new URLSearchParams(window.location.search)].filter(([k]) => k.startsWith('utm_'))),
      website: f.get('website') || undefined,
    };
    try {
      const r = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (r.ok) { setState('done'); setMsg(j.reference); return; }
      setErrors(j.fields ?? {}); setMsg(j.error ?? 'Something went wrong.'); setState('error');
    } catch { setMsg('Network problem. Your details are kept; please try again.'); setState('error'); }
  }

  if (state === 'done') return <div className="card mt-8" role="status"><h2 className="text-2xl">Thank you</h2><p className="mt-2">We have your enquiry. Reference: <strong>{msg}</strong>.</p></div>;

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={name}>{label}{props.required && ' *'}</label>
      <input id={name} name={name} className="input" aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-e` : undefined} {...props} />
      {errors[name] && <p id={`${name}-e`} className="mt-1 text-sm text-red-700">{errors[name][0]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
      {/* Honeypot: hidden from people, visible to bots */}
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <fieldset>
        <legend className="label">Services</legend>
        <label className="mb-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={full} onChange={(e) => setFull(e.target.checked)} /> Support across the full finance function</label>
        <div className="grid max-h-64 gap-1 overflow-y-auto rounded-lg border border-warm-300 bg-white p-3 sm:grid-cols-2">
          {services.map((s) => (
            <label key={s.slug} className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" checked={selected.includes(s.slug)} onChange={(e) => setSelected((cur) => e.target.checked ? [...cur, s.slug] : cur.filter((x) => x !== s.slug))} />{s.name}
            </label>
          ))}
        </div>
        {errors.services && <p className="mt-1 text-sm text-red-700">{errors.services[0]}</p>}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="client_type">I am a</label>
          <select id="client_type" name="client_type" className="input" defaultValue={initial.client ?? ''}>
            <option value="">Select</option><option value="business">Business</option><option value="accounting_firm">Accounting firm</option></select></div>
        <div><label className="label" htmlFor="market">Market *</label>
          <select id="market" name="market" required className="input" defaultValue={initial.market ?? 'au'}>
            <option value="au">Australia</option><option value="uk">United Kingdom</option><option value="us">United States</option><option value="other">Other</option></select></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="plan">Engagement model</label>
          <select id="plan" name="plan" className="input" defaultValue={initial.plan ?? ''}>
            <option value="">Not sure yet</option>{models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></div>
        {field('name', 'Name', { required: true, autoComplete: 'name' })}
        {field('email', 'Work email', { required: true, type: 'email', autoComplete: 'email' })}
        {field('company', 'Company', { required: true, autoComplete: 'organization' })}
        {field('country', 'Country', { required: true, autoComplete: 'country-name' })}
        {field('software', 'Accounting software')}
        {field('workload', 'Estimated monthly workload')}
        {field('desired_start', 'Desired start date', { type: 'date' })}
      </div>
      <div><label className="label" htmlFor="message">Message</label><textarea id="message" name="message" rows={4} maxLength={2000} className="input" /></div>

      {state === 'error' && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      <button className="btn-gold" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
    </form>
  );
}
