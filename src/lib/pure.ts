// Pure helpers (no framework imports) so they can be unit tested.

export type DbRate = {
  id: string; service_slug: string | null; model_slug: string | null; label: string;
  price_type: 'fixed' | 'from' | 'range' | 'custom';
  amount_min: number | null; amount_max: number | null; currency: string; unit: string | null;
  limits: string | null; inclusions: string[]; addons: string[]; setup_fee: number | null;
  tax_note: string | null; assumptions: string | null;
};

/** One formatter for every price on the site, so service pages, packages and tables never disagree. */
export function formatPrice(r: DbRate): string {
  if (r.price_type === 'custom') return 'Custom quote';
  const f = (n: number) => `${r.currency} ${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  const unit = r.unit ? ` ${r.unit}` : '';
  if (r.price_type === 'from') return `From ${f(r.amount_min!)}${unit}`;
  if (r.price_type === 'range') return `${f(r.amount_min!)} to ${f(r.amount_max!)}${unit}`;
  return `${f(r.amount_min!)}${unit}`;
}

/** Same rule as the SQL function vacancy_is_open(), used for UI, JSON-LD and metadata. */
export function vacancyOpen(v: { status: string; opens_at: string | null; closes_at: string | null }, now = new Date()) {
  return v.status === 'published' && (!v.opens_at || new Date(v.opens_at) <= now) && (!v.closes_at || new Date(v.closes_at) > now);
}

/** Internal paths ("/x", never "//host" or "/\\host"), https:// URLs and mailto: only. */
export function isSafeHref(h: string, allowMailto = true): boolean {
  if (h.startsWith('//') || h.startsWith('/\\')) return false;
  return h.startsWith('/') || h.startsWith('https://') || (allowMailto && h.startsWith('mailto:'));
}
