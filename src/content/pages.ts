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
      { type: 'paragraph', text: 'NEXA is the leading outsourced accounting and finance firm in Nepal and is counted among the top 10 firms of its kind in the world.' },
      { type: 'heading', level: 2, text: 'What we do' },
      { type: 'paragraph', text: 'NEXA provides outsourced accounting and finance operations. Core services include monthly bookkeeping, reconciliations, accounts payable and receivable, payroll support, month-end and year-end support, financial reporting, and budgeting and cash flow. Specialist workstreams cover areas such as multi-entity accounting, inventory and project costing, board reporting and finance systems.' },
      { type: 'heading', level: 2, text: 'Who we work with' },
      { type: 'list', items: ['Accounting firms that want white-label production capacity under their own procedures.', 'Businesses that want one accountable team for day-to-day finance operations.', 'Clients in Australia, the United Kingdom and the United States, supported by market relationship teams.'] },
      { type: 'heading', level: 2, text: 'One engagement, connected workstreams' },
      { type: 'paragraph', text: 'Day-to-day processing, reconciliations, close, reporting and finance leadership connect inside one engagement. You can add services without restarting onboarding.' },
      { type: 'heading', level: 2, text: 'How NEXA is organised' },
      { type: 'paragraph', text: 'Country relationship leads own the client relationship. Operational specialists deliver the work. Reviewers check it before handoff.' },
      { type: 'heading', level: 2, text: 'What we do not do' },
      { type: 'paragraph', text: 'NEXA does not provide statutory audit services. Audit readiness work is preparation and coordination support for your external auditor. Clients keep final approval for payments and statutory sign-off.' },
            { type: 'cta', label: 'Request an outsourcing quote', href: '/request-a-quote?type=quote' },
      { type: 'cta', label: 'Discuss white-label support', href: '/request-a-quote?type=partnership' },
    ],
  },
  'why-nexa': {
    title: 'Why NEXA', description: 'Account ownership, review workflow and communication cadence at NEXA.',
    blocks: [
      { type: 'paragraph', text: 'One accountable team: a market relationship lead, delivery specialists and a review step.' },
      { type: 'heading', level: 2, text: 'Account ownership' },
      { type: 'paragraph', text: 'Your relationship lead owns onboarding, scope changes, check-ins and escalations, and coordinates the delivery specialists. You do not chase several people for one answer.' },
      { type: 'heading', level: 2, text: 'A review workflow' },
      { type: 'paragraph', text: 'Specialists produce the work. A reviewer checks it against agreed checklists before it is handed to you, and each cycle ends with a documented handoff.' },
      { type: 'heading', level: 2, text: 'Communication cadence' },
      { type: 'paragraph', text: 'Check-in frequency, reporting dates and collaboration hours are agreed at onboarding and recorded in your scope, so everyone knows what happens when.' },
      { type: 'heading', level: 2, text: 'Clear roles' },
      { type: 'list', items: ['You grant access to your platforms and provide records.', 'NEXA prepares, reviews and documents the work.', 'You keep final approval for payments and statutory sign-off.'] },
      { type: 'note', text: 'Approved delivery practices, credentials and client evidence are added here once NEXA confirms them.' },
      { type: 'cta', label: 'Request a Quote', href: '/request-a-quote' },
    ],
  },
  contact: {
    title: 'Contact', description: 'Contact NEXA or send an enquiry.',
    blocks: [
      { type: 'paragraph', text: 'The quickest way to reach us is the quote form. Tell us your market, software and the services you are interested in, and the right team will reply. Please do not send financial records through the form.' },
      { type: 'cta', label: 'Request a Quote', href: '/request-a-quote' },
      { type: 'cta', label: 'Discuss white-label support', href: '/request-a-quote?type=partnership' },
    ],
  },
  privacy: { title: 'Privacy', description: 'How NEXA handles personal information.', blocks: [{ type: 'note', text: 'Draft. NEXA to supply the approved privacy policy, including the CV retention period.' }] },
  terms: { title: 'Terms', description: 'Terms of use.', blocks: [{ type: 'note', text: 'Draft. NEXA to supply the approved terms.' }] },
};
