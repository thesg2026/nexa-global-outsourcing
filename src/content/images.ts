// IMAGE SLOTS
//
// Every photo on the site is declared here. A slot set to `null` shows an illustration or icon instead, so the site is
// complete before any photography exists. To add a photo:
//   1. Put the file in `public/images/` (see public/images/README.md for names, sizes and licensing).
//   2. Replace `null` below with { src: '/images/<file>', alt: '<what the picture shows>', width, height }.
//   3. Commit and push. No other code changes are needed.
//
// Alt text must describe the picture for someone who cannot see it. Use real, licensed or NEXA-owned photographs only.
// Do not use photographs of identifiable people unless NEXA has their written permission.

export type Img = { src: string; alt: string; width: number; height: number } | null;

// Photos with alt '' are decorative banners (the page heading already says what the section is).
export const images: {
  hero: Img; about: Img; whiteLabel: Img; business: Img; careers: Img; og: Img; contact: Img; resources: Img;
  markets: { au: Img; uk: Img; us: Img; np: Img };
  services: Record<string, Img>;
  industries: Record<string, Img>;
  models: Record<string, Img>;
  team: Img[];
  heroSlides: Img[];
} = {
  hero: { src: '/images/hero_and_core/hero_desktop_light_16x9.jpg', alt: 'A bright meeting room with a long timber table, navy chairs and a misty mountain view', width: 1376, height: 768 },
  about: { src: '/images/hero_and_core/about_why_nexa_workspace_3x2.jpg', alt: '', width: 1264, height: 848 },
  whiteLabel: { src: '/images/hero_and_core/who_we_help_accounting_firms_16x9.jpg', alt: '', width: 1376, height: 768 },
  business: { src: '/images/hero_and_core/who_we_help_businesses_16x9.jpg', alt: '', width: 1376, height: 768 },
  careers: { src: '/images/hero_and_core/careers_office_lounge_3x2.jpg', alt: '', width: 1264, height: 848 },
  og: null, // Needs an exact 1200x630 file. Add og-default.jpg when ready.
  contact: { src: '/images/hero_and_core/contact_consultation_lounge_16x9.jpg', alt: '', width: 1376, height: 768 },
  resources: { src: '/images/hero_and_core/resources_hub_flatlay_16x9.jpg', alt: '', width: 1376, height: 768 },
  markets: { au: { src: '/images/markets/market_au_sydney_daylight_16x9.jpg', alt: '', width: 1376, height: 768 }, uk: { src: '/images/markets/market_uk_london_thames_daylight_16x9.jpg', alt: '', width: 1376, height: 768 }, us: { src: '/images/markets/market_us_new_york_daylight_16x9.jpg', alt: '', width: 1376, height: 768 }, np: { src: '/images/markets/market_np_kathmandu_office_exterior_16x9.jpg', alt: '', width: 1376, height: 768 } },
  services: {
    'monthly-bookkeeping': { src: '/images/services/service_monthly_bookkeeping_16x9.jpg', alt: '', width: 1376, height: 768 },
    'reconciliations': { src: '/images/services/service_bank_card_reconciliations_16x9.jpg', alt: '', width: 1376, height: 768 },
    'catch-up-cleanup-migrations': { src: '/images/services/workstream_cleanup_migrations_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'accounts-payable': { src: '/images/services/service_accounts_payable_16x9.jpg', alt: '', width: 1376, height: 768 },
    'accounts-receivable': { src: '/images/services/service_accounts_receivable_16x9.jpg', alt: '', width: 1376, height: 768 },
    'payroll-support': { src: '/images/services/workstream_payroll_support_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'month-end-year-end': { src: '/images/services/service_month_end_audit_readiness_16x9.jpg', alt: '', width: 1376, height: 768 },
    'budgeting-cash-flow': { src: '/images/services/workstream_budgeting_cashflow_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'virtual-controller-cfo': { src: '/images/services/service_virtual_cfo_controller_16x9.jpg', alt: '', width: 1376, height: 768 },
    'tax-workpaper-support': { src: '/images/services/service_tax_workpapers_16x9.jpg', alt: '', width: 1376, height: 768 },
    'white-label-dedicated-teams': { src: '/images/services/engagement_white_label_delivery_16x9.jpg', alt: '', width: 1376, height: 768 },
    'accounting-systems-automation': { src: '/images/services/service_accounting_systems_setup_16x9.jpg', alt: '', width: 1376, height: 768 },
    'ifrs-nfrs-reporting': { src: '/images/services/service_ifrs_nfrs_reporting_16x9.jpg', alt: '', width: 1376, height: 768 },
    'expense-spend-operations': { src: '/images/services/service_expense_spend_operations_16x9.jpg', alt: '', width: 1376, height: 768 },
    'billing-revenue-operations': { src: '/images/services/workstream_billing_revenue_ops_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'inventory-cost-accounting': { src: '/images/services/workstream_inventory_cost_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'project-accounting-job-costing': { src: '/images/services/service_project_job_costing_16x9.jpg', alt: '', width: 1376, height: 768 },
    'multi-entity-accounting': { src: '/images/services/workstream_multi_entity_currency_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'multi-currency-bookkeeping': { src: '/images/services/workstream_multi_entity_currency_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'fixed-assets-leases': { src: '/images/services/workstream_fixed_assets_leases_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'treasury-cash-operations': { src: '/images/services/workstream_treasury_cash_ops_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'board-investor-reporting': { src: '/images/services/service_board_investor_reporting_16x9.jpg', alt: '', width: 1376, height: 768 },
    'finance-controls-documentation': { src: '/images/services/service_finance_controls_sop_16x9.jpg', alt: '', width: 1376, height: 768 },
    'audit-readiness-schedules': { src: '/images/services/service_month_end_audit_readiness_16x9.jpg', alt: '', width: 1376, height: 768 },
    'transaction-diligence-support': { src: '/images/services/service_transaction_diligence_16x9.jpg', alt: '', width: 1376, height: 768 },
    'data-dashboards-automation': { src: '/images/services/workstream_dashboards_automation_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'grant-fund-impact-reporting': { src: '/images/services/service_grant_fund_reporting_16x9.jpg', alt: '', width: 1376, height: 768 },
    'finance-systems-shared-services': { src: '/images/services/workstream_shared_services_setup_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'spend-and-revenue-operations': { src: '/images/services/service_expense_spend_operations_16x9.jpg', alt: '', width: 1376, height: 768 },
    'inventory-and-project-costing': { src: '/images/services/service_project_job_costing_16x9.jpg', alt: '', width: 1376, height: 768 },
    'group-and-multi-currency': { src: '/images/services/workstream_multi_entity_currency_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'assets-leases-treasury': { src: '/images/services/workstream_treasury_cash_ops_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'reporting-modelling-controls': { src: '/images/services/service_board_investor_reporting_16x9.jpg', alt: '', width: 1376, height: 768 },
    'audit-and-transaction-support': { src: '/images/services/service_transaction_diligence_16x9.jpg', alt: '', width: 1376, height: 768 },
    'systems-data-and-impact': { src: '/images/services/workstream_dashboards_automation_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
  },
  industries: {
    'startups-smes': { src: '/images/industries/industry_startups_smes_16x9.jpg', alt: '', width: 1376, height: 768 },
    'ecommerce-marketplaces': { src: '/images/industries/industry_ecommerce_marketplaces_16x9.jpg', alt: '', width: 1376, height: 768 },
    'retail-wholesale-distribution': { src: '/images/industries/industry_retail_wholesale_16x9.jpg', alt: '', width: 1376, height: 768 },
    'manufacturing-industrials': { src: '/images/industries/industry_manufacturing_industrials_16x9.jpg', alt: '', width: 1376, height: 768 },
    'construction-contractors': { src: '/images/industries/industry_construction_contractors_16x9.jpg', alt: '', width: 1376, height: 768 },
    'hospitality-travel-restaurants': { src: '/images/industries/industry_hospitality_travel_16x9.jpg', alt: '', width: 1376, height: 768 },
    'professional-services-agencies': { src: '/images/industries/industry_professional_services_agencies_16x9.jpg', alt: '', width: 1376, height: 768 },
    'technology-saas': { src: '/images/industries/industry_technology_saas_16x9.jpg', alt: '', width: 1376, height: 768 },
    'education-training': { src: '/images/industries/industry_education_training_16x9.jpg', alt: '', width: 1376, height: 768 },
    'healthcare-clinics': { src: '/images/industries/industry_healthcare_clinics_16x9.jpg', alt: '', width: 1376, height: 768 },
    'real-estate-property': { src: '/images/industries/industry_real_estate_property_16x9.jpg', alt: '', width: 1376, height: 768 },
    'ngos-nonprofits': { src: '/images/industries/industry_ngos_nonprofits_16x9.jpg', alt: '', width: 1376, height: 768 },
    'logistics-freight-transport': { src: '/images/industries/industry_logistics_freight_transport_16x9.jpg', alt: '', width: 1376, height: 768 },
    'importers-exporters': { src: '/images/industries/industry_importers_exporters_16x9.jpg', alt: '', width: 1376, height: 768 },
    'food-beverage-production': { src: '/images/industries/industry_food_beverage_production_16x9.jpg', alt: '', width: 1376, height: 768 },
    'franchises-multi-location': { src: '/images/industries/industry_franchises_multi_location_16x9.jpg', alt: '', width: 1376, height: 768 },
    'recruitment-staffing': { src: '/images/industries/industry_recruitment_staffing_16x9.jpg', alt: '', width: 1376, height: 768 },
    'media-creative-production': { src: '/images/industries/industry_media_creative_production_16x9.jpg', alt: '', width: 1376, height: 768 },
    'telecoms-it-services': { src: '/images/industries/industry_telecom_it_services_16x9.jpg', alt: '', width: 1376, height: 768 },
    'energy-renewables': { src: '/images/industries/industry_energy_renewables_16x9.jpg', alt: '', width: 1376, height: 768 },
    'agriculture-agribusiness': { src: '/images/industries/industry_agriculture_agribusiness_16x9.jpg', alt: '', width: 1376, height: 768 },
    'automotive-dealerships': { src: '/images/industries/industry_automotive_dealerships_16x9.jpg', alt: '', width: 1376, height: 768 },
    'pharma-medical-distribution': { src: '/images/industries/industry_pharma_medical_distribution_16x9.jpg', alt: '', width: 1376, height: 768 },
    'membership-associations': { src: '/images/industries/industry_membership_associations_16x9.jpg', alt: '', width: 1376, height: 768 },
    'fitness-wellness-leisure': { src: '/images/industries/industry_fitness_wellness_leisure_16x9.jpg', alt: '', width: 1376, height: 768 },
    'fintech-financial-services': { src: '/images/industries/industry_fintech_financial_services_16x9.jpg', alt: '', width: 1376, height: 768 },
  },
  models: {
    'monthly-outsourced-bookkeeping': { src: '/images/services/engagement_monthly_bookkeeping_pkg_16x9.jpg', alt: '', width: 1376, height: 768 },
    'managed-finance-operations': { src: '/images/services/engagement_managed_finance_ops_16x9.jpg', alt: '', width: 1376, height: 768 },
    'white-label-delivery': { src: '/images/services/engagement_white_label_delivery_16x9.jpg', alt: '', width: 1376, height: 768 },
    'dedicated-accounting-capacity': { src: '/images/services/engagement_dedicated_capacity_pod_3x2.jpg', alt: '', width: 1264, height: 848 },
    'one-off-accounting-projects': { src: '/images/services/engagement_one_off_projects_illust_16x9.jpg', alt: '', width: 1376, height: 768 },
    'fractional-controller-cfo': { src: '/images/services/engagement_fractional_cfo_office_16x9.jpg', alt: '', width: 1376, height: 768 },
  },
  // Illustrative team photographs. Swap for real NEXA staff photos (with their written permission) when available.
  team: [
    { src: '/images/team/team_morning_standup_16x9.jpg', alt: 'Four colleagues in navy blazers reviewing a document together at a standing table', width: 1376, height: 768 },
    { src: '/images/team/team_careers_mentoring_3x2.jpg', alt: 'Three colleagues gathered around a laptop showing a spreadsheet in a bright open office', width: 1264, height: 848 },
    { src: '/images/team/team_two_analyst_review_3x2.jpg', alt: 'Two analysts reviewing figures together at a desk', width: 1264, height: 848 },
    { src: '/images/team/team_boardroom_review_16x9.jpg', alt: 'Colleagues reviewing reports in a boardroom', width: 1376, height: 768 },
    { src: '/images/team/team_client_video_call_16x9.jpg', alt: 'A team member on a video call with a client', width: 1376, height: 768 },
    { src: '/images/team/team_delivery_pod_careers_3x2.jpg', alt: 'A delivery team working together in an office', width: 1264, height: 848 },
  ],
  // Home hero background, cycled in order. Remove or reorder lines freely; a single line shows no animation. Decorative (alt '').
  heroSlides: [
    { src: '/images/hero_and_core/hero_desktop_light_16x9.jpg', alt: '', width: 1376, height: 768 },
    { src: '/images/team/team_morning_standup_16x9.jpg', alt: '', width: 1376, height: 768 },
    { src: '/images/hero_and_core/hero_desktop_dusk_16x9.jpg', alt: '', width: 1376, height: 768 },
    { src: '/images/team/team_boardroom_presentation_16x9.jpg', alt: '', width: 1376, height: 768 },
    { src: '/images/hero_and_core/company_kathmandu_valley_16x9.jpg', alt: '', width: 1376, height: 768 },
    { src: '/images/team/team_daylight_collaboration_16x9.jpg', alt: '', width: 1376, height: 768 },
  ],
};

// City photographs for each market, shown as a gallery on the market pages. Captions are the photo labels.
export const marketGallery: Record<'au' | 'uk' | 'us', { src: string; width: number; height: number; caption: string }[]> = {
  au: [
    { src: '/images/markets/market_au_sydney_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Sydney' },
    { src: '/images/markets/market_au_melbourne_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Melbourne' },
    { src: '/images/markets/market_au_brisbane_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Brisbane' },
    { src: '/images/markets/market_au_perth_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Perth' },
    { src: '/images/markets/market_australia_sydney_dusk_16x9.jpg', width: 1376, height: 768, caption: 'Sydney at dusk' },
  ],
  uk: [
    { src: '/images/markets/market_uk_london_thames_daylight_16x9.jpg', width: 1376, height: 768, caption: 'London' },
    { src: '/images/markets/market_uk_manchester_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Manchester' },
    { src: '/images/markets/market_uk_edinburgh_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Edinburgh' },
    { src: '/images/markets/market_uk_london_square_mile_16x9.jpg', width: 1376, height: 768, caption: 'The Square Mile, London' },
    { src: '/images/markets/market_uk_london_dusk_16x9.jpg', width: 1376, height: 768, caption: 'London at dusk' },
  ],
  us: [
    { src: '/images/markets/market_us_new_york_daylight_16x9.jpg', width: 1376, height: 768, caption: 'New York' },
    { src: '/images/markets/market_us_chicago_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Chicago' },
    { src: '/images/markets/market_us_austin_daylight_16x9.jpg', width: 1376, height: 768, caption: 'Austin' },
    { src: '/images/markets/market_us_san_francisco_daylight_16x9.jpg', width: 1376, height: 768, caption: 'San Francisco' },
    { src: '/images/markets/market_us_new_york_dusk_16x9.jpg', width: 1376, height: 768, caption: 'New York at dusk' },
  ],
};
