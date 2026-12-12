import type { Metadata } from 'next';
import { getFaqs } from '@/lib/resources';
import { seed } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = { title: 'FAQs', description: 'Answers to common questions about working with NEXA.' };

export default async function Faqs() {
  const fromDb = await getFaqs();
  const items = fromDb.length ? fromDb.map((f) => ({ q: f.question, a: f.answer })) : seed.coreFaqs;
  // FAQ structured data only when the same questions are visible on the page.
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <div className="container-x max-w-3xl py-9 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <h1 className="text-4xl">Frequently asked questions</h1>
      <div className="mt-8 divide-y divide-warm-300">
        {items.map((f) => <details key={f.q} className="py-4"><summary className="min-h-11 cursor-pointer font-medium text-navy">{f.q}</summary><p className="mt-2 text-ink-soft">{f.a}</p></details>)}
      </div>
    </div>
  );
}
