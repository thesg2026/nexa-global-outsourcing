import Link from 'next/link';
import type { Metadata } from 'next';
import { seed } from '@/lib/data';

export const metadata: Metadata = { title: 'Markets', description: 'NEXA relationship teams for Australia, the United Kingdom and the United States.' };

export default function Markets() {
  return (
    <div className="container-x py-14">
      <h1 className="text-4xl">Markets</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {seed.markets.map((m) => (
          <div key={m.slug} className="card"><h2 className="text-2xl"><Link href={`/markets/${m.path}`}>{m.name}</Link></h2><p className="mt-2 text-sm text-ink-soft">{m.example}</p></div>
        ))}
      </div>
    </div>
  );
}
