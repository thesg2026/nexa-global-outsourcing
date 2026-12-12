'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, X, Send, ArrowRight, Mail, Phone } from 'lucide-react';

type Faq = { q: string; a: string; group: string };
type Msg = { from: 'bot' | 'me'; text?: string; matches?: Faq[]; fallback?: boolean };

const STOP = new Set('a an and are as at be by can do does for from how i if in is it me my of on or our so that the their there this to us we what when where which who why will with you your'.split(' '));
const tokens = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, '');

/** An FAQ assistant. It is not an AI model: it finds the closest published FAQ answers and offers routes to a person. */
export default function ChatWidget({ faqs, whatsapp, waIcon, email }: { faqs: Faq[]; whatsapp: string | null; waIcon: string | null; email: string | null }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: 'Hello! I can answer common questions about NEXA’s services, software, pricing and how we work. Pick a topic or type your question.' }]);
  const [text, setText] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const groups = useMemo(() => [...new Set(faqs.map((f) => f.group))].slice(0, 6), [faqs]);
  const index = useMemo(() => faqs.map((f) => ({ f, t: new Set([...tokens(f.q), ...tokens(f.q), ...tokens(f.a)].map(stem)), qt: new Set(tokens(f.q).map(stem)) })), [faqs]);

  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); }, [open]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, open]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);

  function answer(q: string) {
    const qt = tokens(q).map(stem);
    const scored = index.map(({ f, t, qt: fq }) => ({ f, s: qt.reduce((n, w) => n + (fq.has(w) ? 3 : 0) + (t.has(w) ? 1 : 0), 0) })).filter((x) => x.s >= 2).sort((a, b) => b.s - a.s).slice(0, 2);
    setMsgs((m) => [...m, { from: 'me', text: q }, scored.length ? { from: 'bot', matches: scored.map((x) => x.f) } : { from: 'bot', text: 'I could not find a good match for that. A person can help.', fallback: true }]);
  }
  function topic(g: string) {
    const list = faqs.filter((f) => f.group === g).slice(0, 3);
    setMsgs((m) => [...m, { from: 'me', text: g }, { from: 'bot', matches: list }]);
  }
  const submit = (e: React.FormEvent) => { e.preventDefault(); const q = text.trim(); if (!q) return; setText(''); answer(q); };

  const human = (
    <div className="mt-2 flex flex-wrap gap-2">
      <Link href="/contact" className="btn-outline !min-h-9 gap-1 !px-3 text-xs">Contact form <ArrowRight size={12} aria-hidden /></Link>
      <Link href="/request-a-quote" className="btn-gold !min-h-9 gap-1 !px-3 text-xs">Request a quote</Link>
      {whatsapp && <a href={whatsapp} rel="noopener noreferrer" className="btn !min-h-9 gap-1 bg-[#25D366] !px-3 text-xs text-white">{waIcon ? <Image src={waIcon} alt="" width={16} height={16} /> : <Phone size={12} aria-hidden />}WhatsApp</a>}
      {email && <a href={`mailto:${email}`} className="btn-outline !min-h-9 gap-1 !px-3 text-xs"><Mail size={12} aria-hidden />Email</a>}
    </div>
  );

  return (
    <>
      {open && (
        <div role="dialog" aria-label="NEXA assistant" className="fixed bottom-20 right-3 z-50 flex max-h-[min(36rem,calc(100svh-6rem))] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-warm-300 bg-white shadow-card sm:right-5">
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <Image src="/images/nexa-logos/Circle_White.png" alt="" width={32} height={32} className="h-8 w-8" />
              <div><p className="font-serif text-base leading-tight">NEXA assistant</p><p className="text-[11px] text-warm-300">Automated answers from our FAQs</p></div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"><X size={18} aria-hidden /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-warm p-4 text-sm" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === 'me' ? 'flex justify-end' : ''}>
                <div className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 ${m.from === 'me' ? 'bg-navy text-white' : 'bg-white text-ink shadow-sm'}`}>
                  {m.text && <p>{m.text}</p>}
                  {m.matches?.map((f) => (<div key={f.q} className="mt-1 first:mt-0"><p className="font-semibold text-navy">{f.q}</p><p className="mt-1 text-ink-soft">{f.a}</p></div>))}
                  {m.matches && <p className="mt-2 text-xs"><Link href="/resources/faqs" className="underline">See all FAQs</Link></p>}
                  {(m.fallback || (m.matches && i === msgs.length - 1)) && human}
                </div>
              </div>
            ))}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2">{groups.map((g) => <button key={g} type="button" onClick={() => topic(g)} className="min-h-9 rounded-full border border-warm-300 bg-white px-3 text-xs font-medium text-navy hover:bg-gold-100">{g}</button>)}</div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t border-warm-300 bg-white p-3">
            <label htmlFor="chat-q" className="sr-only">Your question</label>
            <input id="chat-q" ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="Ask about services, pricing, software…" className="input !min-h-10 flex-1" autoComplete="off" />
            <button className="btn-gold !min-h-10 !px-3" aria-label="Send"><Send size={16} aria-hidden /></button>
          </form>
        </div>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close chat' : 'Chat with the NEXA assistant'}
        className="fixed bottom-4 right-3 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-navy text-gold shadow-card ring-2 ring-gold transition-transform hover:scale-105 sm:right-5">
        {open ? <X aria-hidden /> : <MessageCircle aria-hidden />}
      </button>
    </>
  );
}
