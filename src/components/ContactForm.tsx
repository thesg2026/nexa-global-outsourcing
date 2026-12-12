'use client';
import { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

const MARKETS = [['au', 'Australia'], ['uk', 'United Kingdom'], ['us', 'United States'], ['other', 'Elsewhere']] as const;
const TOPICS = ['General question', 'Services and scope', 'Pricing', 'White-label partnership', 'Careers', 'Something else'];

/** General message or callback request. Saved to Supabase through /api/contact. For a priced scope, use the quote form instead. */
export default function ContactForm() {
  const submissionId = useRef(crypto.randomUUID());
  const [kind, setKind] = useState<'message' | 'callback'>('message');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === 'sending') return;
    const f = new FormData(e.currentTarget);
    setState('sending'); setErrors({});
    const body = {
      submission_id: submissionId.current, kind,
      name: f.get('name'), email: f.get('email'), phone: f.get('phone') || undefined, company: f.get('company') || undefined,
      market: f.get('market'), topic: f.get('topic') || undefined, preferred_time: f.get('preferred_time') || undefined,
      message: f.get('message') || undefined, source_url: window.location.href,
      consent: f.get('consent') === 'on', website: f.get('website') || undefined,
    };
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (r.ok) { setMsg(j.reference ?? ''); setState('done'); return; }
      setErrors(j.fields ?? {}); setMsg(j.error ?? 'Something went wrong.'); setState('error');
    } catch { setMsg('Network problem. Your details are kept; please try again.'); setState('error'); }
  }

  if (state === 'done') {
    return (
      <div role="status" className="card text-center">
        <CheckCircle2 size={40} aria-hidden className="mx-auto text-gold-600" />
        <h3 className="mt-3 text-2xl">Thank you, we have your {kind === 'callback' ? 'callback request' : 'message'}</h3>
        {msg && <p className="mt-2 text-ink-soft">Your reference is <strong>{msg}</strong>. Please keep it if you contact us again.</p>}
      </div>
    );
  }
  const err = (k: string) => errors[k]?.[0];
  return (
    <form onSubmit={onSubmit} noValidate className="card" aria-labelledby="contact-form-h">
      <h2 id="contact-form-h" className="text-2xl">Send us a message</h2>
      <div role="tablist" aria-label="How would you like us to respond?" className="mt-4 inline-flex rounded-full border border-warm-300 p-1 text-sm">
        {([['message', 'Send a message'], ['callback', 'Request a callback']] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`min-h-11 rounded-full px-4 font-medium transition-colors ${kind === k ? 'bg-navy text-white' : 'text-navy hover:bg-gold-100'}`}>{l}</button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="c-name" className="label">Full name *</label><input id="c-name" name="name" required autoComplete="name" className="input" aria-invalid={!!err('name')} />{err('name') && <p className="mt-1 text-xs text-red-700">{err('name')}</p>}</div>
        <div><label htmlFor="c-email" className="label">Email *</label><input id="c-email" name="email" type="email" required autoComplete="email" className="input" aria-invalid={!!err('email')} />{err('email') && <p className="mt-1 text-xs text-red-700">{err('email')}</p>}</div>
        <div><label htmlFor="c-company" className="label">Company</label><input id="c-company" name="company" autoComplete="organization" className="input" /></div>
        <div><label htmlFor="c-phone" className="label">Phone {kind === 'callback' ? '*' : ''}</label><input id="c-phone" name="phone" type="tel" autoComplete="tel" required={kind === 'callback'} className="input" /></div>
        <div><label htmlFor="c-market" className="label">Where are you based? *</label><select id="c-market" name="market" className="input" defaultValue="other">{MARKETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div><label htmlFor="c-topic" className="label">Topic</label><select id="c-topic" name="topic" className="input" defaultValue="">{[['', 'Choose a topic'], ...TOPICS.map((t) => [t, t])].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        {kind === 'callback' && <div className="sm:col-span-2"><label htmlFor="c-time" className="label">Best time to call (include your time zone)</label><input id="c-time" name="preferred_time" className="input" placeholder="e.g. weekdays 10:00 to 12:00 Sydney time" /></div>}
        <div className="sm:col-span-2"><label htmlFor="c-msg" className="label">Message {kind === 'message' ? '*' : ''}</label><textarea id="c-msg" name="message" rows={5} maxLength={2000} required={kind === 'message'} className="input" aria-invalid={!!err('message')} />{err('message') && <p className="mt-1 text-xs text-red-700">{err('message')}</p>}</div>
      </div>
      <div className="absolute left-[-9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="mt-4 flex items-start gap-2 text-sm text-ink-soft"><input type="checkbox" name="consent" required className="mt-1 h-4 w-4" /><span>I agree that NEXA may use these details to reply to me. Please do not include financial records. See the <a href="/privacy" className="underline">privacy policy</a>.</span></label>
      {err('consent') && <p className="mt-1 text-xs text-red-700">Please tick the box to continue.</p>}
      {state === 'error' && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{msg}</p>}
      <button type="submit" disabled={state === 'sending'} className="btn-gold mt-5 gap-2 disabled:opacity-60">{state === 'sending' ? <><Loader2 size={16} aria-hidden className="animate-spin" />Sending</> : <><Send size={16} aria-hidden />{kind === 'callback' ? 'Request callback' : 'Send message'}</>}</button>
    </form>
  );
}
