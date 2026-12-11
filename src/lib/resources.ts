import { cache } from 'react';
import { publicClient, supabaseConfigured } from './supabase/server';
import { blocksSchema, type Block } from './blocks';

export type Resource = { id: string; kind: string; slug: string; title: string; summary: string | null; blocks: Block[] };

// Anonymous reads only see published rows; client-evidence kinds also need confirmed permission (enforced by RLS).
export const getResources = cache(async (): Promise<Resource[]> => {
  if (!supabaseConfigured()) return [];
  const { data } = await publicClient().from('resources').select('id, kind, slug, title, summary, body').in('kind', ['article', 'checklist', 'sample', 'case_study']).order('sort');
  return (data ?? []).flatMap((r) => {
    const p = blocksSchema.safeParse(r.body);
    return p.success ? [{ id: r.id, kind: r.kind, slug: r.slug, title: r.title, summary: r.summary, blocks: p.data }] : [];
  });
});

export const getFaqs = cache(async (scope?: string) => {
  if (!supabaseConfigured()) return [];
  let q = publicClient().from('faqs').select('id, scope, question, answer').order('sort');
  if (scope) q = q.in('scope', ['global', scope]);
  return (await q).data ?? [];
});
