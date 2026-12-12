import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getVacancies, vacancyOpen } from '@/lib/data';
import { SITE } from '@/lib/site';

export const revalidate = 60;

async function find(slug: string) { return (await getVacancies()).find((v) => v.slug === slug); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const v = await find((await params).slug);
  return v ? { title: v.title, description: v.purpose.slice(0, 155), robots: vacancyOpen(v) ? undefined : { index: false } } : {};
}

export default async function Vacancy({ params }: { params: Promise<{ slug: string }> }) {
  const v = await find((await params).slug);
  if (!v) notFound();
  const open = vacancyOpen(v);
  // JobPosting markup only while the role is live.
  const ld = open ? {
    '@context': 'https://schema.org', '@type': 'JobPosting', title: v.title, description: v.purpose,
    datePosted: v.opens_at ?? undefined, validThrough: v.closes_at ?? undefined, employmentType: v.employment_type,
    hiringOrganization: { '@type': 'Organization', name: 'NEXA', sameAs: SITE.url },
    jobLocation: { '@type': 'Place', address: v.location },
  } : null;
  return (
    <div className="container-x max-w-3xl py-9 md:py-10">
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />}
      <h1 className="text-4xl">{v.title}</h1>
      <p className="mt-2 text-sm text-ink-soft">{v.location} · {v.employment_type} · {v.work_mode}{v.working_hours && ` · ${v.working_hours}`}</p>
      {!open && <p role="status" className="card mt-6">This role is no longer accepting applications. <Link href="/careers/openings" className="underline">See open roles</Link>.</p>}
      <p className="mt-6">{v.purpose}</p>
      <h2 className="mt-8 text-2xl">Responsibilities</h2><ul className="mt-2 list-disc pl-5">{v.responsibilities.map((r: string) => <li key={r}>{r}</li>)}</ul>
      <h2 className="mt-8 text-2xl">Qualifications</h2><ul className="mt-2 list-disc pl-5">{v.qualifications.map((r: string) => <li key={r}>{r}</li>)}</ul>
      {v.compensation && <p className="mt-6 text-sm">Compensation: {v.compensation}</p>}
      {open && <Link href={`/careers/${v.slug}/apply`} className="btn-gold mt-8">Apply for this role</Link>}
    </div>
  );
}
