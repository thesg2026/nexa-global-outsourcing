import PageHero from '@/components/PageHero';
import { Calculator, Building2 } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { quoteHref } from '@/lib/site';
import { images } from '@/content/images';

const copy = {
  'accounting-firms': { title: 'For accounting firms', body: 'White-label production under your procedures and brand, with a documented handoff for your review. Use us for overflow, seasonal backlog or dedicated capacity.', cta: quoteHref({ type: 'partnership', client: 'accounting_firm' }), cta_label: 'Discuss white-label support' },
  businesses: { title: 'For businesses', body: 'Outsourced bookkeeping and finance operations with one accountable team and a market relationship lead. Add services to the same engagement as you grow.', cta: quoteHref({ type: 'quote', client: 'business' }), cta_label: 'Request an outsourcing quote' },
} as const;

export const generateStaticParams = () => Object.keys(copy).map((audience) => ({ audience }));

export default async function Audience({ params }: { params: Promise<{ audience: string }> }) {
  const c = copy[(await params).audience as keyof typeof copy];
  if (!c) notFound();
  const audience = (await params).audience;
  const img = audience === 'accounting-firms' ? images.whiteLabel : images.business;
  return (
    <>
      <PageHero title={c.title} intro={c.body} eyebrow="Who we help" icon={audience === 'accounting-firms' ? Calculator : Building2} image={img} crumbs={[['Who we help', '/who-we-help/accounting-firms']]}><Link href={c.cta} className="btn-gold">{c.cta_label}</Link><Link href="/pricing#models" className="btn border border-white text-white hover:bg-white hover:text-navy">Compare engagement models</Link></PageHero>
    <div className="container-x max-w-3xl py-14">
    </div>
    </>
  );
}
