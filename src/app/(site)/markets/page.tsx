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
    <div className="container-x py-14">
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {seed.markets.map((m) => (
          <Reveal key={m.slug} className="card lift group"><div className="flex items-center gap-3"><IconTile icon={MapPin} /><h2 className="text-2xl"><Link href={`/markets/${m.path}`}>{m.name}</Link></h2></div><p className="mt-3 text-sm text-ink-soft">{m.example}</p></Reveal>
        ))}
      </div>
    </div>
    </>
  );
}
