import { Steps, FeatureGrid, FaqList, ServiceCards, PhotoGrid, SoftwareSection } from '@/components/sections';
import { marketSteps, marketServices, controls } from '@/content/details';
import PageHero from '@/components/PageHero';
import { MapPin } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { seed, getMarketProfile, getServices } from '@/lib/data';
import { quoteHref } from '@/lib/site';
import { images, marketGallery } from '@/content/images';

export const revalidate = 300;
export const generateStaticParams = () => seed.markets.map((m) => ({ market: m.path }));
const find = (p: string) => seed.markets.find((m) => m.path === p);

export async function generateMetadata({ params }: { params: Promise<{ market: string }> }): Promise<Metadata> {
  const m = find((await params).market);
  return m ? { title: `Outsourced accounting for ${m.name}`, description: m.example } : {};
}

export default async function MarketPage({ params }: { params: Promise<{ market: string }> }) {
  const m = find((await params).market);
  if (!m) notFound();
  const prof = await getMarketProfile(m.slug);
  const all = await getServices();
  return (
    <>
      <PageHero title={`NEXA for ${m.name}`} intro={m.example} eyebrow="Market" icon={MapPin} image={images.markets[m.slug as 'au' | 'uk' | 'us']} crumbs={[['Markets', '/markets']]}><Link href={quoteHref({ market: m.slug })} className="btn-gold">Get a quote for {m.name}</Link></PageHero>
    <div className="container-x max-w-4xl py-9 md:py-10">
      <section className="card mt-8">
        <h2 className="text-2xl">Your relationship team</h2>
        <p className="mt-2 text-ink-soft">A market relationship lead owns onboarding, scope changes, check-ins and escalations, and coordinates the delivery specialists.</p>
        {prof.published && prof.lead_name ? <p className="mt-3 font-medium text-navy">{prof.lead_name}{prof.lead_title && `, ${prof.lead_title}`}</p> : <p className="mt-3 text-sm text-ink-soft">Team names appear here once NEXA approves them.</p>}
      </section>
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="card"><h3 className="text-lg">Terminology</h3><p className="mt-2 text-sm text-ink-soft">{m.terminology}</p></div>
        <div className="card"><h3 className="text-lg">Collaboration hours</h3><p className="mt-2 text-sm text-ink-soft">{(prof.published && prof.hours) || m.hours || 'To be confirmed by NEXA'} (shown in {m.timezone} time)</p></div>
        <div className="card"><h3 className="text-lg">Your responsibilities</h3><p className="mt-2 text-sm text-ink-soft">You or your local adviser review tax and regulatory schedules and keep final approval for payments and statutory sign-off.</p></div>
        {prof.published && prof.tools.length > 0 && <div className="card"><h3 className="text-lg">Supported software</h3><p className="mt-2 text-sm text-ink-soft">{prof.tools.join(', ')}</p></div>}
        <div className="card"><h3 className="text-lg">Escalation</h3><p className="mt-2 text-sm text-ink-soft">Urgent queries and overdue items go to your relationship lead, who tracks them with the delivery team.</p></div>
      </section>
      <Link href={quoteHref({ market: m.slug })} className="btn-gold mt-8">Request a quote for {m.name}</Link>
      <PhotoGrid title={`Working with clients across ${m.name}`} photos={marketGallery[m.slug as 'au' | 'uk' | 'us'] ?? []} />
      <Steps title={`Getting started in ${m.name}`} items={marketSteps(m.name)} />
      <ServiceCards title={`Services commonly requested in ${m.name}`} slugs={marketServices} all={all} />
      <FeatureGrid title="Quality and approvals" items={controls} cols={4} />
      <SoftwareSection grouped={false} title="Software we work in" />
      <FaqList items={seed.coreFaqs} />
    </div>
    </>
  );
}
