'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, ChevronDown, ArrowRight, Briefcase, Users, Factory, Globe, Tag, Info, MapPin, Building2, Calculator } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { quoteHref } from '@/lib/site';
import { iconFor } from '@/components/icons';

type Item = { label: string; href: string };
type Kind = 'service' | 'industry' | 'market' | 'audience';
type Feature = { src: string; width: number; height: number; title: string; text: string; href: string };
type Group = { label: string; href: string; icon?: string; feature?: Feature; columns?: { title: string; kind?: Kind; items: Item[] }[] };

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
              <div key={g.label} className="flex h-16 items-center" onMouseEnter={() => setOpen(g.label)} onMouseLeave={() => setOpen(null)}>
                <button aria-expanded={open === g.label} aria-haspopup="true" onClick={() => setOpen(open === g.label ? null : g.label)} className={`${cls} relative`}>
                  {Icon && <Icon size={16} aria-hidden className="text-gold-600" />}{g.label}
                  <ChevronDown size={14} aria-hidden className={`transition-transform ${open === g.label ? 'rotate-180' : ''}`} />{underline}
                </button>
                {open === g.label && (
                  <div className="hdr-in absolute inset-x-0 top-full z-50 border-b border-warm-300 bg-white shadow-card">
                    <div className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_18rem]">
                      <div className={`grid gap-8 ${g.columns.length > 3 ? 'grid-cols-4' : g.columns.length === 3 ? 'grid-cols-3' : g.columns.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {g.columns.map((c) => (
                          <div key={c.title}>
                            <p className="mb-2 border-b border-warm-300 pb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">{c.title}</p>
                            <ul className="space-y-0.5">
                              {c.items.map((it) => {
                                const I = itemIcon(c.kind, it.href);
                                return (
                                  <li key={it.href}>
                                    <Link href={it.href} onClick={() => setOpen(null)} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-gold-100">
                                      {I && <I size={15} aria-hidden className="shrink-0 text-gold-600" />}<span>{it.label}</span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                      {g.feature && (
                        <Link href={g.feature.href} onClick={() => setOpen(null)} className="group relative hidden overflow-hidden rounded-card bg-navy lg:block">
                          <Image src={g.feature.src} alt="" width={g.feature.width} height={g.feature.height} sizes="288px" className="h-full min-h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                            <span className="block font-serif text-lg">{g.feature.title}</span>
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
  );
}
