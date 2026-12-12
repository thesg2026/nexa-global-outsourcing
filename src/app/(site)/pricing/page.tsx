import { FeatureGrid, FaqList, CtaBand } from '@/components/sections';
import { pricingHow, pricingFaqs } from '@/content/details';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { Tag } from 'lucide-react';
import { images } from '@/content/images';
import Picture from '@/components/Picture';
import Reveal from '@/components/Reveal';
import { iconFor, IconTile } from '@/components/icons';
import type { Metadata } from 'next';
import { getServices, getRates, formatPrice, seed } from '@/lib/data';
import { quoteHref } from '@/lib/site';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Pricing', description: 'Engagement models and the pricing basis for every NEXA service.' };

export default async function Pricing() {
  const [services, rates] = await Promise.all([getServices(), getRates()]);
  const priceOf = (slug: string) => {
    const r = rates.filter((x) => x.service_slug === slug);
    return r.length ? r.map(formatPrice).join('; ') : 'Custom quote';
  };
  return (
    <>
      <PageHero title="Pricing" intro="Amounts shown are in the currency stated beside each price. Taxes and third-party fees are noted on each rate. Where scope needs discovery, we quote after reviewing your records." eyebrow="Pricing" icon={Tag}></PageHero>
    <div className="container-x py-9 md:py-10">

      <h2 id="models" className="text-2xl">Engagement models</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {seed.engagementModels.map((m) => (
          <Reveal key={m.slug} className="card lift group">
            {images.models[m.slug] ? <Picture img={images.models[m.slug]} className="mb-3 !shadow-none" sizes="(min-width: 1024px) 33vw, 100vw" /> : <IconTile icon={iconFor.model(m.slug)} />}
            <h3 className="mt-3 text-lg">{m.name}</h3>
            <p className="mt-2 text-sm text-ink-soft">{m.buys}</p>
            <p className="mt-3 text-sm"><span className="font-semibold text-navy">Pricing: </span>{m.price}</p>
            <Link href={quoteHref({ plan: m.slug })} className="btn-outline mt-4">Get a quote</Link>
          </Reveal>
        ))}
      </div>

      <h2 className="mt-10 text-2xl">Service price list</h2>
      <ul className="mt-4 space-y-3 md:hidden">
        {services.map((s) => (
          <li key={s.slug} className="card">
            <p className="font-semibold text-navy"><Link href={`/services/${s.page}${s.kind === 'workstream' ? '#' + s.slug : ''}`}>{s.name}</Link></p>
            <p className="mt-1 text-sm text-ink-soft">{s.pricingBasis}</p>
            <p className="mt-2 text-sm"><span className="font-semibold text-navy">Price: </span>{priceOf(s.slug)}</p>
            <Link className="mt-2 inline-block text-sm font-semibold underline" href={quoteHref({ service: s.slug })}>Get a quote</Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 hidden rounded-card bg-white shadow-card md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Service pricing basis and published prices</caption>
          <thead className="bg-navy text-white"><tr><th scope="col" className="p-3">Service</th><th scope="col" className="p-3">Pricing basis</th><th scope="col" className="p-3">Price</th><th scope="col" className="p-3"><span className="sr-only">Action</span></th></tr></thead>
          <tbody className="divide-y divide-warm-300">
            {services.map((s) => (
              <tr key={s.slug}>
                <th scope="row" className="p-3 font-medium"><Link href={`/services/${s.page}${s.kind === 'workstream' ? '#' + s.slug : ''}`}>{s.name}</Link></th>
                <td className="p-3 text-ink-soft">{s.pricingBasis}</td>
                <td className="p-3">{priceOf(s.slug)}</td>
                <td className="p-3"><Link className="underline" href={quoteHref({ service: s.slug })}>Quote</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FeatureGrid title="How pricing works" intro="Every quote states scope, approvals, pricing basis, currency, taxes and third-party fees." items={pricingHow} cols={4} />
      <FaqList title="Pricing questions" items={pricingFaqs} />
      <CtaBand title="Want a quote for your scope?" href={quoteHref()} label="Request a quote" />
    </div>
    </>
  );
}
