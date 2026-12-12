import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Factory, Globe, Layers, Building2, Calculator, ClipboardCheck, KeyRound, Search, ShieldCheck, Workflow, MapPin } from 'lucide-react';
import { getServices, seed } from '@/lib/data';
import { SITE, quoteHref } from '@/lib/site';
import { loadPage } from '@/lib/pages';
import { images } from '@/content/images';
import { iconFor, IconTile } from '@/components/icons';
import Reveal from '@/components/Reveal';
import { proof } from '@/content/proof';
import { BadgeCheck } from 'lucide-react';
import { FeatureGrid, ProblemSolver, Split, ProofSection, SoftwareSection } from '@/components/sections';
import { whyNexa, problems, faqGroups } from '@/content/details';
import IndustryExplorer from '@/components/IndustryExplorer';
import HeroSlideshow from '@/components/HeroSlideshow';
import TeamGallery from '@/components/TeamGallery';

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
  const slides = images.heroSlides.filter((x): x is NonNullable<typeof x> => !!x);
  const headline = home?.blocks.find((b) => b.type === 'heading');
  const sub = home?.blocks.find((b) => b.type === 'paragraph');

  return (
    <>
      <HeroSlideshow slides={slides} className="flex min-h-[min(calc(100svh-4rem),58rem)] items-center md:min-h-[min(calc(100svh-6.25rem),58rem)]">
        <div className="container-x relative w-full py-12 sm:py-14 lg:py-10">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-navy/40 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold backdrop-blur">
              <ShieldCheck size={14} aria-hidden /> {SITE.historyLine}
            </p>
            <h1 className="mt-5 font-serif text-[clamp(2rem,5.5vw,4rem)] leading-tight !text-white">
              {headline?.type === 'heading' ? headline.text : 'One Outsourcing Partner for Your Entire Finance Operation'}
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-warm-300 md:text-xl">{sub?.type === 'paragraph' ? sub.text : ''}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={quoteHref({ type: 'quote', client: 'business' })} className="btn-gold arrow-link gap-2">Request an Outsourcing Quote <ArrowRight size={16} aria-hidden /></Link>
              <Link href={quoteHref({ type: 'partnership', client: 'accounting_firm' })} className="btn border border-white text-white hover:bg-white hover:text-navy">Discuss White-Label Support</Link>
            </div>
            <p className="mt-6 inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white">
              {proof.credentials.slice(0, 2).map((c) => (<span key={c.title} className="inline-flex items-center gap-1.5"><BadgeCheck size={16} aria-hidden className="text-gold" />{c.title}</span>))}
            </p>
            <ul className="mt-10 grid max-w-xl grid-cols-3 gap-3 text-white">
              {[[Layers, seed.services.length, 'services'], [Factory, seed.industries.length, 'industries'], [Globe, seed.markets.length, 'markets']].map(([I, n, l]) => {
                const Icon = I as typeof Layers;
                return (
                  <li key={l as string} className="rounded-xl border border-white/15 bg-navy/50 p-3 backdrop-blur">
                    <Icon size={18} aria-hidden className="text-gold" />
                    <p className="mt-1 font-serif text-2xl">{n as number}</p>
                    <p className="text-xs uppercase tracking-wide text-warm-300">{l as string}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </HeroSlideshow>

      <section className="container-x mt-10 md:mt-12 grid gap-6 md:grid-cols-2" aria-labelledby="paths">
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

      <div className="container-x"><ProblemSolver items={problems} /></div>

      <div className="container-x"><FeatureGrid title="Why NEXA" intro="One accountable team, a review step before handoff, and clear roles for you and for us." items={whyNexa} /></div>

      <section className="container-x mt-12 md:mt-14">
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

      <section className="mt-12 md:mt-14 bg-navy-50 py-10">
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

      <div className="container-x"><TeamGallery title="How we work" start={2} /></div>

      <section className="container-x mt-12 md:mt-14" aria-labelledby="ind-h">
        <Reveal className="max-w-2xl">
          <h2 id="ind-h" className="text-3xl">Industries we support</h2>
          <span aria-hidden className="mt-3 block h-1 w-12 rounded bg-gold" />
          <p className="mt-3 text-ink-soft">Every sector has its own finance rhythm. Pick a group to see the work we do and open any sector for detail.</p>
        </Reveal>
        <div className="mt-6">
          <IndustryExplorer groups={seed.industryGroups} items={seed.industries.map((i) => ({ slug: i.slug, name: i.name, work: i.work, group: i.group, img: images.industries[i.slug] ? { src: images.industries[i.slug]!.src, width: images.industries[i.slug]!.width, height: images.industries[i.slug]!.height } : null }))} />
        </div>
      </section>

      <div className="container-x">
        <Split title="Delivered from Nepal, led in your market" img={images.markets.np}>
          <p>NEXA’s delivery teams work from Nepal. In each market you work with a relationship lead who owns onboarding, scope changes, check-ins and escalations, so there is one person to talk to.</p>
          <p>Work is produced by specialists and checked by a reviewer before it reaches you. You keep final approval for payments and statutory sign-off.</p>
          <Link href="/about" className="arrow-link inline-flex items-center gap-2 font-semibold text-navy underline">About NEXA <ArrowRight size={16} aria-hidden /></Link>
        </Split>
        <ProofSection />
      </div>

      <section className="container-x mt-12 md:mt-14">
        <Reveal><h2 className="text-3xl">Markets</h2></Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {seed.markets.map((m, n) => (
            <Reveal key={m.slug} delay={n * 100} className={`card lift group overflow-hidden !p-0 ${n === 0 ? 'ring-2 ring-gold' : ''}`}>
              {(() => { const im = images.markets[m.slug as 'au' | 'uk' | 'us']; return im ? <Image src={im.src} alt="" width={im.width} height={im.height} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : null; })()}
              <div className="p-6"><div className="flex items-center gap-3"><IconTile icon={MapPin} /><h3 className="text-xl">{m.name}</h3></div>
              <p className="mt-3 text-sm text-ink-soft">{m.example}</p>
              <div className="mt-4 flex gap-4 text-sm font-semibold">
                <Link className="underline" href={`/markets/${m.path}`}>Market page</Link>
                <Link className="underline" href={quoteHref({ market: m.slug })}>Get a quote</Link>
              </div></div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x mt-12 md:mt-14">
        <Reveal className="card flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-3xl">Pricing</h2>
            <p className="mt-2 max-w-2xl text-ink-soft">Monthly outsourcing, dedicated capacity and one-off projects. Prices are published as NEXA approves them; until then each service shows its pricing basis.</p></div>
          <Link href="/pricing" className="btn-gold arrow-link gap-2">See pricing <ArrowRight size={16} aria-hidden /></Link>
        </Reveal>
      </section>

      <div className="container-x"><SoftwareSection /></div>

      <section className="container-x mt-12 md:mt-14 max-w-3xl">
        <Reveal><h2 className="text-3xl">Common questions</h2></Reveal>
        <div className="mt-6 divide-y divide-warm-300">
          {[...seed.coreFaqs, ...faqGroups[0].items.slice(0, 3), ...faqGroups[3].items.slice(0, 2)].map((f) => (
            <details key={f.q} className="group py-4"><summary className="min-h-11 cursor-pointer font-medium text-navy">{f.q}</summary><p className="mt-2 text-ink-soft">{f.a}</p></details>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/resources/faqs" className="btn-outline">See all FAQs</Link><Link href={quoteHref()} className="btn-gold">Request a Quote</Link></div>
      </section>
    </>
  );
}
