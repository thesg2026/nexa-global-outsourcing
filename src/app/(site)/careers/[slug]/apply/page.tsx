import { notFound, redirect } from 'next/navigation';
import { getVacancies, vacancyOpen } from '@/lib/data';
import ApplyForm from '@/components/ApplyForm';

export const dynamic = 'force-dynamic'; // closing time must be evaluated per request

export default async function Apply({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = (await getVacancies()).find((x) => x.slug === slug);
  if (!v) notFound();
  if (!vacancyOpen(v)) redirect(`/careers/${slug}`);
  return (
    <div className="container-x max-w-2xl py-9 md:py-10">
      <h1 className="text-3xl">Apply: {v.title}</h1>
      <p className="mt-2 text-sm text-ink-soft">{v.location} · {v.employment_type}</p>
      <ApplyForm vacancy={slug} questions={v.screening_questions as { id: string; label: string }[]} />
    </div>
  );
}
