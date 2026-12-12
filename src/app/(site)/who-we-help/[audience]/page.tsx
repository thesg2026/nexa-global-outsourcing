import Link from 'next/link';
import { notFound } from 'next/navigation';
import { quoteHref } from '@/lib/site';
import { images } from '@/content/images';
import Picture from '@/components/Picture';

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
    <div className="container-x max-w-3xl py-14">
      {img && <div className="mb-8"><Picture img={img} priority sizes="(min-width: 768px) 768px, 100vw" /></div>}
      <h1 className="text-4xl">{c.title}</h1>
      <p className="mt-4 text-lg text-ink-soft">{c.body}</p>
      <div className="mt-8 flex gap-3"><Link href={c.cta} className="btn-gold">{c.cta_label}</Link><Link href="/pricing#models" className="btn-outline">Compare engagement models</Link></div>
    </div>
  );
}
