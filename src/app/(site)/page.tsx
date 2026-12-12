import Link from 'next/link';
import { ArrowRight, Building2, Calculator, ClipboardCheck, KeyRound, Search, ShieldCheck, Workflow, MapPin } from 'lucide-react';
import { getServices, seed } from '@/lib/data';
import { SITE, quoteHref } from '@/lib/site';
import { loadPage } from '@/lib/pages';
import { images } from '@/content/images';
import { iconFor, IconTile } from '@/components/icons';
import Reveal from '@/components/Reveal';
import HeroVisual from '@/components/HeroVisual';
import Picture from '@/components/Picture';

export const revalidate = 300;

const steps = [
  { icon: Search, title: 'Discovery and scope', text: 'We review your records, software and volumes, then agree scope and approvals.' },
  { icon: KeyRound, title: 'Access and onboarding', text: 'You grant access to your platforms. Your relationship lead coordinates setup.' },
  { icon: Workflow, title: 'Production and review', text: 'The delivery team produces the work and it is reviewed against agreed checklists.' },
  { icon: ClipboardCheck, title: 'Reporting and handoff', text: 'You receive reports and a documented handoff for your approval.' },
];

export default async function Home() {
  const core = (await getServices()).filter((s) => s.kind === 'core').slice(0, 8);
  const home = await loadPage('home');
  const headline = home?.blocks.find((b) => b.type === 'heading');
  const sub = home?.blocks.find((b) => b.type === 'paragraph');

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="container-x relative grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
              <ShieldCheck size={14} aria-hidden /> {SITE.historyLine}
            </p>
            <h1 className="mt-5 max-w-3xl font-serif text-4xl !text-white md:text-5xl">
              {headline?.type === 'heading' ? headline.text : 'One Outsourcing Partner for Your Entire Finance Operation'}
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-warm-300">{sub?.type === 'paragraph' ? sub.text : ''}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={quoteHref({ type: 'quote', client: 'business' })} className="btn-gold arrow-link gap-2">Request an Outsourcing Quote <ArrowRight size={16} aria-hidden /></Link>
              <Link href={quoteHref({ type: 'partnership', client: 'accounting_firm' })} className="btn border border-white text-white hover:bg-white hover:text-navy">Discuss White-Label Support</Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <Picture img={images.hero} priority sizes="(min-width: 1024px) 40vw, 90vw" fallback={<HeroVisual className="h-auto w-full" />} />
          </div>
        </div>
      </section>

      <section className="container-x mt-16 grid gap-6 md:grid-cols-2" aria-labelledby="paths">
        <h2 id="paths" className="sr-only">Choose your path</h2>
        <Reveal className="card lift group">
          <div className="flex items-start gap-4"><IconTile icon={Calculator} />
            <div><h3 className="text-2xl">For accounting firms</h3>
              <p className="mt-2 text-ink-soft">White-label production under your procedures, with a documented handoff for your review.</p></div></div>
          <div className="mt-5 flex flex-wrap gap-3"><Link className="btn-gold" href="/who-we-help/accounting-firms">See white-label delivery</Link><Link className="btn-outline" href="/pricing#models">Compare models</Link></div>
        </Reveal>
        <Reveal delay={100} className="card lift group">
          <div className="flex items-start gap-4"><IconTile icon={Building2} />
            <div><h3 className="text-2xl">For businesses</h3>
              <p className="mt-2 text-ink-soft">Recurring bookkeeping and finance operations with one accountable team.</p></div></div>
          <div className="mt-5 flex flex-wrap gap-3"><Link className="btn-gold" href="/who-we-help/businesses">See outsourced finance</Link><Link className="btn-outline" href="/pricing#models">Compare models</Link></div>
        </Reveal>
      </section>

      <section className="container-x mt-20">
        <Reveal><h2 className="text-3xl">Core services</h2></Reveal>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {core.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={(i % 4) * 80} className="card lift group">
              <IconTile icon={iconFor.service(s.slug)} />
              <h3 className="mt-4 text-lg"><Link href={`/services/${s.slug}`} className="hover:text-gold-600">{s.name}</Link></h3>
              <p className="mt-2 text-sm text-ink-soft">{s.deliverables.slice(0, 3).join(', ')}.</p>
            </Reveal>
          ))}
        </ul>
        <Link href="/services" className="arrow-link mt-6 inline-flex items-center gap-2 font-semibold text-navy underline">View the full catalogue <ArrowRight size={16} aria-hidden /></Link>
      </section>

      <section className="mt-20 bg-navy-50 py-16">
        <div className="container-x">
          <Reveal><h2 className="text-3xl">How an engagement runs</h2></Reveal>
          <ol className="relative mt-8 grid gap-4 md:grid-cols-4">
            {steps.map(({ icon: Icon, title, text }, n) => (
              <Reveal as="li" key={title} delay={n * 100} className="card group">
                <div className="flex items-center justify-between">
                  <IconTile icon={Icon} />
                  <span className="font-serif text-3xl text-gold-600/60" aria-hidden>{n + 1}</span>
                </div>
                <h3 className="mt-4 text-lg"><span className="sr-only">Step {n + 1}: </span>{title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x mt-20">
        <Reveal><h2 className="text-3xl">Markets</h2></Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {seed.markets.map((m, n) => (
            <Reveal key={m.slug} delay={n * 100} className={`card lift group ${n === 0 ? 'ring-2 ring-gold' : ''}`}>
              <div className="flex items-center gap-3"><IconTile icon={MapPin} /><h3 className="text-xl">{m.name}</h3></div>
              <p className="mt-3 text-sm text-ink-soft">{m.example}</p>
              <div className="mt-4 flex gap-4 text-sm font-semibold">
                <Link className="underline" href={`/markets/${m.path}`}>Market page</Link>
                <Link className="underline" href={quoteHref({ market: m.slug })}>Get a quote</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x mt-20">
        <Reveal className="card flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-3xl">Pricing</h2>
            <p className="mt-2 max-w-2xl text-ink-soft">Monthly outsourcing, dedicated capacity and one-off projects. Prices are published as NEXA approves them; until then each service shows its pricing basis.</p></div>
          <Link href="/pricing" className="btn-gold arrow-link gap-2">See pricing <ArrowRight size={16} aria-hidden /></Link>
        </Reveal>
      </section>

      <section className="container-x mt-20 max-w-3xl">
        <Reveal><h2 className="text-3xl">Common questions</h2></Reveal>
        <div className="mt-6 divide-y divide-warm-300">
          {seed.coreFaqs.map((f) => (
            <details key={f.q} className="group py-4"><summary className="min-h-11 cursor-pointer font-medium text-navy">{f.q}</summary><p className="mt-2 text-ink-soft">{f.a}</p></details>
          ))}
        </div>
        <Link href={quoteHref()} className="btn-gold mt-8">Request a Quote</Link>
      </section>
    </>
  );
}
