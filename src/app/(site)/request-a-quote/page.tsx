import type { Metadata } from 'next';
import { getServices, seed } from '@/lib/data';
import QuoteForm from '@/components/QuoteForm';

export const metadata: Metadata = { title: 'Request a Quote', description: 'Tell us about your finance workload and we will route your enquiry to the right market team.' };

export default async function QuotePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const services = (await getServices()).map((s) => ({ slug: s.slug, name: s.name }));
  return (
    <div className="container-x max-w-3xl py-9 md:py-10">
      <h1 className="text-4xl">{sp.type === 'partnership' ? 'Discuss white-label support' : 'Request a quote'}</h1>
      <p className="mt-3 text-ink-soft">Please do not include financial records or sensitive data in this form.</p>
      <QuoteForm services={services} models={seed.engagementModels.map((m) => ({ slug: m.slug, name: m.name }))}
        initial={{ type: sp.type === 'partnership' ? 'partnership' : 'quote', client: sp.client, service: sp.service, market: sp.market, plan: sp.plan }} />
    </div>
  );
}
