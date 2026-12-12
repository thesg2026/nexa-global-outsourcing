import PageHero from '@/components/PageHero';
import { iconFor } from '@/components/icons';
import Link from 'next/link';
import { images } from '@/content/images';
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
    <>
      <PageHero title={i.name} intro={`Typical finance work: ${i.work}`} eyebrow="Industries" icon={iconFor.industry(i.slug)} image={images.industries[i.slug]} crumbs={[['Industries', '/industries']]} />
    <div className="container-x max-w-4xl py-14">
      <p className="mt-4 text-sm text-ink-soft">Example deliverables, related services and software for this sector are drafted for NEXA approval before launch.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/services" className="btn-outline">Related services</Link>
        {seed.markets.map((m) => <Link key={m.slug} href={quoteHref({ market: m.slug })} className="btn-gold">Quote for {m.name}</Link>)}
      </div>
    </div>
    </>
  );
}
