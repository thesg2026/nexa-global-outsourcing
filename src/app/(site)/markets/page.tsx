import { Steps, FeatureGrid, CtaBand } from '@/components/sections';
import { deliverySteps, controls } from '@/content/details';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { Globe, MapPin } from 'lucide-react';
import { images } from '@/content/images';
import Reveal from '@/components/Reveal';
import { IconTile } from '@/components/icons';
import type { Metadata } from 'next';
import { seed } from '@/lib/data';

export const metadata: Metadata = { title: 'Markets', description: 'NEXA relationship teams for Australia, the United Kingdom and the United States.' };

export default function Markets() {
  return (
    <>
      <PageHero title="Markets" intro="Outsourced accounting support for businesses and accounting firms in Australia, the United Kingdom and the United States." eyebrow="Markets" icon={Globe} image={images.markets.np}></PageHero>
    <div className="container-x py-9 md:py-10">
      <div className="grid gap-4 md:grid-cols-3">
        {seed.markets.map((m) => (
          <Reveal key={m.slug} className="card lift group"><div className="flex items-center gap-3"><IconTile icon={MapPin} /><h2 className="text-2xl"><Link href={`/markets/${m.path}`}>{m.name}</Link></h2></div><p className="mt-3 text-sm text-ink-soft">{m.example}</p></Reveal>
        ))}
      </div>
      <Steps title="How we work in every market" items={deliverySteps} />
      <FeatureGrid title="Quality and approvals" items={controls} cols={4} />
      <CtaBand title="Tell us which market you are in" href="/request-a-quote" label="Request a quote" />
    </div>
    </>
  );
}
