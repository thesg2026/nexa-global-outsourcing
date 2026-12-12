import Link from 'next/link';
import { images } from '@/content/images';
import Picture from '@/components/Picture';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { seed } from '@/lib/data';
import { quoteHref } from '@/lib/site';

export const generateStaticParams = () => seed.industries.map((i) => ({ slug: i.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const i = seed.industries.find((x) => x.slug === (await params).slug);
  return i ? { title: i.name, description: i.work } : {};
}

export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const i = seed.industries.find((x) => x.slug === (await params).slug);
  if (!i) notFound();
  return (
    <div className="container-x max-w-4xl py-14">
      {images.industries[i.slug] && <div className="mb-8"><Picture img={images.industries[i.slug]} priority sizes="(min-width: 1024px) 1024px, 100vw" /></div>}
      <h1 className="text-4xl">{i.name}</h1>
      <p className="mt-4 text-lg text-ink-soft">Typical finance work: {i.work}</p>
      <p className="mt-4 text-sm text-ink-soft">Example deliverables, related services and software for this sector are drafted for NEXA approval before launch.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/services" className="btn-outline">Related services</Link>
        {seed.markets.map((m) => <Link key={m.slug} href={quoteHref({ market: m.slug })} className="btn-gold">Quote for {m.name}</Link>)}
      </div>
    </div>
  );
}
