import type { MetadataRoute } from 'next';
import { getServices, getVacancies, vacancyOpen, seed } from '@/lib/data';
import { SITE } from '@/lib/site';
import { getResources } from '@/lib/resources';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();
  const resources = await getResources();
  const vacancies = (await getVacancies()).filter((v) => vacancyOpen(v));
  const paths = [
    '', '/services', '/pricing', '/industries', '/markets', '/about', '/why-nexa', '/contact', '/careers', '/careers/openings',
    '/request-a-quote', '/who-we-help/accounting-firms', '/who-we-help/businesses', '/privacy', '/terms',
    ...[...new Set(services.map((s) => s.page))].map((p) => `/services/${p}`),
    ...seed.industries.map((i) => `/industries/${i.slug}`),
    ...seed.markets.map((m) => `/markets/${m.path}`),
    '/resources', '/resources/faqs',
    ...resources.map((r) => `/resources/${r.kind}/${r.slug}`),
    ...vacancies.map((v) => `/careers/${v.slug}`),
  ];
  return paths.map((p) => ({ url: `${SITE.url}${p}` }));
}
