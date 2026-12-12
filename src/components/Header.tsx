'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, ChevronDown, ArrowRight, Briefcase, Users, Factory, Globe, Tag, Info, MapPin, Building2, Calculator } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { quoteHref } from '@/lib/site';
import { iconFor } from '@/components/icons';

type Item = { label: string; href: string; desc?: string };
type Kind = 'service' | 'industry' | 'market' | 'audience';
type Feature = { src: string; width: number; height: number; title: string; text: string; href: string };
type Group = { label: string; href: string; icon?: string; feature?: Feature; columns?: { title: string; kind?: Kind; wide?: boolean; items: Item[] }[] };

const GROUP_ICONS: Record<string, LucideIcon> = { services: Briefcase, who: Users, industries: Factory, markets: Globe, pricing: Tag, about: Info };

function itemIcon(kind: Kind | undefined, href: string): LucideIcon | null {
  const slug = href.split('/').filter(Boolean).pop() ?? '';
  switch (kind) {
    case 'service': return iconFor.service(slug);
    case 'industry': return iconFor.industry(slug);
    case 'market': return MapPin;
    case 'audience': return slug === 'accounting-firms' ? Calculator : Building2;
    default: return null;
  }
}

export default function Header({ groups, cta = 'Request a Quote' }: { groups: Group[]; cta?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const panels = useRef<Record<string, HTMLDivElement | null>>({});
  const clear = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  // Hover intent: a short delay stops the menu flickering as the pointer crosses the bar; moving between menus switches at once.
  const hoverOpen = (label: string) => { clear(); if (open) { setOpen(label); return; } timer.current = setTimeout(() => setOpen(label), 90); };
  const hoverClose = () => { clear(); timer.current = setTimeout(() => setOpen(null), 180); };
  useEffect(() => clear, []);
  const focusFirst = (label: string) => setTimeout(() => panels.current[label]?.querySelector<HTMLAnchorElement>('a')?.focus(), 30);

  useEffect(() => { setOpen(null); setMobile(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); setMobile(false); } };
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); window.removeEventListener('scroll', onScroll); };
  }, []);

  const active = (g: Group) => path === g.href || (g.href !== '/' && path.startsWith(g.href.split('/').slice(0, 2).join('/')));

  return (
    <>
    {open && <div aria-hidden className="pointer-events-none fixed inset-0 z-30 bg-navy/25 backdrop-blur-[1px]" />}
    <header ref={ref} className={`sticky top-0 z-40 border-b bg-warm/95 backdrop-blur transition-shadow ${scrolled ? 'border-warm-300 shadow-card' : 'border-transparent'}`}>
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2" aria-label="NEXA home">
          <span aria-hidden className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy font-serif text-lg font-semibold text-gold transition-transform group-hover:rotate-[-6deg]">N</span>
          <span className="font-serif text-2xl font-semibold tracking-wide text-navy">NEXA</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {groups.map((g) => {
            const Icon = g.icon ? GROUP_ICONS[g.icon] : undefined;
            const on = active(g);
            const cls = `flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-gold-100 hover:text-navy ${on ? 'text-navy' : 'text-ink-soft'}`;
            const underline = <span aria-hidden className={`absolute inset-x-3 -bottom-px h-0.5 rounded bg-gold transition-opacity ${on ? 'opacity-100' : 'opacity-0'}`} />;
            return g.columns ? (
              <div key={g.label} className="flex h-16 items-center" onMouseEnter={() => hoverOpen(g.label)} onMouseLeave={hoverClose}
                onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen((o) => (o === g.label ? null : o)); }}
                onKeyDown={(e) => { if (e.key === 'Escape' && open === g.label) { setOpen(null); triggers.current[g.label]?.focus(); } }}>
                <button ref={(el) => { triggers.current[g.label] = el; }} aria-expanded={open === g.label} aria-haspopup="true" aria-controls={`mega-${g.icon ?? g.label}`}
                  onClick={() => { clear(); setOpen(open === g.label ? null : g.label); }}
                  onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(g.label); focusFirst(g.label); } }}
                  className={`${cls} relative`}>
                  {Icon && <Icon size={16} aria-hidden className="text-gold-600" />}{g.label}
                  <ChevronDown size={14} aria-hidden className={`transition-transform ${open === g.label ? 'rotate-180' : ''}`} />{underline}
                </button>
                {open === g.label && (
                  <div id={`mega-${g.icon ?? g.label}`} ref={(el) => { panels.current[g.label] = el; }} className="hdr-in absolute inset-x-0 top-full z-50 border-b border-warm-300 bg-white shadow-card">
                    <div className="container-x grid max-h-[calc(100vh-9rem)] gap-8 overflow-y-auto py-7 lg:grid-cols-[1fr_17rem]">
                      <div className="grid gap-x-8 gap-y-6" style={{ gridTemplateColumns: `repeat(${Math.min(g.columns.reduce((n, c) => n + (c.wide ? 2 : 1), 0), 4)}, minmax(0, 1fr))` }}>
                        {g.columns.map((c) => (
                          <div key={c.title} className={c.wide ? 'col-span-2' : ''}>
                            <p className="mb-2 flex items-center gap-2 border-b border-warm-300 pb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />{c.title}</p>
                            <ul className={`gap-x-4 ${c.wide ? 'sm:columns-2' : ''}`}>
                              {c.items.map((it) => {
                                const I = itemIcon(c.kind, it.href);
                                return (
                                  <li key={it.href} className="mb-0.5 break-inside-avoid">
                                    <Link href={it.href} onClick={() => setOpen(null)} className="group flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-gold-100 focus-visible:bg-gold-100">
                                      {I && <span aria-hidden className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy/5 text-gold-600 transition-colors group-hover:bg-gold group-hover:text-navy"><I size={14} /></span>}
                                      <span className="min-w-0">
                                        <span className="block font-medium text-navy">{it.label}</span>
                                        {it.desc && <span className="line-clamp-1 block text-xs text-ink-soft">{it.desc}</span>}
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                      {g.feature && (
                        <Link href={g.feature.href} onClick={() => setOpen(null)} className="group relative hidden self-start overflow-hidden rounded-card bg-navy lg:block">
                          <Image src={g.feature.src} alt="" width={g.feature.width} height={g.feature.height} sizes="272px" className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                            <span className="block font-serif text-lg leading-snug">{g.feature.title}</span>
                            <span className="mt-1 block text-xs text-warm-300">{g.feature.text}</span>
                            <span className="arrow-link mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold">Explore <ArrowRight size={12} aria-hidden /></span>
                          </span>
                        </Link>
                      )}
                    </div>
                    <div className="bg-navy">
                      <div className="container-x flex items-center justify-between py-3 text-sm text-white">
                        <Link href={g.href} onClick={() => setOpen(null)} className="arrow-link inline-flex items-center gap-2 font-semibold hover:text-gold">View all {g.label.toLowerCase()} <ArrowRight size={14} aria-hidden /></Link>
                        <Link href={quoteHref()} onClick={() => setOpen(null)} className="text-warm-300 hover:text-gold">Request a quote</Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link key={g.label} href={g.href} className={`${cls} relative`} aria-current={on ? 'page' : undefined}>
                {Icon && <Icon size={16} aria-hidden className="text-gold-600" />}{g.label}{underline}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href={quoteHref()} className="btn-gold arrow-link hidden gap-2 sm:inline-flex">{cta}<ArrowRight size={15} aria-hidden /></Link>
          <button className="btn lg:hidden" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {mobile && (
        <nav aria-label="Mobile" className="hdr-in container-x max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-warm-300 pb-6 lg:hidden">
          <ul className="divide-y divide-warm-300">
            {groups.map((g) => {
              const Icon = g.icon ? GROUP_ICONS[g.icon] : undefined;
              const exp = mobileOpen === g.label;
              return (
                <li key={g.label}>
                  <div className="flex items-center">
                    <Link href={g.href} className="flex min-h-12 flex-1 items-center gap-3 text-base font-medium text-navy">
                      {Icon && <Icon size={18} aria-hidden className="text-gold-600" />}{g.label}
                    </Link>
                    {g.columns && (
                      <button className="inline-flex h-12 w-12 items-center justify-center" aria-expanded={exp} aria-label={`${exp ? 'Hide' : 'Show'} ${g.label} links`} onClick={() => setMobileOpen(exp ? null : g.label)}>
                        <ChevronDown size={18} aria-hidden className={`transition-transform ${exp ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>
                  {g.columns && exp && (
                    <ul className="mb-3 ml-8 space-y-0.5">
                      {g.columns.flatMap((c) => c.items.map((it) => ({ it, kind: c.kind }))).map(({ it, kind }) => {
                        const I = itemIcon(kind, it.href);
                        return <li key={it.href}><Link href={it.href} className="flex min-h-11 items-center gap-2 text-sm text-ink-soft">{I && <I size={14} aria-hidden className="text-gold-600" />}{it.label}</Link></li>;
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <Link href={quoteHref()} className="btn-gold mt-4 w-full gap-2">{cta}<ArrowRight size={15} aria-hidden /></Link>
        </nav>
      )}
    </header>
    </>
  );
}
