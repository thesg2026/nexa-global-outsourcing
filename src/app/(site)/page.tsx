import Link from 'next/link';
import { getServices, seed } from '@/lib/data';
import { SITE, quoteHref } from '@/lib/site';
import { loadPage } from '@/lib/pages';

export const revalidate = 300;

const steps = [
  ['Discovery and scope', 'We review your records, software and volumes, then agree scope and approvals.'],
  ['Access and onboarding', 'You grant access to your platforms. Your relationship lead coordinates setup.'],
  ['Production and review', 'The delivery team produces the work and it is reviewed against agreed checklists.'],
  ['Reporting and handoff', 'You receive reports and a documented handoff for your approval.'],
];

export default async function Home() {
  const core = (await getServices()).filter((s) => s.kind === 'core').slice(0, 8);
  const home = await loadPage('home');
  const headline = home?.blocks.find((b) => b.type === 'heading');
  const sub = home?.blocks.find((b) => b.type === 'paragraph');
  return (
    <>
      <section className="bg-navy text-white">
        <div className="container-x py-20 md:py-28">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">{SITE.historyLine}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl !text-white md:text-5xl">{headline?.type === 'heading' ? headline.text : 'One Outsourcing Partner for Your Entire Finance Operation'}</h1>
          <p className="mt-5 max-w-2xl text-lg text-warm-300">{sub?.type === 'paragraph' ? sub.text : ''}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={quoteHref({ type: 'quote', client: 'business' })} className="btn-gold">Request an Outsourcing Quote</Link>
            <Link href={quoteHref({ type: 'partnership', client: 'accounting_firm' })} className="btn border border-white text-white hover:bg-white hover:text-navy">Discuss White-Label Support</Link>
          </div>
        </div>
      </section>

      <section className="container-x mt-16 grid gap-6 md:grid-cols-2" aria-labelledby="paths">
        <h2 id="paths" className="sr-only">Choose your path</h2>
        <div className="card">
          <h3 className="text-2xl">For accounting firms</h3>
          <p className="mt-2 text-ink-soft">White-label production under your procedures, with a documented handoff for your review.</p>
          <div className="mt-5 flex gap-3"><Link className="btn-gold" href="/who-we-help/accounting-firms">See white-label delivery</Link><Link className="btn-outline" href="/pricing#models">Compare models</Link></div>
        </div>
        <div className="card">
          <h3 className="text-2xl">For businesses</h3>
          <p className="mt-2 text-ink-soft">Recurring bookkeeping and finance operations with one accountable team.</p>
          <div className="mt-5 flex gap-3"><Link className="btn-gold" href="/who-we-help/businesses">See outsourced finance</Link><Link className="btn-outline" href="/pricing#models">Compare models</Link></div>
        </div>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-3xl">Core services</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {core.map((s) => (
            <li key={s.slug} className="card">
              <h3 className="text-lg"><Link href={`/services/${s.slug}`} className="hover:text-gold-600">{s.name}</Link></h3>
              <p className="mt-2 text-sm text-ink-soft">{s.deliverables.slice(0, 3).join(', ')}.</p>
            </li>
          ))}
        </ul>
        <Link href="/services" className="mt-6 inline-block font-semibold text-navy underline">View the full catalogue</Link>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-3xl">How an engagement runs</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-4">
          {steps.map(([t, d], n) => (
            <li key={t} className="card"><span className="text-sm font-semibold text-gold-600">Step {n + 1}</span><h3 className="mt-1 text-lg">{t}</h3><p className="mt-2 text-sm text-ink-soft">{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-3xl">Markets</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {seed.markets.map((m, n) => (
            <div key={m.slug} className={`card ${n === 0 ? 'ring-2 ring-gold' : ''}`}>
              <h3 className="text-xl">{m.name}</h3>
              <p className="mt-2 text-sm text-ink-soft">{m.example}</p>
              <div className="mt-4 flex gap-3 text-sm font-semibold">
                <Link className="underline" href={`/markets/${m.path}`}>Market page</Link>
                <Link className="underline" href={quoteHref({ market: m.slug })}>Get a quote</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-3xl">Pricing</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">Monthly outsourcing, dedicated capacity and one-off projects. Prices are published as NEXA approves them; until then each service shows its pricing basis.</p>
        <Link href="/pricing" className="btn-gold mt-5">See pricing</Link>
      </section>

      <section className="container-x mt-20 max-w-3xl">
        <h2 className="text-3xl">Common questions</h2>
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
