'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { quoteHref } from '@/lib/site';

type Item = { label: string; href: string };
type Group = { label: string; href: string; columns?: { title: string; items: Item[] }[] };

export default function Header({ groups, cta = 'Request a Quote' }: { groups: Group[]; cta?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); setMobile(false); } };
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, []);

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-warm-300 bg-warm/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="font-serif text-2xl font-semibold tracking-wide text-navy">NEXA</Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {groups.map((g) => g.columns ? (
            <div key={g.label} className="relative" onMouseEnter={() => setOpen(g.label)} onMouseLeave={() => setOpen(null)}>
              <button
                aria-expanded={open === g.label} aria-haspopup="true"
                onClick={() => setOpen(open === g.label ? null : g.label)}
                className="flex min-h-11 items-center gap-1 rounded px-3 text-sm font-medium text-navy hover:text-gold-600">
                {g.label}<ChevronDown size={14} aria-hidden />
              </button>
              {open === g.label && (
                <div className="absolute left-0 top-full w-[34rem] rounded-card bg-white p-6 shadow-card">
                  <div className="grid grid-cols-2 gap-6">
                    {g.columns.map((c) => (
                      <div key={c.title}>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">{c.title}</p>
                        <ul className="space-y-1">
                          {c.items.map((it) => (
                            <li key={it.href}><Link href={it.href} onClick={() => setOpen(null)} className="block rounded py-1 text-sm hover:text-gold-600">{it.label}</Link></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <Link href={g.href} onClick={() => setOpen(null)} className="mt-4 inline-block text-sm font-semibold text-navy underline">View all {g.label.toLowerCase()}</Link>
                </div>
              )}
            </div>
          ) : (
            <Link key={g.label} href={g.href} className="flex min-h-11 items-center rounded px-3 text-sm font-medium text-navy hover:text-gold-600">{g.label}</Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href={quoteHref()} className="btn-gold hidden sm:inline-flex">{cta}</Link>
          <button className="btn lg:hidden" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {mobile && (
        <nav aria-label="Mobile" className="container-x border-t border-warm-300 pb-6 lg:hidden">
          <ul className="divide-y divide-warm-300">
            {groups.map((g) => (
              <li key={g.label}><Link href={g.href} onClick={() => setMobile(false)} className="flex min-h-12 items-center text-base font-medium text-navy">{g.label}</Link></li>
            ))}
          </ul>
          <Link href={quoteHref()} onClick={() => setMobile(false)} className="btn-gold mt-4 w-full">{cta}</Link>
        </nav>
      )}
    </header>
  );
}
