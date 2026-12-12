import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getResources } from '@/lib/resources';
import Blocks from '@/components/Blocks';

export const revalidate = 300;

async function find(kind: string, slug: string) { return (await getResources()).find((r) => r.kind === kind && r.slug === slug); }

export async function generateMetadata({ params }: { params: Promise<{ kind: string; slug: string }> }): Promise<Metadata> {
  const { kind, slug } = await params;
  const r = await find(kind, slug);
  return r ? { title: r.title, description: r.summary ?? undefined, alternates: { canonical: `/resources/${kind}/${slug}` } } : {};
}

export default async function ResourcePage({ params }: { params: Promise<{ kind: string; slug: string }> }) {
  const { kind, slug } = await params;
  const r = await find(kind, slug);
  if (!r) notFound();
  return (
    <article className="container-x max-w-3xl py-9 md:py-10">
      <Link href="/resources" className="text-sm underline">All resources</Link>
      <h1 className="mt-3 mb-6 text-4xl">{r.title}</h1>
      <Blocks blocks={r.blocks} />
    </article>
  );
}
