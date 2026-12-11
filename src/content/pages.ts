import type { Block } from '@/lib/blocks';
import { SITE } from '@/lib/site';

// Default copy for editable pages. Used until a revision is published from the admin editor. All copy is a draft for NEXA approval.
export const defaultPages: Record<string, { title: string; description: string; blocks: Block[] }> = {
  // Homepage hero copy: first heading is the headline, first paragraph is the supporting text.
  home: {
    title: 'Home', description: 'One outsourcing partner for your entire finance operation: bookkeeping, payroll support, month-end reporting and CFO support.',
    blocks: [
      { type: 'heading', level: 2, text: 'One Outsourcing Partner for Your Entire Finance Operation' },
      { type: 'paragraph', text: 'From daily bookkeeping and payroll support to month-end reporting and CFO support, NEXA brings the work together under one accountable team. Work with us directly or as your white-label delivery partner.' },
    ],
  },
  about: {
    title: 'About NEXA', description: 'NEXA is a Nepal-based outsourced accounting and finance partner for businesses and accounting firms.',
    blocks: [
      { type: 'paragraph', text: `${SITE.historyLine}. From Nepal, our teams support accounting firms and businesses across the day-to-day work that keeps finance moving, from bookkeeping and reconciliations to month-end reporting and decision support.` },
      { type: 'paragraph', text: 'Your market relationship team coordinates the work, keeps you informed, and helps bring additional finance services into the same engagement as your needs grow.' },
      { type: 'heading', level: 2, text: 'One engagement, connected workstreams' },
      { type: 'paragraph', text: 'Day-to-day processing, reconciliations, close, reporting and finance leadership connect inside one engagement. You can add services without restarting onboarding.' },
      { type: 'heading', level: 2, text: 'How NEXA is organised' },
      { type: 'paragraph', text: 'Country relationship leads own the client relationship. Operational specialists deliver the work. Reviewers check it before handoff.' },
      { type: 'note', text: 'Credentials, client stories and sample work appear here once NEXA approves them.' },
      { type: 'cta', label: 'Request an outsourcing quote', href: '/request-a-quote?type=quote' },
      { type: 'cta', label: 'Discuss white-label support', href: '/request-a-quote?type=partnership' },
    ],
  },
  'why-nexa': {
    title: 'Why NEXA', description: 'Account ownership, review workflow and communication cadence at NEXA.',
    blocks: [
      { type: 'paragraph', text: 'One accountable team: a market relationship lead, delivery specialists and a review step.' },
      { type: 'note', text: 'Approved delivery practices, credentials and client evidence are added here once NEXA confirms them.' },
    ],
  },
  contact: {
    title: 'Contact', description: 'Contact NEXA or send an enquiry.',
    blocks: [
      { type: 'paragraph', text: 'Use the quote form for enquiries and please do not send financial records through it.' },
      { type: 'cta', label: 'Request a Quote', href: '/request-a-quote' },
    ],
  },
  privacy: { title: 'Privacy', description: 'How NEXA handles personal information.', blocks: [{ type: 'note', text: 'Draft. NEXA to supply the approved privacy policy, including the CV retention period.' }] },
  terms: { title: 'Terms', description: 'Terms of use.', blocks: [{ type: 'note', text: 'Draft. NEXA to supply the approved terms.' }] },
};
