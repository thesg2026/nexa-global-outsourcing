// Seeds reviewed catalogue content into Supabase as DRAFT. Nothing is public until a publisher approves it.
// Usage: NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
import { createClient } from '@supabase/supabase-js';
import { services, workstreamPages, engagementModels, industries, industryGroups, markets } from '../src/content/seed';

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

async function up(table: string, rows: object[], onConflict: string) {
  const { error } = await db.from(table).upsert(rows, { onConflict });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`${table}: ${rows.length}`);
}

async function main() {
  await up('service_groups', [{ slug: 'core', name: 'Core services', sort: 0 }, { slug: 'workstreams', name: 'Specialist workstreams', sort: 1 }], 'slug');
  await up('services', services.map((s, n) => ({
    slug: s.slug, kind: s.kind, group_slug: s.kind === 'core' ? 'core' : 'workstreams', name: s.name, summary: s.summary,
    scope: s.summary, deliverables: s.deliverables, pricing_basis: s.pricingBasis, related_slugs: s.related,
    own_page: s.page === s.slug, parent_slug: s.page === s.slug ? null : s.page, status: 'draft', sort: n,
  })), 'slug');
  await up('engagement_models', engagementModels.map((m, n) => ({ slug: m.slug, name: m.name, buys: m.buys, price_presentation: m.price, sort: n, status: 'draft' })), 'slug');
  await up('industry_groups', Object.entries(industryGroups).map(([slug, name], n) => ({ slug, name, sort: n })), 'slug');
  await up('industries', industries.map((i, n) => ({ slug: i.slug, group_slug: i.group, name: i.name, summary: i.work, finance_work: i.work, confirmed_scope: false, status: 'draft', sort: n })), 'slug');
  await up('markets', markets.map((m, n) => ({ slug: m.slug, name: m.name, sort: n, timezone: m.timezone, terminology: { note: m.terminology }, status: 'draft' })), 'slug');
  void workstreamPages;
}
main().catch((e) => { console.error(e); process.exit(1); });
