import { ProblemSolver, Steps, FeatureGrid, FaqList, CtaBand, SoftwareSection } from '@/components/sections';
import { problems, deliverySteps, controls } from '@/content/details';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { Briefcase } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { iconFor, IconTile } from '@/components/icons';
import type { Metadata } from 'next';
import { getServices, seed } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Outsourcing services', description: 'Core outsourced accounting services and specialist finance workstreams from NEXA.' };

export default async function Services() {
  const all = await getServices();
  const pages = new Map<string, typeof all>();
  all.filter((s) => s.kind === 'workstream').forEach((s) => pages.set(s.page, [...(pages.get(s.page) ?? []), s]));
  return (
    <>
      <PageHero title="Outsourcing services" intro={seed.AUDIT_EXCLUSION} eyebrow="Services" icon={Briefcase}><Link href="/pricing" className="btn border border-white text-white hover:bg-white hover:text-navy">See pricing</Link></PageHero>
    <div className="container-x py-9 md:py-10">
      <h2 className="text-2xl">Core services</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {all.filter((s) => s.kind === 'core').map((s) => (
          <Reveal as="li" key={s.slug} className="card lift group"><IconTile icon={iconFor.service(s.slug)} /><h3 className="mt-3 text-lg"><Link href={`/services/${s.slug}`}>{s.name}</Link></h3><p className="mt-2 text-sm text-ink-soft">{s.summary}</p></Reveal>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl">Specialist workstreams</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...pages].map(([slug, list]) => (
          <Reveal as="li" key={slug} className="card lift group"><IconTile icon={iconFor.service(slug)} /><h3 className="mt-3 text-lg"><Link href={`/services/${slug}`}>{seed.workstreamPages[slug] ?? slug}</Link></h3>
            <p className="mt-2 text-sm text-ink-soft">{list.map((s) => s.name).join(' · ')}</p></Reveal>
        ))}
      </ul>
      <ProblemSolver title="Find the right service for the problem" items={problems} />
      <Steps title="How every engagement runs" items={deliverySteps} />
      <FeatureGrid title="Quality and approvals" items={controls} cols={4} />
      <SoftwareSection />
      <FaqList items={seed.coreFaqs} />
      <CtaBand title="Not sure which services you need?" text="Describe your situation and we will recommend a scope." href="/request-a-quote" label="Request a quote" />
    </div>
    </>
  );
}
