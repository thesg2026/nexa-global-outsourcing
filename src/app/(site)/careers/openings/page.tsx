import Link from 'next/link';
import type { Metadata } from 'next';
import { getVacancies, vacancyOpen } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Open roles' };

export default async function Openings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  let list = (await getVacancies()).filter((v) => vacancyOpen(v));
  const q = sp.q?.toLowerCase();
  if (q) list = list.filter((v) => `${v.title} ${v.department} ${v.location}`.toLowerCase().includes(q));
  for (const k of ['department', 'location', 'employment_type', 'work_mode'] as const) if (sp[k]) list = list.filter((v) => v[k] === sp[k]);

  return (
    <div className="container-x max-w-4xl py-9 md:py-10">
      <h1 className="text-4xl">Open roles</h1>
      <form className="mt-6 flex gap-2" role="search"><label htmlFor="q" className="sr-only">Search roles</label>
        <input id="q" name="q" defaultValue={sp.q} className="input" placeholder="Search by title, department or location" /><button className="btn-outline">Search</button></form>
      {list.length === 0 ? <p className="mt-8 text-ink-soft">No roles match right now.</p> : (
        <ul className="mt-8 space-y-3">
          {list.map((v) => (
            <li key={v.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div><Link href={`/careers/${v.slug}`} className="font-semibold text-navy">{v.title}</Link>
                <p className="text-sm text-ink-soft">{v.location} · {v.employment_type}{v.closes_at && ` · Closes ${new Date(v.closes_at).toLocaleString('en-GB', { timeZone: v.timezone, dateStyle: 'medium', timeStyle: 'short' })} (${v.timezone})`}</p></div>
              <Link href={`/careers/${v.slug}/apply`} className="btn-gold">Apply</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
