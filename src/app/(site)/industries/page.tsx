import { FeatureGrid, Steps, CtaBand } from '@/components/sections';
import { controls, deliverySteps } from '@/content/details';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { Factory } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { iconFor, IconTile } from '@/components/icons';
import type { Metadata } from 'next';
import { seed } from '@/lib/data';

export const metadata: Metadata = { title: 'Industries', description: 'Finance workflows NEXA supports across sectors.' };

export default function Industries() {
  return (
    <>
      <PageHero title="Industries" intro="Each sector page starts from the finance work involved. A sector is presented as a capability once NEXA confirms delivery scope." eyebrow="Industries" icon={Factory}></PageHero>
    <div className="container-x py-9 md:py-10">
      {Object.entries(seed.industryGroups).map(([g, title]) => (
        <section key={g} className="mt-10 first:mt-0">
          <h2 className="text-2xl">{title}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {seed.industries.filter((i) => i.group === g).map((i) => (
              <Reveal as="li" key={i.slug} className="card lift group"><IconTile icon={iconFor.industry(i.slug)} /><h3 className="mt-3 text-lg"><Link href={`/industries/${i.slug}`}>{i.name}</Link></h3><p className="mt-2 text-sm text-ink-soft">{i.work}</p></Reveal>
            ))}
          </ul>
        </section>
      ))}
      <FeatureGrid title="The same approach in every sector" intro="Whatever the industry, the engagement runs the same way: scope, access, production with review, then a documented handoff." items={controls} cols={4} />
      <Steps title="How an engagement runs" items={deliverySteps} />
      <CtaBand title="Do not see your sector?" text="Tell us what you do. Most finance work is common across industries, and we will confirm scope in your quote." href="/request-a-quote" label="Request a quote" />
    </div>
    </>
  );
}
