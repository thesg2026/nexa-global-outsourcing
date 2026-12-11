import { cache } from 'react';
import * as seed from '@/content/seed';
import { publicClient, supabaseConfigured } from './supabase/server';

// Public data access. With Supabase configured, only rows visible to the anon role (published) are returned.
// Without it (local preview before the project is wired up), the reviewed seed is used.

export type DbRate = {
  id: string; service_slug: string | null; model_slug: string | null; label: string;
  price_type: 'fixed' | 'from' | 'range' | 'custom';
  amount_min: number | null; amount_max: number | null; currency: string; unit: string | null;
  limits: string | null; inclusions: string[]; addons: string[]; setup_fee: number | null;
  tax_note: string | null; assumptions: string | null;
};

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

/** One formatter for every price on the site, so service pages, packages and tables never disagree. */
export function formatPrice(r: DbRate): string {
  if (r.price_type === 'custom') return 'Custom quote';
  const f = (n: number) => `${r.currency} ${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  const unit = r.unit ? ` ${r.unit}` : '';
  if (r.price_type === 'from') return `From ${f(r.amount_min!)}${unit}`;
  if (r.price_type === 'range') return `${f(r.amount_min!)} to ${f(r.amount_max!)}${unit}`;
  return `${f(r.amount_min!)}${unit}`;
}

const VACANCY_COLS = 'id, slug, title, department, location, employment_type, work_mode, experience, purpose, responsibilities, qualifications, working_hours, compensation, screening_questions, status, opens_at, closes_at, timezone';

export const getVacancies = cache(async () => {
  if (!supabaseConfigured()) return [];
  const { data } = await publicClient().from('vacancies').select(VACANCY_COLS).in('status', ['published', 'closed']).order('closes_at', { nullsFirst: false });
  return data ?? [];
});

/** Same rule as the SQL function vacancy_is_open(), used for UI, JSON-LD and metadata. */
export function vacancyOpen(v: { status: string; opens_at: string | null; closes_at: string | null }, now = new Date()) {
  return v.status === 'published' && (!v.opens_at || new Date(v.opens_at) <= now) && (!v.closes_at || new Date(v.closes_at) > now);
}

export { seed };

export type PublicContact = { email?: string; whatsapp?: string; phone_display?: string; address?: string; linkedin?: string; facebook?: string; instagram?: string; x?: string };

/** Public contact details from site_settings, falling back to environment values before they are entered in the admin. */
export const getContact = cache(async (): Promise<PublicContact> => {
  const env: PublicContact = { email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || undefined, whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || undefined };
  if (!supabaseConfigured()) return env;
  const { data } = await publicClient().from('site_settings').select('value').eq('key', 'public.contact').maybeSingle();
  return { ...env, ...Object.fromEntries(Object.entries((data?.value ?? {}) as Record<string, string>).filter(([, v]) => v)) };
});
