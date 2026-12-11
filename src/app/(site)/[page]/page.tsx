import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { defaultPages } from '@/content/pages';
import { blocksSchema, type Block } from '@/lib/blocks';
import { publicClient, supabaseConfigured } from '@/lib/supabase/server';
import Blocks from '@/components/Blocks';

export const revalidate = 300;
export const generateStaticParams = () => Object.keys(defaultPages).map((page) => ({ page }));

// Published revision from the database, else the reviewed default. Prior public versions stay live until publish.
async function load(slug: string): Promise<{ title: string; description: string; blocks: Block[] } | null> {
  const fallback = defaultPages[slug];
  if (!supabaseConfigured()) return fallback ?? null;
  const db = publicClient();
  const { data: page } = await db.from('content_pages').select('title, meta_description, published_revision').eq('slug', slug).maybeSingle();
  if (page?.published_revision) {
    const { data: rev } = await db.from('content_revisions').select('blocks').eq('id', page.published_revision).maybeSingle();
    const parsed = blocksSchema.safeParse(rev?.blocks);
    if (parsed.success) return { title: page.title, description: page.meta_description ?? fallback?.description ?? '', blocks: parsed.data };
  }
  return fallback ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const p = await load((await params).page);
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/${(await params).page}` } } : {};
}

export default async function StaticPage({ params }: { params: Promise<{ page: string }> }) {
  const p = await load((await params).page);
  if (!p) notFound();
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="mb-6 text-4xl">{p.title}</h1>
      <Blocks blocks={p.blocks} />
    </div>
  );
}
