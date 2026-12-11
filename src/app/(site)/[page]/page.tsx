import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE, quoteHref } from '@/lib/site';

// Placeholder static pages. Copy is a draft for NEXA approval; the admin editor will take these over from content_pages.
const pages: Record<string, { title: string; body: string[] }> = {
  about: { title: 'About NEXA', body: [
    `${SITE.historyLine}. From Nepal, our teams support accounting firms and businesses across the day-to-day work that keeps finance moving, from bookkeeping and reconciliations to month-end reporting and decision support.`,
    'Your market relationship team coordinates the work, keeps you informed, and helps bring additional finance services into the same engagement as your needs grow.'] },
  'why-nexa': { title: 'Why NEXA', body: ['One accountable team: a market relationship lead, delivery specialists and a review step.', 'Credentials, client stories and sample deliverables appear here once NEXA approves them.'] },
  contact: { title: 'Contact', body: ['Use the quote form for enquiries. Public email and WhatsApp details will be shown once NEXA confirms them.'] },
  privacy: { title: 'Privacy', body: ['Draft. NEXA to supply the approved privacy policy, including the CV retention period.'] },
  terms: { title: 'Terms', body: ['Draft. NEXA to supply the approved terms.'] },
};

export const generateStaticParams = () => Object.keys(pages).map((page) => ({ page }));

export default async function StaticPage({ params }: { params: Promise<{ page: string }> }) {
  const p = pages[(await params).page];
  if (!p) notFound();
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="text-4xl">{p.title}</h1>
      {p.body.map((t) => <p key={t} className="mt-4 text-ink-soft">{t}</p>)}
      <div className="mt-8 flex gap-3"><Link href={quoteHref({ type: 'quote' })} className="btn-gold">Outsourcing enquiry</Link><Link href={quoteHref({ type: 'partnership' })} className="btn-outline">White-label discussion</Link></div>
    </div>
  );
}
