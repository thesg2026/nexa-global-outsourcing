'use client';
import { useState } from 'react';
import { Mail } from 'lucide-react';

/** Footer sign-up. Saved to Supabase through /api/subscribe as "pending" until NEXA connects an email provider. */
export default function SubscribeForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    try {
      const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: f.get('email'), market: f.get('market'), source_url: window.location.href, consent: f.get('consent') === 'on', website: f.get('website') || undefined }) });
      setState(r.ok ? 'done' : 'error');
    } catch { setState('error'); }
  }
  if (state === 'done') return <p role="status" className="text-sm text-gold">Thanks. You are on the list.</p>;
  return (
    <form onSubmit={onSubmit} className="space-y-2" aria-label="Subscribe to NEXA updates">
      <label htmlFor="sub-email" className="text-sm font-semibold uppercase tracking-wide text-white">Stay informed</label>
      <div className="flex gap-2">
        <input id="sub-email" name="email" type="email" required autoComplete="email" placeholder="Your email" className="input !bg-white/10 !text-white placeholder:text-warm-300 !border-white/20" />
        <select name="market" aria-label="Your market" defaultValue="other" className="input w-auto !bg-white/10 !text-white !border-white/20"><option className="text-ink" value="au">AU</option><option className="text-ink" value="uk">UK</option><option className="text-ink" value="us">US</option><option className="text-ink" value="other">Other</option></select>
        <button className="btn-gold shrink-0 px-4" aria-label="Subscribe"><Mail size={16} aria-hidden /></button>
      </div>
      <div className="absolute left-[-9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex items-start gap-2 text-xs text-warm-300"><input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4" /><span>I agree to receive occasional updates from NEXA and can unsubscribe at any time.</span></label>
      {state === 'error' && <p role="alert" className="text-xs text-red-300">Could not subscribe. Please try again.</p>}
    </form>
  );
}
