import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { IconTile } from '@/components/icons';

export type Feature = { icon: LucideIcon; title: string; text: string };

export function SectionHead({ title, intro, id }: { title: string; intro?: string; id?: string }) {
  return (
    <Reveal className="max-w-2xl">
      <h2 id={id} className="text-3xl">{title}</h2>
      <span aria-hidden className="mt-3 block h-1 w-12 rounded bg-gold" />
      {intro && <p className="mt-3 text-ink-soft">{intro}</p>}
    </Reveal>
  );
}

/** Numbered process steps with icons. */
export function Steps({ items, title, intro }: { items: Feature[]; title: string; intro?: string }) {
  return (
    <section className="mt-10 md:mt-12" aria-label={title}>
      <SectionHead title={title} intro={intro} />
      <ol className={`mt-6 grid gap-4 sm:grid-cols-2 ${items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        {items.map(({ icon, title: t, text }, n) => (
          <Reveal as="li" key={t} delay={n * 80} className="card group">
            <div className="flex items-center justify-between"><IconTile icon={icon} /><span aria-hidden className="font-serif text-3xl text-gold-600/60">{n + 1}</span></div>
            <h3 className="mt-4 text-lg"><span className="sr-only">Step {n + 1}: </span>{t}</h3>
            <p className="mt-2 text-sm text-ink-soft">{text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

/** Icon feature cards. */
export function FeatureGrid({ items, title, intro, cols = 3 }: { items: Feature[]; title: string; intro?: string; cols?: 2 | 3 | 4 }) {
  const c = cols === 4 ? 'lg:grid-cols-4' : cols === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3';
  return (
    <section className="mt-10 md:mt-12" aria-label={title}>
      <SectionHead title={title} intro={intro} />
      <ul className={`mt-6 grid gap-4 sm:grid-cols-2 ${c}`}>
        {items.map(({ icon, title: t, text }, n) => (
          <Reveal as="li" key={t} delay={(n % 3) * 80} className="card lift group">
            <IconTile icon={icon} /><h3 className="mt-4 text-lg">{t}</h3><p className="mt-2 text-sm text-ink-soft">{text}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/** Ticked list in a card. */
export function Checklist({ title, items }: { title: string; items: string[] }) {
  return (
    <Reveal className="card">
      <h3 className="text-xl">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-2.5 text-sm text-ink-soft"><CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-gold-600" /><span>{t}</span></li>
        ))}
      </ul>
    </Reveal>
  );
}

export function TwoLists({ left, right }: { left: { title: string; items: string[] }; right: { title: string; items: string[] } }) {
  return <section className="mt-10 md:mt-12 grid gap-4 md:grid-cols-2"><Checklist {...left} /><Checklist {...right} /></section>;
}

export function FaqList({ items, title = 'Common questions' }: { items: { q: string; a: string }[]; title?: string }) {
  return (
    <section className="mt-10 md:mt-12 max-w-3xl" aria-label={title}>
      <SectionHead title={title} />
      <div className="mt-6 divide-y divide-warm-300 rounded-card bg-white px-5 shadow-card">
        {items.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-medium text-navy">{f.q}<span aria-hidden className="text-xl text-gold-600 transition-transform group-open:rotate-45">+</span></summary>
            <p className="mt-2 text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CtaBand({ title, text, href, label, secondary }: { title: string; text?: string; href: string; label: string; secondary?: { href: string; label: string } }) {
  return (
    <Reveal className="mt-10 md:mt-12 rounded-card bg-navy p-8 text-white md:p-10">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div className="max-w-xl"><h2 className="font-serif text-2xl !text-white md:text-3xl">{title}</h2>{text && <p className="mt-2 text-warm-300">{text}</p>}</div>
        <div className="flex flex-wrap gap-3">
          <Link href={href} className="btn-gold arrow-link gap-2">{label}<ArrowRight size={15} aria-hidden /></Link>
          {secondary && <Link href={secondary.href} className="btn border border-white text-white hover:bg-white hover:text-navy">{secondary.label}</Link>}
        </div>
      </div>
    </Reveal>
  );
}

import { iconFor } from '@/components/icons';
import type { Service } from '@/content/seed';

/** Cards linking to services by slug (falls back to the workstream hub page if the slug is a workstream). */
export function ServiceCards({ slugs, all, title, intro }: { slugs: string[]; all: Service[]; title: string; intro?: string }) {
  const list = slugs.map((sl) => all.find((s) => s.slug === sl)).filter((s): s is Service => !!s);
  if (!list.length) return null;
  return (
    <section className="mt-10 md:mt-12" aria-label={title}>
      <SectionHead title={title} intro={intro} />
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((s, n) => (
          <Reveal as="li" key={s.slug} delay={n * 80} className="card lift group">
            <IconTile icon={iconFor.service(s.slug)} />
            <h3 className="mt-4 text-lg"><Link href={`/services/${s.kind === 'core' ? s.slug : s.page}`} className="hover:text-gold-600">{s.name}</Link></h3>
            <p className="mt-2 text-sm text-ink-soft">{s.summary}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

import { proof } from '@/content/proof';
import Image from 'next/image';
import { Quote, BadgeCheck } from 'lucide-react';

/** Renders only the proof NEXA has verified and added in src/content/proof.ts. Renders nothing when empty. */
export function ProofSection() {
  const { stats, clients, testimonials, credentials } = proof;
  if (!stats.length && !clients.length && !testimonials.length && !credentials.length) return null;
  return (
    <section className="mt-10 md:mt-12" aria-label="Track record">
      <SectionHead title="Our track record" />
      {stats.length > 0 && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (<Reveal as="li" key={s.label} className="card text-center"><p className="font-serif text-4xl text-navy">{s.value}</p><p className="mt-1 text-sm text-ink-soft">{s.label}</p></Reveal>))}
        </ul>
      )}
      {credentials.length > 0 && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {credentials.map((c) => (<Reveal as="li" key={c.title} className="card flex gap-3"><BadgeCheck aria-hidden className="mt-0.5 shrink-0 text-gold-600" /><div><h3 className="text-lg">{c.title}</h3><p className="mt-1 text-sm text-ink-soft">{c.detail}</p></div></Reveal>))}
        </ul>
      )}
      {testimonials.length > 0 && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (<Reveal as="li" key={t.name} className="card"><Quote aria-hidden className="text-gold-600" /><blockquote className="mt-3 text-ink">{t.quote}</blockquote><p className="mt-3 text-sm font-semibold text-navy">{t.name}</p><p className="text-sm text-ink-soft">{t.role}</p></Reveal>))}
        </ul>
      )}
      {clients.length > 0 && (
        <ul className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-6">
          {clients.map((c) => (<li key={c.name}><Image src={c.logo} alt={c.name} width={140} height={48} className="h-10 w-auto object-contain opacity-80" /></li>))}
        </ul>
      )}
    </section>
  );
}

export type Problem = { icon: LucideIcon; problem: string; answer: string; href: string };
/** "If this is your situation" cards: each pairs a common finance problem with the NEXA service that addresses it. */
export function ProblemSolver({ items, title = 'Whatever is slowing your finance team down', intro }: { items: Problem[]; title?: string; intro?: string }) {
  return (
    <section className="mt-10 md:mt-12" aria-label={title}>
      <SectionHead title={title} intro={intro} />
      <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon, problem, answer, href }, n) => (
          <Reveal as="li" key={problem} delay={(n % 3) * 80} className="card lift group flex flex-col">
            <IconTile icon={icon} />
            <h3 className="mt-4 text-lg">{problem}</h3>
            <p className="mt-2 flex-1 text-sm text-ink-soft">{answer}</p>
            <Link href={href} className="arrow-link mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy underline">See how we help <ArrowRight size={14} aria-hidden /></Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/** Image beside text, used for "Delivered from Nepal" style storytelling blocks. */
export function Split({ title, children, img, flip = false }: { title: string; children: React.ReactNode; img: { src: string; width: number; height: number } | null; flip?: boolean }) {
  return (
    <section className="mt-10 md:mt-12 grid items-center gap-8 lg:grid-cols-2" aria-label={title}>
      <Reveal className={flip ? 'lg:order-2' : ''}><h2 className="text-3xl">{title}</h2><span aria-hidden className="mt-3 block h-1 w-12 rounded bg-gold" /><div className="mt-4 space-y-3 text-ink-soft">{children}</div></Reveal>
      {img && <Reveal delay={100}><Image src={img.src} alt="" width={img.width} height={img.height} sizes="(min-width: 1024px) 50vw, 100vw" className="h-auto w-full rounded-card object-cover shadow-card" /></Reveal>}
    </section>
  );
}

import { softwares, softwareGroups } from '@/content/softwares';

/** Software logos grouped by purpose. Logos are third-party trademarks, so the disclaimer is part of the component. */
export function SoftwareSection({ title = 'Software we work in', intro = 'We work inside the tools you already use, so you keep your accounts, your data and your history.', grouped = true }: { title?: string; intro?: string; grouped?: boolean }) {
  const tile = (s: (typeof softwares)[number], n: number) => (
    <Reveal as="li" key={s.name} delay={(n % 6) * 40} className="group flex flex-col items-center gap-2 rounded-card border border-warm-300 bg-white p-4 text-center transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-card">
      <Image src={`/images/softwares/${s.file}`} alt="" width={64} height={64} className="h-14 w-14 object-contain" />
      <span className="text-xs font-medium text-navy">{s.name}</span>
    </Reveal>
  );
  return (
    <section className="mt-10 md:mt-12" aria-label={title}>
      <SectionHead title={title} intro={intro} />
      {grouped ? (
        <div className="mt-6 space-y-6">
          {Object.entries(softwareGroups).map(([g, label]) => (
            <div key={g}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{label}</h3>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">{softwares.filter((s) => s.group === g).map(tile)}</ul>
            </div>
          ))}
        </div>
      ) : <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9">{softwares.map(tile)}</ul>}
      <p className="mt-4 text-xs text-ink-soft">Product names and logos are trademarks of their respective owners. NEXA is not affiliated with or endorsed by them. Tell us what you use and we will confirm support in your quote.</p>
    </section>
  );
}

/** A photo grid with captions, for market pages. */
export function PhotoGrid({ title, intro, photos }: { title: string; intro?: string; photos: { src: string; width: number; height: number; caption: string }[] }) {
  if (!photos.length) return null;
  return (
    <section className="mt-10 md:mt-12" aria-label={title}>
      <SectionHead title={title} intro={intro} />
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {photos.map((p, n) => (
          <Reveal as="li" key={p.src} delay={(n % 4) * 80} className="group relative overflow-hidden rounded-card bg-navy shadow-card">
            <Image src={p.src} alt="" width={p.width} height={p.height} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-sm font-medium text-white"><MapPin size={14} aria-hidden className="text-gold" />{p.caption}</span>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
