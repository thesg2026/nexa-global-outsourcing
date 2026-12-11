import { cache } from 'react';
import * as seed from '@/content/seed';
import { publicClient, supabaseConfigured } from './supabase/server';
import type { DbRate } from './pure';

export { formatPrice, vacancyOpen } from './pure';
export type { DbRate } from './pure';

// Public data access. With Supabase configured, only rows visible to the anon role (published) are returned.
// Without it (local preview before the project is wired up), the reviewed seed is used.


export const getServices = cache(async (): Promise<seed.Service[]> => {
  if (!supabaseConfigured()) return seed.services;
  const { data, error } = await publicClient().from('services').select('*').order('sort');
  if (error || !data?.length) return seed.services;
  return data.map((r) => ({
    slug: r.slug, kind: r.kind, name: r.name, summary: r.summary, deliverables: r.deliverables,
    pricingBasis: r.pricing_basis, page: r.parent_slug ?? r.slug, related: r.related_slugs,
  }));
});

export const getRates = cache(async (): Promise<DbRate[]> => {
  if (!supabaseConfigured()) return [];
  const { data } = await publicClient().from('rates').select('*').order('label');
  return (data ?? []) as DbRate[];
});

export async function getRatesFor(slug: string) {
  return (await getRates()).filter((r) => r.service_slug === slug || r.model_slug === slug);
}


const VACANCY_COLS = 'id, slug, title, department, location, employment_type, work_mode, experience, purpose, responsibilities, qualifications, working_hours, compensation, screening_questions, status, opens_at, closes_at, timezone';

export const getVacancies = cache(async () => {
  if (!supabaseConfigured()) return [];
  const { data } = await publicClient().from('vacancies').select(VACANCY_COLS).in('status', ['published', 'closed']).order('closes_at', { nullsFirst: false });
  return data ?? [];
});


export { seed };

export type PublicContact = { email?: string; whatsapp?: string; phone_display?: string; address?: string; linkedin?: string; facebook?: string; instagram?: string; x?: string };

/** Public contact details from site_settings, falling back to environment values before they are entered in the admin. */
export const getContact = cache(async (): Promise<PublicContact> => {
  const env: PublicContact = { email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || undefined, whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || undefined };
  if (!supabaseConfigured()) return env;
  const { data } = await publicClient().from('site_settings').select('value').eq('key', 'public.contact').maybeSingle();
  return { ...env, ...Object.fromEntries(Object.entries((data?.value ?? {}) as Record<string, string>).filter(([, v]) => v)) };
});

export const NAV_GROUPS = ['Services', 'Who We Help', 'Industries', 'Markets', 'Pricing', 'About'] as const;
export type NavOverride = { groups?: Record<string, { label?: string; href?: string; hidden?: boolean }>; order?: string[]; cta?: string };

/** Menu overrides managed in the admin (labels, destinations, visibility, order, header button text). */
export const getNav = cache(async (): Promise<NavOverride> => {
  if (!supabaseConfigured()) return {};
  const { data } = await publicClient().from('site_settings').select('value').eq('key', 'public.nav').maybeSingle();
  return (data?.value ?? {}) as NavOverride;
});

export type MarketProfile = { lead_name?: string | null; lead_title?: string | null; hours?: string | null; tools: string[]; published: boolean };

/** Published market profile (relationship lead, hours, tools). Contact routing emails are never selected for the public site. */
export const getMarketProfile = cache(async (slug: string): Promise<MarketProfile> => {
  if (!supabaseConfigured()) return { tools: [], published: false };
  const { data } = await publicClient().from('markets').select('relationship_lead_name, relationship_lead_title, collaboration_hours, supported_tools, status').eq('slug', slug).maybeSingle();
  if (!data) return { tools: [], published: false };
  return { lead_name: data.relationship_lead_name, lead_title: data.relationship_lead_title, hours: data.collaboration_hours, tools: data.supported_tools ?? [], published: data.status === 'published' };
});
