import { Search, KeyRound, Workflow, ClipboardCheck, FileSearch, UserCheck, Layers, MessagesSquare, Eye, ShieldCheck, Handshake, Clock, Rocket, Scale, Users, FileText, Globe, Wallet } from 'lucide-react';
import type { Feature } from '@/components/sections';

// Shared page content. Everything here is a DRAFT for NEXA approval. It describes how the engagement works, using only
// statements already in the brief (review step, client approval, relationship lead, add-on services). No prices,
// turnaround times, certifications, security claims, client numbers or testimonials.

export const deliverySteps: Feature[] = [
  { icon: Search, title: 'Discovery and scope', text: 'We review your records, software and volumes, then agree what is in scope, what is not, and who approves what.' },
  { icon: KeyRound, title: 'Access and onboarding', text: 'You grant access to your own platforms. Your relationship lead coordinates setup and introduces the delivery team.' },
  { icon: Workflow, title: 'Production and review', text: 'Specialists produce the work. A reviewer checks it against agreed checklists before it reaches you.' },
  { icon: ClipboardCheck, title: 'Reporting and handoff', text: 'You receive the reports and a documented handoff for your approval. Scope changes go through your relationship lead.' },
];

export const clientProvides = [
  'Access to your accounting software, bank feeds and supporting platforms',
  'Records and supporting documents for the period',
  'Answers to queries raised by the delivery team',
  'Final approval for payments and statutory sign-off',
];
export const nexaProvides = [
  'A named market relationship lead for onboarding, check-ins and escalations',
  'Delivery specialists for the agreed scope',
  'A review step before work is handed over',
  'A documented handoff and reporting on the agreed cadence',
];

export const controls: Feature[] = [
  { icon: Eye, title: 'Reviewed before handoff', text: 'Work is checked by a reviewer against agreed checklists before it reaches you.' },
  { icon: UserCheck, title: 'You keep approval', text: 'Clients retain final approval for payments and statutory sign-off. NEXA prepares and reviews.' },
  { icon: FileSearch, title: 'Documented handoff', text: 'Each cycle ends with a written handoff so your accountant or adviser can pick up where we stop.' },
  { icon: MessagesSquare, title: 'One point of contact', text: 'Your relationship lead tracks queries, overdue items and escalations with the delivery team.' },
];

export const whyNexa: Feature[] = [
  { icon: Layers, title: 'One accountable team', text: 'Bookkeeping, payables, receivables, close and reporting sit inside one engagement with one relationship lead.' },
  { icon: Eye, title: 'A review step built in', text: 'Delivery specialists produce the work and reviewers check it before handoff.' },
  { icon: Handshake, title: 'Works with your firm', text: 'Accounting firms can use NEXA as a white-label delivery partner that follows the firm’s own procedures.' },
  { icon: Rocket, title: 'Add services as you grow', text: 'New services join your existing engagement without restarting onboarding.' },
  { icon: Globe, title: 'Built for three markets', text: 'Relationship teams for Australia, the United Kingdom and the United States, using each market’s terminology.' },
  { icon: Scale, title: 'Clear about the limits', text: 'NEXA does not provide statutory audit services. Audit readiness work is preparation and coordination support.' },
];

export const afterEnquiry: Feature[] = [
  { icon: MessagesSquare, title: 'We read your enquiry', text: 'A member of the team reviews what you sent and the services and market you selected.' },
  { icon: Clock, title: 'We get back to you', text: 'You hear from us with next steps, or a short discovery call if the scope needs one.' },
  { icon: FileText, title: 'You receive a scoped quote', text: 'The quote sets out scope, approvals and pricing basis so there are no surprises.' },
];

/** Services most often combined for each industry group (slugs from seed.services). */
export const groupServices: Record<string, string[]> = {
  'firms-and-business': ['monthly-bookkeeping', 'month-end-year-end', 'financial-reporting', 'tax-workpaper-support'],
  'trade-and-production': ['accounts-payable', 'accounts-receivable', 'inventory-cost-accounting', 'reconciliations'],
  'projects-and-services': ['project-accounting-job-costing', 'billing-revenue-operations', 'accounts-receivable', 'financial-reporting'],
  'technology-and-health': ['monthly-bookkeeping', 'billing-revenue-operations', 'financial-reporting', 'budgeting-cash-flow'],
  'property-and-community': ['monthly-bookkeeping', 'reconciliations', 'grant-fund-impact-reporting', 'financial-reporting'],
  'specialist-sectors': ['monthly-bookkeeping', 'multi-entity-accounting', 'month-end-year-end', 'finance-controls-documentation'],
};

export const audienceBenefits = {
  'accounting-firms': {
    benefits: [
      { icon: Users, title: 'Overflow and seasonal capacity', text: 'Bring in trained capacity for backlogs and peak periods without hiring.' },
      { icon: Handshake, title: 'Your procedures, your brand', text: 'Work is produced under your firm’s procedures and handed back for your review.' },
      { icon: Wallet, title: 'Dedicated capacity', text: 'An assigned team member or team with agreed hours, role, oversight and backup coverage.' },
      { icon: ShieldCheck, title: 'You stay the adviser', text: 'Your firm reviews and signs off. NEXA prepares and documents.' },
    ] as Feature[],
    faqs: [
      { q: 'Will our clients know NEXA is involved?', a: 'That is for your firm to decide. White-label delivery follows your procedures and brand, with a documented handoff for your review.' },
      { q: 'Can we start with a small pilot?', a: 'Yes. Tell us the volume and software in the enquiry form and we will propose a scope to start with.' },
      { q: 'Who reviews the work?', a: 'NEXA reviewers check work against agreed checklists first, then it goes to your firm for review and approval.' },
    ],
  },
  businesses: {
    benefits: [
      { icon: Layers, title: 'One team for finance operations', text: 'Bookkeeping, AP/AR, payroll support, close and reporting under one accountable team.' },
      { icon: MessagesSquare, title: 'A relationship lead', text: 'One contact for onboarding, check-ins, scope changes and escalations.' },
      { icon: Rocket, title: 'Grow the scope gradually', text: 'Start with bookkeeping and add reporting, budgeting or CFO support later.' },
      { icon: Eye, title: 'Visibility', text: 'Scheduled reports and a documented handoff each cycle keep you informed.' },
    ] as Feature[],
    faqs: [
      { q: 'Do we need to change our accounting software?', a: 'Not necessarily. Tell us what you use in the enquiry form and we will confirm support. Migrations are available as a project.' },
      { q: 'What do you need from us?', a: 'Access to your platforms, records for the period, answers to queries, and your approval for payments and statutory sign-off.' },
      { q: 'Can we get a fixed monthly price?', a: 'Monthly packages are quoted by entities, accounts and transaction limits. We confirm the basis in your quote.' },
    ],
  },
} as const;

export const pricingHow: Feature[] = [
  { icon: Layers, title: 'Monthly packages', text: 'Recurring work such as bookkeeping and close is priced as a monthly package with agreed limits.' },
  { icon: Users, title: 'Dedicated capacity', text: 'A named person or team priced by role and agreed hours, with review time stated clearly.' },
  { icon: Rocket, title: 'One-off projects', text: 'Catch-up, cleanup, migration or setup work is quoted for the agreed scope.' },
  { icon: ShieldCheck, title: 'No surprises', text: 'Each quote states scope, approvals, pricing basis, currency, taxes and any third-party fees.' },
];
export const pricingFaqs = [
  { q: 'Why are some services shown as "Custom quote"?', a: 'A price is only shown once NEXA has published and approved the rate. Where scope depends on your records, we quote after reviewing them.' },
  { q: 'Which currency are prices in?', a: 'The currency is stated beside each published price. Taxes and third-party fees are noted on each rate.' },
  { q: 'Can I change scope later?', a: 'Yes. Scope changes go through your relationship lead and are confirmed before they affect your quote.' },
];

export const marketSteps = (market: string): Feature[] => [
  { icon: MessagesSquare, title: 'Tell us your set-up', text: `Share your ${market} entity, software and volumes in the enquiry form.` },
  { icon: Handshake, title: 'Meet your relationship lead', text: 'Your lead scopes the work with you and agrees collaboration hours that suit your time zone.' },
  { icon: Workflow, title: 'Onboard and deliver', text: 'Delivery starts under agreed checklists, with review before each handoff.' },
];
export const marketServices = ['monthly-bookkeeping', 'accounts-payable', 'accounts-receivable', 'month-end-year-end', 'financial-reporting', 'payroll-support'];

import { Hourglass, Boxes, Calculator, ClipboardList, Banknote, TrendingUp } from 'lucide-react';
import type { Problem } from '@/components/sections';

export const problems: Problem[] = [
  { icon: Hourglass, problem: 'Month-end takes too long', answer: 'A structured close with a checklist, schedules and a clean handoff to your accountant.', href: '/services/month-end-year-end' },
  { icon: ClipboardList, problem: 'The bookkeeping backlog keeps growing', answer: 'Catch-up and cleanup work to clear the backlog, then monthly bookkeeping to keep it clear.', href: '/services/catch-up-cleanup-migrations' },
  { icon: Users, problem: 'We need capacity at peak times', answer: 'White-label or dedicated capacity for overflow and seasonal workloads under your procedures.', href: '/who-we-help/accounting-firms' },
  { icon: Boxes, problem: 'Several entities and currencies', answer: 'Multi-entity and multi-currency accounting with consistent processes across the group.', href: '/services/group-and-multi-currency' },
  { icon: Banknote, problem: 'Payables and receivables are untidy', answer: 'Bill entry, approvals routing, invoicing, ageing and collections support.', href: '/services/accounts-payable' },
  { icon: TrendingUp, problem: 'We have no finance lead yet', answer: 'Fractional controller or CFO support: recurring management reporting, budgets and cash-flow views.', href: '/services/virtual-controller-cfo' },
  { icon: Calculator, problem: 'Reports arrive late or unclear', answer: 'Management accounts, KPI dashboards and variance commentary on a schedule you agree.', href: '/services/financial-reporting' },
  { icon: FileSearch, problem: 'An audit or due diligence is coming', answer: 'Audit-readiness schedules and transaction support. NEXA does not perform the audit itself.', href: '/services/audit-and-transaction-support' },
  { icon: Workflow, problem: 'Our finance tools do not talk to each other', answer: 'Accounting systems set-up, automation and dashboards that remove manual re-keying.', href: '/services/systems-data-and-impact' },
];

// Grouped FAQs for the FAQ page. Answers describe process and scope only; confirm each with NEXA before launch.
export const faqGroups: { title: string; items: { q: string; a: string }[] }[] = [
  { title: 'Getting started', items: [
    { q: 'How do we get started?', a: 'Send a quote request with your market, software and the services you need. We reply with next steps, or a short discovery call if the scope needs one, then agree a scope and begin onboarding.' },
    { q: 'How long does onboarding take?', a: 'It depends on your software, the state of your records and the services in scope. Your relationship lead confirms a timeline in your scope before work starts.' },
    { q: 'Can we start with one service and add more later?', a: 'Yes. Additional services join your existing engagement and relationship team without restarting onboarding.' },
    { q: 'What do you need from us at the start?', a: 'Access to your accounting software and supporting platforms, records for the period, a contact for queries, and agreement on who approves what.' },
    { q: 'Do you offer a pilot or trial period?', a: 'You can start with a small scope, such as one service or one entity, and expand once you are comfortable. Ask for this in your enquiry.' },
  ] },
  { title: 'Services and scope', items: [
    { q: 'What services do you provide?', a: 'Core services include bookkeeping, reconciliations, accounts payable and receivable, payroll support, month-end and year-end support, financial reporting, and budgeting and cash flow, plus specialist workstreams such as multi-entity accounting and board reporting.' },
    { q: 'Can you clean up and catch up our books?', a: 'Yes. Catch-up and cleanup is available as a project, after which monthly bookkeeping keeps the records current.' },
    { q: 'Can you support more than one entity or currency?', a: 'Yes. Multi-entity and multi-currency accounting is a specialist workstream. Tell us the structure in your enquiry.' },
    { q: 'Do you provide tax advice or file tax returns?', a: 'NEXA provides tax workpaper support: preparing schedules and records for your tax adviser. Advice and filing remain with your registered tax professional.' },
    { q: 'Do you provide CFO-level support?', a: 'Fractional controller and CFO support is available for management reporting, budgets, cash-flow views and finance leadership.' },
  ] },
  { title: 'Software and systems', items: [
    { q: 'What software do you work in?', a: 'We work in tools including Xero, MYOB, QuickBooks Online, Sage, NetSuite, Dext, Hubdoc, BILL, ApprovalMax, Expensify, Employment Hero, Gusto, ADP, Deel, Microsoft Excel, Power BI, Fathom and Spotlight Reporting. Tell us what you use and we will confirm support.' },
    { q: 'Do we have to change our accounting software?', a: 'No. We work inside your existing tools. If a migration or better set-up would help, we can propose it as a project.' },
    { q: 'Who owns the accounts and data?', a: 'You do. Work happens inside your own platforms under the access you grant.' },
  ] },
  { title: 'Pricing and contracts', items: [
    { q: 'How is pricing set?', a: 'Monthly packages are priced by agreed limits such as entities, bank accounts and transaction volumes. Dedicated capacity is priced by role and hours. Projects are quoted for the agreed scope.' },
    { q: 'Why do some services show a custom quote?', a: 'A price is shown only after NEXA has published and approved the rate. Where scope depends on your records, we quote after reviewing them.' },
    { q: 'What currency are quotes in?', a: 'Each quote states its currency, taxes and any third-party fees.' },
    { q: 'Can scope change during the engagement?', a: 'Yes. Scope changes go through your relationship lead and are confirmed before they affect your quote.' },
  ] },
  { title: 'Working together', items: [
    { q: 'Who will we deal with day to day?', a: 'Your market relationship lead is your point of contact for onboarding, scope changes, check-ins and escalations. Delivery specialists produce the work.' },
    { q: 'How is quality checked?', a: 'Work is produced by specialists and checked by a reviewer against agreed checklists before it is handed to you, with a documented handoff each cycle.' },
    { q: 'How do you handle time zones?', a: 'We agree collaboration hours with you at onboarding, in your time zone, and record them in your scope.' },
    { q: 'Who approves payments?', a: 'You do. Clients keep final approval for payments and statutory sign-off.' },
  ] },
  { title: 'White-label for accounting firms', items: [
    { q: 'Can you work under our firm’s brand?', a: 'Yes. White-label delivery follows your firm’s procedures, with a documented handoff for your review.' },
    { q: 'Will you contact our clients directly?', a: 'Only if your firm wants that. By default your firm remains the point of contact.' },
    { q: 'Can you provide dedicated capacity?', a: 'Yes. A named person or team can be assigned with agreed hours, role, oversight and backup coverage.' },
  ] },
  { title: 'Data, access and confidentiality', items: [
    { q: 'How do you access our systems?', a: 'You grant access to your own platforms with the permissions needed for the agreed scope. You can review and remove access at any time.' },
    { q: 'Do you keep copies of our data?', a: 'Work happens inside your platforms. How any working files are handled, and for how long, is set out in your engagement terms.' },
    { q: 'Will you sign a confidentiality agreement?', a: 'Confidentiality terms are part of the engagement agreement. If your firm has its own NDA, send it with your enquiry.' },
    { q: 'What happens to access when the engagement ends?', a: 'You remove NEXA’s access, and we complete a documented handoff so your team or adviser can continue without gaps.' },
    { q: 'Should I send financial records through the website forms?', a: 'No. The forms are for enquiries only. Records are shared later through your own platforms once scope is agreed.' },
  ] },
  { title: 'Reporting and month-end', items: [
    { q: 'What reports will I receive?', a: 'Reports depend on your scope, for example management accounts, aged payables and receivables, cash-flow views and KPI dashboards. We agree the pack and the dates at onboarding.' },
    { q: 'How does month-end close work?', a: 'We work through an agreed checklist: reconciliations, accruals and prepayments, review, then a documented handoff. Close dates are set in your scope.' },
    { q: 'Can you prepare board or investor reporting?', a: 'Yes. Board and investor reporting is a specialist workstream, built from your reviewed numbers and agreed formats.' },
    { q: 'Can you support audit readiness?', a: 'Yes. We prepare schedules and coordinate queries for your external auditor. NEXA does not perform the audit.' },
  ] },
  { title: 'Industries and sizes', items: [
    { q: 'Do you work with start-ups and small businesses?', a: 'Yes. Start-ups and SMEs are one of the sectors we support, and a small scope is a good place to begin.' },
    { q: 'Do you support businesses with multiple locations or entities?', a: 'Yes. Franchises, multi-location groups and multi-entity structures are supported, with consistent processes across the group.' },
    { q: 'Do you have experience in my industry?', a: 'See our industries page for the sectors we support and the finance work involved. If yours is not listed, ask us and we will confirm.' },
    { q: 'Do you work with non-profits and grant-funded organisations?', a: 'Yes. Grant, fund and impact reporting is a specialist workstream alongside everyday bookkeeping.' },
  ] },
  { title: 'Your team and communication', items: [
    { q: 'Where is the team based?', a: 'Delivery teams work from Nepal. Your relationship lead works with you in your market and time zone.' },
    { q: 'How do we communicate?', a: 'Channels, check-in frequency and escalation steps are agreed at onboarding and recorded in your scope.' },
    { q: 'Can we speak to someone before we commit?', a: 'Yes. Use the contact form to request a callback, or ask for a discovery call in your quote request.' },
    { q: 'What if something goes wrong or I am unhappy with the work?', a: 'Raise it with your relationship lead. Issues are escalated and resolved through the review step, and corrected work goes back through review before handoff.' },
  ] },
  { title: 'Compliance and limits', items: [
    { q: 'Do you perform statutory audits?', a: 'No. NEXA does not provide statutory audit services. We support audit readiness by preparing schedules and coordinating queries for your external auditor.' },
    { q: 'Are you a registered tax agent or licensed auditor?', a: 'NEXA provides outsourced accounting and finance operations. Registered advice, filing and audit sign-off remain with the appropriate licensed professional.' },
  ] },
];
