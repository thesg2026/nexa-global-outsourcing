import { Steps, TwoLists, FeatureGrid, FaqList, CtaBand } from '@/components/sections';
import { faqGroups, deliverySteps, clientProvides, nexaProvides, controls } from '@/content/details';
import PageHero from '@/components/PageHero';
import { iconFor } from '@/components/icons';
import Link from 'next/link';
import { images } from '@/content/images';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getServices, getRatesFor, formatPrice, seed } from '@/lib/data';
import { quoteHref } from '@/lib/site';

export const revalidate = 300;

async function load(slug: string) {
  const all = await getServices();
  const items = all.filter((s) => s.page === slug);
  return { all, items, title: seed.workstreamPages[slug] ?? items[0]?.name };
}

export async function generateStaticParams() {
  const all = await getServices();
  return [...new Set(all.map((s) => s.page))].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { items, title } = await load(slug);
  if (!items.length) return {};
  return { title, description: items[0].summary, alternates: { canonical: `/services/${slug}` } };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { all, items, title } = await load(slug);
  if (!items.length) notFound();
  const related = [...new Set(items.flatMap((i) => i.related))].map((r) => all.find((s) => s.slug === r)).filter(Boolean);

  return (
    <>
      <PageHero title={title} eyebrow="Services" icon={iconFor.service(slug)} image={images.services[slug]} crumbs={[['Services', '/services']]}><Link href={quoteHref({ service: slug })} className="btn-gold">Request a quote</Link></PageHero>
    <div className="container-x py-9 md:py-10">
      <div className="space-y-6">
        {await Promise.all(items.map(async (s) => {
          const rates = await getRatesFor(s.slug);
          return (
            <section key={s.slug} id={s.slug} className="card">
              {items.length > 1 && <h2 className="text-2xl">{s.name}</h2>}
              <p className="mt-2 text-ink-soft">{s.summary}</p>
              <h3 className="mt-5 text-lg">Deliverables</h3>
              <ul className="mt-2 list-disc pl-5 text-sm">{s.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
              <dl className="mt-5 grid gap-4 text-sm md:grid-cols-3">
                <div><dt className="font-semibold text-navy">You provide</dt><dd className="text-ink-soft">Platform access, records and supporting documents.</dd></div>
                <div><dt className="font-semibold text-navy">Approval</dt><dd className="text-ink-soft">You retain final approval for payments and statutory sign-off.</dd></div>
                <div><dt className="font-semibold text-navy">Pricing basis</dt>
                  <dd className="text-ink-soft">{s.pricingBasis}.{rates.length ? ' ' + rates.map(formatPrice).join('; ') : ' Custom quote until rates are published.'}</dd></div>
              </dl>
              <Link href={quoteHref({ service: s.slug })} className="btn-gold mt-5">Request a quote for this service</Link>
            </section>
          );
        }))}
      </div>
      <p className="mt-8 text-sm text-ink-soft">{seed.AUDIT_EXCLUSION}</p>
      {related.length > 0 && (
        <section className="mt-12"><h2 className="text-2xl">Related work</h2>
          <ul className="mt-3 flex flex-wrap gap-3">{related.map((r) => <li key={r!.slug}><Link className="btn-outline" href={`/services/${r!.page}`}>{r!.name}</Link></li>)}</ul></section>
      )}
      <Steps title="How delivery works" items={deliverySteps} />
      <TwoLists left={{ title: 'What you provide', items: clientProvides }} right={{ title: 'What NEXA provides', items: nexaProvides }} />
      <FeatureGrid title="Quality and approvals" items={controls} cols={4} />
      <FaqList items={[...faqGroups[2].items.slice(0, 2), ...faqGroups[3].items.slice(0, 2), ...seed.coreFaqs]} />
      <CtaBand title="Ready to scope this service?" text="Tell us your software, volumes and market. We will confirm scope and pricing basis in your quote." href={quoteHref({ service: slug })} label="Request a quote" secondary={{ href: '/pricing', label: 'See pricing' }} />
    </div>
    </>
  );
}
