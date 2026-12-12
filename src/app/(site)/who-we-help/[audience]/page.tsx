import { Steps, FeatureGrid, FaqList, CtaBand, ServiceCards, TwoLists, SoftwareSection } from '@/components/sections';
import { deliverySteps, clientProvides, nexaProvides, audienceBenefits } from '@/content/details';
import PageHero from '@/components/PageHero';
import { Calculator, Building2 } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { quoteHref } from '@/lib/site';
import { getServices, seed } from '@/lib/data';
import { images } from '@/content/images';

const copy = {
  'accounting-firms': { title: 'For accounting firms', body: 'White-label production under your procedures and brand, with a documented handoff for your review. Use us for overflow, seasonal backlog or dedicated capacity.', cta: quoteHref({ type: 'partnership', client: 'accounting_firm' }), cta_label: 'Discuss white-label support' },
  businesses: { title: 'For businesses', body: 'Outsourced bookkeeping and finance operations with one accountable team and a market relationship lead. Add services to the same engagement as you grow.', cta: quoteHref({ type: 'quote', client: 'business' }), cta_label: 'Request an outsourcing quote' },
} as const;

export const generateStaticParams = () => Object.keys(copy).map((audience) => ({ audience }));

export default async function Audience({ params }: { params: Promise<{ audience: string }> }) {
  const c = copy[(await params).audience as keyof typeof copy];
  if (!c) notFound();
  const audience = (await params).audience as keyof typeof audienceBenefits;
  const all = await getServices();
  const img = audience === 'accounting-firms' ? images.whiteLabel : images.business;
  return (
    <>
      <PageHero title={c.title} intro={c.body} eyebrow="Who we help" icon={audience === 'accounting-firms' ? Calculator : Building2} image={img} crumbs={[['Who we help', '/who-we-help/accounting-firms']]}><Link href={c.cta} className="btn-gold">{c.cta_label}</Link><Link href="/pricing#models" className="btn border border-white text-white hover:bg-white hover:text-navy">Compare engagement models</Link></PageHero>
    <div className="container-x py-9 md:py-10">
      <FeatureGrid title={audience === 'accounting-firms' ? 'Why firms work with NEXA' : 'Why businesses work with NEXA'} items={[...audienceBenefits[audience].benefits]} cols={4} />
      <Steps title="How an engagement runs" items={deliverySteps} />
      <ServiceCards title="Services we are most often asked for" slugs={['monthly-bookkeeping', 'accounts-payable', 'accounts-receivable', 'month-end-year-end']} all={all} />
      <TwoLists left={{ title: 'What you provide', items: clientProvides }} right={{ title: 'What NEXA provides', items: nexaProvides }} />
      <SoftwareSection grouped={false} />
      <FaqList items={[...audienceBenefits[audience].faqs, ...seed.coreFaqs.slice(0, 2)]} />
      <CtaBand title={c.title === 'For accounting firms' ? 'Talk to us about white-label support' : 'Get a scoped outsourcing quote'} href={c.cta} label={c.cta_label} secondary={{ href: '/pricing#models', label: 'Compare engagement models' }} />
    </div>
    </>
  );
}
