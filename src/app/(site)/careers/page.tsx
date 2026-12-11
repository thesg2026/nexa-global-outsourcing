import Link from 'next/link';
import type { Metadata } from 'next';
import { getVacancies, vacancyOpen } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Careers', description: 'Life and open roles at NEXA.' };

export default async function Careers() {
  const open = (await getVacancies()).filter((v) => vacancyOpen(v)).slice(0, 3);
  return (
    <div className="container-x max-w-4xl py-14">
      <h1 className="text-4xl">Careers at NEXA</h1>
      <p className="mt-4 text-ink-soft">Life at NEXA, learning and progression, working arrangements and hiring steps will be described here from facts NEXA approves.</p>
      <h2 className="mt-10 text-2xl">Featured roles</h2>
      {open.length === 0 ? (
        <p className="mt-3 text-ink-soft">There are no open roles right now. Check back soon.</p>
      ) : (
        <ul className="mt-4 space-y-3">{open.map((v) => <li key={v.id} className="card"><Link href={`/careers/${v.slug}`} className="font-semibold">{v.title}</Link><p className="text-sm text-ink-soft">{v.location} · {v.employment_type}</p></li>)}</ul>
      )}
      <Link href="/careers/openings" className="btn-gold mt-6">See all openings</Link>
    </div>
  );
}
