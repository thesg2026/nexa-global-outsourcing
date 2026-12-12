import type { Metadata } from 'next';
import { HelpCircle } from 'lucide-react';
import { getFaqs } from '@/lib/resources';
import PageHero from '@/components/PageHero';
import { FaqList, CtaBand, SoftwareSection } from '@/components/sections';
import { faqGroups } from '@/content/details';
import { quoteHref } from '@/lib/site';

export const revalidate = 300;
export const metadata: Metadata = { title: 'FAQs', description: 'Answers to common questions about working with NEXA.' };

export default async function Faqs() {
  const fromDb = await getFaqs();
  // Published FAQs from the admin win; otherwise show the built-in grouped answers.
  const groups = fromDb.length ? [{ title: 'Frequently asked questions', items: fromDb.map((f) => ({ q: f.question, a: f.answer })) }] : faqGroups;
  const all = groups.flatMap((g) => g.items);
  // FAQ structured data only when the same questions are visible on the page.
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: all.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <>
      <PageHero title="Frequently asked questions" intro="Straight answers on scope, software, pricing and how we work with you." eyebrow="FAQs" icon={HelpCircle} crumbs={[['Resources', '/resources']]} />
      <div className="container-x py-9 md:py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
        <nav aria-label="FAQ topics" className="flex flex-wrap gap-2">
          {groups.length > 1 && groups.map((g) => <a key={g.title} href={`#${g.title.replace(/\W+/g, '-').toLowerCase()}`} className="min-h-11 rounded-full border border-warm-300 bg-white px-4 py-2.5 text-sm font-medium text-navy hover:bg-gold-100">{g.title}</a>)}
        </nav>
        {groups.map((g) => (<div key={g.title} id={g.title.replace(/\W+/g, '-').toLowerCase()} className="scroll-mt-28"><FaqList title={g.title} items={g.items} /></div>))}
        <SoftwareSection />
        <CtaBand title="Still have a question?" text="Send us a message or ask for a quote and we will reply." href="/contact" label="Contact us" secondary={{ href: quoteHref(), label: 'Request a quote' }} />
      </div>
    </>
  );
}
