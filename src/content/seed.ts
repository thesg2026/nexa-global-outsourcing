// Seed content taken from the NEXA brief. Everything here is a DRAFT for NEXA approval:
// no prices are published (all rates are custom-quote until NEXA supplies an approved price list).

export type Service = {
  slug: string;
  kind: 'core' | 'workstream';
  name: string;
  summary: string;
  deliverables: string[];
  pricingBasis: string;
  /** Workstreams share a detail page; core services have their own. */
  page: string;
  related: string[];
};

const s = (
  slug: string, kind: Service['kind'], name: string, summary: string,
  deliverables: string[], pricingBasis: string, page = slug, related: string[] = [],
): Service => ({ slug, kind, name, summary, deliverables, pricingBasis, page, related });

export const services: Service[] = [
  s('monthly-bookkeeping', 'core', 'Monthly bookkeeping', 'Day-to-day transaction coding and ledger upkeep.', ['Transaction coding', 'Ledger maintenance', 'Review checklist'], 'Monthly by transaction and account volume', undefined, ['reconciliations', 'month-end-year-end']),
  s('reconciliations', 'core', 'Bank, card and platform reconciliations', 'Reconciliation of bank, card and payment gateway accounts.', ['Bank and card reconciliations', 'Payment gateway reconciliations', 'Exception list'], 'Monthly by account and volume', undefined, ['monthly-bookkeeping']),
  s('catch-up-cleanup-migrations', 'core', 'Catch-up, cleanup and migrations', 'Clearing backlogs and tidying ledgers, including supported software migrations.', ['Backlog clearance', 'Opening balances', 'Ledger cleanup', 'Supported software migration'], 'Fixed project by backlog or discovery quote', undefined, ['accounting-systems-automation']),
  s('accounts-payable', 'core', 'Accounts payable', 'Supplier bills from entry through to payment schedules.', ['Bill entry', 'Vendor reconciliations', 'Approvals routing', 'Payment schedules'], 'Monthly by bill volume', undefined, ['accounts-receivable']),
  s('accounts-receivable', 'core', 'Accounts receivable', 'Sales invoicing and customer balances.', ['Sales invoices', 'Customer reconciliations', 'Ageing', 'Collections support'], 'Monthly by invoice volume', undefined, ['accounts-payable']),
  s('payroll-support', 'core', 'Payroll support', 'Payroll preparation support, limited to what NEXA has approved for the client’s market.', ['Payroll preparation', 'Timesheet checks', 'Payroll reconciliations'], 'Per pay run and employee, or monthly plan', undefined, ['month-end-year-end']),
  s('month-end-year-end', 'core', 'Month-end and year-end support', 'A structured close with a clean handoff to the accountant.', ['Close checklist', 'Schedules', 'Reconciliations', 'Accountant handoff'], 'Monthly by entity, or one-off year-end quote', undefined, ['financial-reporting']),
  s('financial-reporting', 'core', 'Financial and management reporting', 'Regular reporting for owners and managers.', ['Management accounts', 'KPI dashboards', 'Variance commentary'], 'Monthly by entity and reporting scope', undefined, ['virtual-controller-cfo']),
  s('budgeting-cash-flow', 'core', 'Budgeting and cash flow', 'Forward-looking budgets and cash views.', ['Budgets', 'Rolling forecasts', 'Cash-flow models', 'Scenario updates'], 'Fixed setup plus optional monthly update', undefined, ['financial-reporting']),
  s('virtual-controller-cfo', 'core', 'Virtual controller and CFO support', 'Recurring finance leadership support.', ['Management reporting', 'Review meetings', 'Forecasts', 'Decision support'], 'Monthly retainer by agreed cadence', undefined, ['financial-reporting', 'budgeting-cash-flow']),
  s('tax-workpaper-support', 'core', 'Tax workpaper and compliance support', 'Country-specific schedules and workpapers for the client or its local adviser to review. NEXA does not sign off tax filings.', ['Country-specific schedules', 'Workpapers for client or local adviser review'], 'Per period or scoped fee', undefined, ['month-end-year-end']),
  s('white-label-dedicated-teams', 'core', 'White-label and dedicated teams', 'Capacity for accounting firms, working under the firm’s procedures.', ['Overflow capacity', 'Seasonal backlog support', 'Dedicated capacity', 'Documented review handoff'], 'Hourly blocks, monthly capacity or project quote', undefined, ['monthly-bookkeeping']),
  s('accounting-systems-automation', 'core', 'Accounting systems and automation', 'Xero and QuickBooks setup and workflow automation.', ['Xero and QuickBooks setup', 'Chart of accounts', 'Workflow integrations', 'Dashboard setup'], 'Fixed setup or discovery quote', undefined, ['catch-up-cleanup-migrations']),
  s('ifrs-nfrs-reporting', 'core', 'IFRS/NFRS reporting support', 'Support preparing financial statements under IFRS or NFRS.', ['Financial statement preparation support', 'Conversion schedules', 'Reporting packs'], 'Scoped project quote', undefined, ['financial-reporting']),

  // Specialist workstreams, grouped onto shared pages.
  s('expense-spend-operations', 'workstream', 'Expense and spend operations', 'Expense coding and reimbursement schedules.', ['Expense coding', 'Receipt exceptions', 'Approved reimbursement schedules'], 'Monthly by expense volume', 'spend-and-revenue-operations'),
  s('billing-revenue-operations', 'workstream', 'Billing and revenue operations', 'Recurring billing and revenue schedules.', ['Recurring billing schedules', 'Deferred revenue roll-forwards', 'Credit note tracking'], 'Monthly by billing complexity', 'spend-and-revenue-operations'),
  s('inventory-cost-accounting', 'workstream', 'Inventory and cost accounting', 'Stock and cost reporting tied to the ledger.', ['Stock-to-ledger reconciliations', 'Landed cost schedules', 'Margin reporting'], 'Monthly by locations, SKUs and scope', 'inventory-and-project-costing'),
  s('project-accounting-job-costing', 'workstream', 'Project accounting and job costing', 'Job-level cost and margin visibility.', ['Job-level costs', 'Progress billing', 'Project margin reports'], 'Monthly by active project count', 'inventory-and-project-costing'),
  s('multi-entity-accounting', 'workstream', 'Multi-entity accounting', 'Group accounting across entities.', ['Intercompany reconciliations', 'Consolidation schedules', 'Group packs'], 'Monthly by entity count', 'group-and-multi-currency'),
  s('multi-currency-bookkeeping', 'workstream', 'Multi-currency bookkeeping', 'Foreign-currency transaction review.', ['Foreign-currency transaction review', 'Balances by entity and currency'], 'Monthly by currencies and activity', 'group-and-multi-currency'),
  s('fixed-assets-leases', 'workstream', 'Fixed assets and leases', 'Asset and lease records.', ['Fixed asset registers', 'Depreciation schedules', 'Lease workpapers'], 'Setup by asset or lease count, then monthly', 'assets-leases-treasury'),
  s('treasury-cash-operations', 'workstream', 'Treasury and cash operations', 'Cash visibility, with payments approved by the client.', ['Cash-position reports', 'Rolling forecasts', 'Payment packs for client approval'], 'Monthly by entity and account count', 'assets-leases-treasury'),
  s('board-investor-reporting', 'workstream', 'Board and investor reporting', 'Reporting packs for boards and investors.', ['Board packs', 'Investor KPI reports', 'Variance commentary'], 'Per reporting cycle or retainer', 'reporting-modelling-controls'),
  s('financial-modelling-scenarios', 'workstream', 'Financial modelling and scenario planning', 'Models for planning decisions.', ['Operating models', 'Forecasts', 'Scenario sensitivities'], 'Fixed project by model scope', 'reporting-modelling-controls'),
  s('finance-controls-documentation', 'workstream', 'Finance controls and process documentation', 'Written controls and procedures.', ['Approval matrices', 'Finance SOPs', 'Close checklists'], 'Scoped project or recurring support', 'reporting-modelling-controls'),
  s('audit-readiness-schedules', 'workstream', 'Audit readiness and year-end schedules', 'Preparation and coordination support for the external auditor. NEXA does not perform statutory audits.', ['Lead schedules', 'Supporting files', 'Query trackers for the external auditor'], 'Per entity or year-end scope', 'audit-and-transaction-support'),
  s('transaction-diligence-support', 'workstream', 'Transaction and diligence support', 'Schedules for deals and diligence.', ['Data room schedules', 'Working capital analysis', 'Reporting reconciliations'], 'Scoped project by transaction and data volume', 'audit-and-transaction-support'),
  s('data-dashboards-automation', 'workstream', 'Data, dashboards and finance automation', 'Dashboards and approved workflow integrations.', ['Excel or Power BI dashboards', 'Data mapping', 'Approved workflow integrations'], 'Fixed implementation plus optional support', 'systems-data-and-impact'),
  s('grant-fund-impact-reporting', 'workstream', 'Grant, fund and impact reporting support', 'Reporting-data preparation for funders.', ['Restricted fund schedules', 'Grant expenditure packs', 'Reporting-data preparation'], 'Per fund, grant or reporting cycle', 'systems-data-and-impact'),
  s('finance-systems-shared-services', 'workstream', 'Finance systems and shared services setup', 'Designing and handing over finance operations.', ['Process maps', 'Role matrices', 'Implementation support', 'Post-launch handover'], 'Discovery and project quote', 'systems-data-and-impact'),
];

export const workstreamPages: Record<string, string> = {
  'spend-and-revenue-operations': 'Spend and revenue operations',
  'inventory-and-project-costing': 'Inventory and project costing',
  'group-and-multi-currency': 'Group and multi-currency accounting',
  'assets-leases-treasury': 'Assets, leases and treasury',
  'reporting-modelling-controls': 'Board reporting, modelling and controls',
  'audit-and-transaction-support': 'Audit readiness and transaction support',
  'systems-data-and-impact': 'Systems, data and impact reporting',
};

export const engagementModels = [
  { slug: 'monthly-outsourced-bookkeeping', name: 'Monthly outsourced bookkeeping', buys: 'Ongoing bookkeeping, reconciliations and a scheduled close. Reporting and AP/AR available as scoped add-ons.', price: 'Monthly package with entity, account and transaction limits' },
  { slug: 'managed-finance-operations', name: 'Managed finance operations', buys: 'A defined mix of bookkeeping, AP/AR, payroll support, month-end close and reporting.', price: 'Monthly by processes, volume and reporting cadence' },
  { slug: 'white-label-delivery', name: 'White-label delivery for accounting firms', buys: 'Production under the firm’s procedures and brand, with a documented handoff for review.', price: 'Hourly or monthly capacity blocks, or per agreed workload' },
  { slug: 'dedicated-accounting-capacity', name: 'Dedicated accounting capacity', buys: 'An assigned team member or team with agreed hours, role, oversight and backup coverage.', price: 'Monthly by role and capacity, with team-lead or review time quoted clearly' },
  { slug: 'one-off-accounting-projects', name: 'One-off accounting projects', buys: 'Catch-up, cleanup, migration, process setup or backlog work with agreed outputs.', price: 'Fixed project estimate after reviewing records and scope' },
  { slug: 'fractional-controller-cfo', name: 'Fractional controller or CFO support', buys: 'Recurring management reporting, forecasting and scheduled finance reviews.', price: 'Monthly retainer by scope and meeting cadence' },
];

export type Industry = { slug: string; group: string; name: string; work: string };
const i = (slug: string, group: string, name: string, work: string): Industry => ({ slug, group, name, work });

export const industryGroups: Record<string, string> = {
  'firms-and-business': 'Firms and growing businesses',
  'trade-and-production': 'Trade, retail and production',
  'projects-and-services': 'Projects and professional services',
  'technology-and-health': 'Technology, education and health',
  'property-and-community': 'Property and community',
  'specialist-sectors': 'Specialist sectors',
};

export const industries: Industry[] = [
  i('accounting-advisory-firms', 'firms-and-business', 'Accounting and advisory firms', 'White-label bookkeeping, workpaper preparation and overflow support.'),
  i('startups-smes', 'firms-and-business', 'Startups and SMEs', 'Bookkeeping setup, cash runway and monthly reporting.'),
  i('ecommerce-marketplaces', 'trade-and-production', 'E-commerce and marketplaces', 'Payout reconciliations, fees, returns and channel reporting.'),
  i('retail-wholesale-distribution', 'trade-and-production', 'Retail, wholesale and distribution', 'Inventory reconciliation, supplier balances and stock reporting.'),
  i('manufacturing-industrials', 'trade-and-production', 'Manufacturing and industrials', 'Stock movement, cost schedules and production variance reporting.'),
  i('construction-contractors', 'projects-and-services', 'Construction and contractors', 'Job costing, project receivables and work-in-progress schedules.'),
  i('hospitality-travel-restaurants', 'projects-and-services', 'Hospitality, travel and restaurants', 'Daily sales, supplier bills and revenue reconciliations.'),
  i('professional-services-agencies', 'projects-and-services', 'Professional services and agencies', 'Project profitability, invoicing and receivables monitoring.'),
  i('technology-saas', 'technology-and-health', 'Technology and SaaS', 'Subscription reporting, deferred revenue schedules and cash forecasts.'),
  i('education-training', 'technology-and-health', 'Education and training', 'Course revenue, fee receivables, payroll and centre reporting.'),
  i('healthcare-clinics', 'technology-and-health', 'Healthcare and clinics', 'Billing reconciliations, supplier payments and monthly reporting.'),
  i('real-estate-property', 'property-and-community', 'Real estate and property services', 'Property-level reports and rent and expense reconciliations.'),
  i('ngos-nonprofits', 'property-and-community', 'NGOs and nonprofits', 'Fund tracking, grant schedules and donor reporting support.'),
  i('logistics-freight-transport', 'specialist-sectors', 'Logistics, freight and transport', 'Fuel and fleet expense coding, carrier reconciliations and route or shipment margins.'),
  i('importers-exporters', 'specialist-sectors', 'Importers and exporters', 'Supplier and landed-cost schedules, multi-currency balances and shipment profitability.'),
  i('food-beverage-production', 'specialist-sectors', 'Food and beverage production', 'Ingredient costs, waste reporting and stock-to-ledger reviews.'),
  i('franchises-multi-location', 'specialist-sectors', 'Franchises and multi-location groups', 'Unit-level reporting, royalty schedules and cross-site reconciliations.'),
  i('recruitment-staffing', 'projects-and-services', 'Recruitment and staffing', 'Timesheet-to-invoice checks, contractor costs and placement margins.'),
  i('media-creative-production', 'projects-and-services', 'Media and creative production', 'Campaign profitability, freelancer costs and project billing.'),
  i('telecoms-it-services', 'technology-and-health', 'Telecommunications and IT services', 'Recurring invoicing, project costs and service-line profitability.'),
  i('energy-renewables', 'specialist-sectors', 'Energy and renewables', 'Project spending, capital expenditure tracking and management packs.'),
  i('agriculture-agribusiness', 'specialist-sectors', 'Agriculture and agribusiness', 'Seasonal cash forecasts, stock valuation inputs and production costs.'),
  i('automotive-dealerships', 'trade-and-production', 'Automotive and dealerships', 'Inventory reconciliations, service margins and warranty schedules.'),
  i('pharma-medical-distribution', 'technology-and-health', 'Pharma and medical distribution', 'Stock movement, supplier reconciliations and product-line margin reporting.'),
  i('membership-associations', 'property-and-community', 'Membership organisations and associations', 'Dues reconciliations, event reporting and restricted-fund tracking.'),
  i('fitness-wellness-leisure', 'projects-and-services', 'Fitness, wellness and leisure', 'Subscription billing, multi-site reporting and payment reconciliations.'),
  i('fintech-financial-services', 'specialist-sectors', 'Fintech and financial services operations', 'Approved corporate accounting, provider reconciliations and internal reporting within confirmed scope.'),
];

export type Market = {
  slug: 'au' | 'uk' | 'us';
  path: string;
  name: string;
  timezone: string;
  /** NEXA to confirm; shown as "to be confirmed" until supplied. */
  hours: string | null;
  example: string;
  terminology: string;
};

export const markets: Market[] = [
  { slug: 'au', path: 'australia', name: 'Australia', timezone: 'Australia/Sydney', hours: null, example: 'GST and BAS workpaper support for the client or its registered agent to review.', terminology: 'GST, BAS, superannuation' },
  { slug: 'uk', path: 'united-kingdom', name: 'United Kingdom', timezone: 'Europe/London', hours: null, example: 'VAT workpaper support for the client or its local adviser to review.', terminology: 'VAT, PAYE, year-end accounts' },
  { slug: 'us', path: 'united-states', name: 'United States', timezone: 'America/New_York', hours: null, example: 'AP/AR and monthly close support.', terminology: 'AP/AR, monthly close, sales tax schedules' },
];

export const coreFaqs = [
  { q: 'Do you perform statutory audits?', a: 'No. NEXA does not perform statutory audits. We support audit readiness: preparing schedules and coordinating queries for your external auditor.' },
  { q: 'Who approves payments and statutory sign-off?', a: 'You do. Clients retain final approval for payments and statutory sign-off. NEXA prepares and reviews work and hands it over for approval.' },
  { q: 'What software do you work in?', a: 'We work in tools including Xero, MYOB, QuickBooks Online, Sage, NetSuite, Dext, Hubdoc, BILL and more. See the software list on our site, then tell us what you use in the enquiry form and we will confirm support.' },
  { q: 'Can you work under our firm’s brand?', a: 'Yes, for accounting firms. White-label delivery follows the firm’s procedures, with a documented handoff for review.' },
  { q: 'Can I add services later?', a: 'Yes. Additional services join your existing engagement and relationship team, without restarting onboarding.' },
];

export const AUDIT_EXCLUSION =
  'NEXA does not provide statutory audit services. Audit readiness work is preparation and coordination support for your external auditor.';
