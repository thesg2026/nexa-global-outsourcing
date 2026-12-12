import {
  BookOpen, Landmark, Receipt, Wallet, Users, CalendarCheck, LineChart, Briefcase, FileText, Building2, Boxes, Globe,
  Coins, ShieldCheck, Workflow, Cog, Handshake, ClipboardCheck, Layers, Scale, Database, Rocket, TrendingUp, PiggyBank,
  FileSpreadsheet, Calculator, Factory, ShoppingCart, HardHat, Utensils, GraduationCap, HeartPulse, Home, HeartHandshake,
  Truck, Ship, Zap, Sprout, Car, Pill, Dumbbell, RadioTower, Clapperboard, Store, UsersRound, Banknote, Search, type LucideIcon,
} from 'lucide-react';

// Decorative icons only: every place that uses one also shows the text label, so icons are hidden from screen readers.

const service: Record<string, LucideIcon> = {
  'monthly-bookkeeping': BookOpen,
  reconciliations: Scale,
  'catch-up-cleanup-migrations': Layers,
  'accounts-payable': Receipt,
  'accounts-receivable': Banknote,
  'payroll-support': Users,
  'month-end-year-end': CalendarCheck,
  'financial-reporting': LineChart,
  'budgeting-cash-flow': PiggyBank,
  'virtual-controller-cfo': Briefcase,
  'tax-workpaper-support': FileSpreadsheet,
  'white-label-dedicated-teams': Handshake,
  'accounting-systems-automation': Cog,
  'ifrs-nfrs-reporting': FileText,
  // workstream pages
  'spend-and-revenue-operations': Wallet,
  'inventory-and-project-costing': Boxes,
  'group-and-multi-currency': Globe,
  'assets-leases-treasury': Landmark,
  'reporting-modelling-controls': TrendingUp,
  'audit-and-transaction-support': ClipboardCheck,
  'systems-data-and-impact': Database,
};

const industry: Record<string, LucideIcon> = {
  'accounting-advisory-firms': Calculator, 'startups-smes': Rocket, 'ecommerce-marketplaces': ShoppingCart,
  'retail-wholesale-distribution': Store, 'manufacturing-industrials': Factory, 'construction-contractors': HardHat,
  'hospitality-travel-restaurants': Utensils, 'professional-services-agencies': Briefcase, 'technology-saas': Cog,
  'education-training': GraduationCap, 'healthcare-clinics': HeartPulse, 'real-estate-property': Home,
  'ngos-nonprofits': HeartHandshake, 'logistics-freight-transport': Truck, 'importers-exporters': Ship,
  'food-beverage-production': Utensils, 'franchises-multi-location': Building2, 'recruitment-staffing': UsersRound,
  'media-creative-production': Clapperboard, 'telecoms-it-services': RadioTower, 'energy-renewables': Zap,
  'agriculture-agribusiness': Sprout, 'automotive-dealerships': Car, 'pharma-medical-distribution': Pill,
  'membership-associations': Users, 'fitness-wellness-leisure': Dumbbell, 'fintech-financial-services': Coins,
};

const model: Record<string, LucideIcon> = {
  'monthly-outsourced-bookkeeping': BookOpen, 'managed-finance-operations': Workflow, 'white-label-delivery': Handshake,
  'dedicated-accounting-capacity': UsersRound, 'one-off-accounting-projects': ClipboardCheck, 'fractional-controller-cfo': Briefcase,
};

export const iconFor = {
  service: (slug: string): LucideIcon => service[slug] ?? FileText,
  industry: (slug: string): LucideIcon => industry[slug] ?? Building2,
  model: (slug: string): LucideIcon => model[slug] ?? Layers,
};
export { ShieldCheck, Search };

/** A rounded gold-tinted tile holding an icon. Decorative. */
export function IconTile({ icon: Icon, size = 22 }: { icon: LucideIcon; size?: number }) {
  return (
    <span aria-hidden className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-navy transition-colors group-hover:bg-gold">
      <Icon size={size} strokeWidth={1.75} />
    </span>
  );
}
