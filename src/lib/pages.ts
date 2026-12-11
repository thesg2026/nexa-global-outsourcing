import { defaultPages } from '@/content/pages';
import { blocksSchema, type Block } from './blocks';
import { publicClient, supabaseConfigured } from './supabase/server';

export type LoadedPage = { title: string; description: string; blocks: Block[] };

/** Published revision from the database, else the reviewed default. A previous public version stays live until a new one is published. */
export async function loadPage(slug: string): Promise<LoadedPage | null> {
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
