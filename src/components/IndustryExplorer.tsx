'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { iconFor } from '@/components/icons';

export type IndustryCard = { slug: string; name: string; work: string; group: string; img: { src: string; width: number; height: number } | null };

/** Filterable photo grid of industries. Wraps on every screen size, so there is no sideways scrolling. */
export default function IndustryExplorer({ items, groups }: { items: IndustryCard[]; groups: Record<string, string> }) {
  const [group, setGroup] = useState('all');
  const shown = group === 'all' ? items.slice(0, 8) : items.filter((i) => i.group === group);
  const tabs: [string, string][] = [['all', 'Featured'], ...Object.entries(groups)];
  return (
    <div>
      <div role="tablist" aria-label="Filter industries by group" className="flex flex-wrap gap-2">
        {tabs.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={group === k} onClick={() => setGroup(k)}
            className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${group === k ? 'border-navy bg-navy text-white' : 'border-warm-300 bg-white text-navy hover:bg-gold-100'}`}>{l}</button>
        ))}
      </div>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((i) => {
          const Icon = iconFor.industry(i.slug);
          return (
            <li key={i.slug}>
              <Link href={`/industries/${i.slug}`} className="lift group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card">
                <span className="relative block aspect-[16/10] overflow-hidden bg-navy">
                  {i.img && <Image src={i.img.src} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />
                  <span aria-hidden className="absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-navy"><Icon size={20} /></span>
                </span>
                <span className="flex flex-1 flex-col p-4">
                  <span className="font-serif text-lg leading-snug text-navy">{i.name}</span>
                  <span className="mt-1 line-clamp-3 flex-1 text-sm text-ink-soft">{i.work}</span>
                  <span className="arrow-link mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-navy underline">Explore <ArrowRight size={14} aria-hidden /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-6"><Link href="/industries" className="arrow-link inline-flex items-center gap-2 font-semibold text-navy underline">See all {items.length} industries <ArrowRight size={16} aria-hidden /></Link></p>
    </div>
  );
}
