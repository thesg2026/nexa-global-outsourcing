import Link from 'next/link';
import { MapPin } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { IconTile } from '@/components/icons';
import type { Metadata } from 'next';
import { seed } from '@/lib/data';

export const metadata: Metadata = { title: 'Markets', description: 'NEXA relationship teams for Australia, the United Kingdom and the United States.' };

export default function Markets() {
  return (
    <div className="container-x py-14">
      <h1 className="text-4xl">Markets</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {seed.markets.map((m) => (
          <Reveal key={m.slug} className="card lift group"><div className="flex items-center gap-3"><IconTile icon={MapPin} /><h2 className="text-2xl"><Link href={`/markets/${m.path}`}>{m.name}</Link></h2></div><p className="mt-3 text-sm text-ink-soft">{m.example}</p></Reveal>
        ))}
      </div>
    </div>
  );
}
