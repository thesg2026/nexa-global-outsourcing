import Link from 'next/link';
import Header from './Header';
import { getServices, getContact, getNav, seed } from '@/lib/data';
import { SITE, quoteHref } from '@/lib/site';

export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const services = await getServices();
  const core = services.filter((s) => s.kind === 'core');
  const pages = new Map<string, string>();
  services.filter((s) => s.kind === 'workstream').forEach((s) => pages.set(s.page, seed.workstreamPages[s.page] ?? s.page));
  const grouped = Object.entries(seed.industryGroups);

  const nav = await getNav();
  const base = [
    { label: 'Services', href: '/services', columns: [
      { title: 'Core services', items: core.map((s) => ({ label: s.name, href: `/services/${s.slug}` })) },
      { title: 'Specialist workstreams', items: [...pages].map(([slug, label]) => ({ label, href: `/services/${slug}` })) },
    ] },
    { label: 'Who We Help', href: '/who-we-help/accounting-firms', columns: [
      { title: 'Audience', items: [
        { label: 'For Accounting Firms', href: '/who-we-help/accounting-firms' },
        { label: 'For Businesses', href: '/who-we-help/businesses' },
      ] },
    ] },
    { label: 'Industries', href: '/industries', columns: grouped.slice(0, 6).map(([g, title]) => ({
      title, items: seed.industries.filter((i) => i.group === g).map((i) => ({ label: i.name, href: `/industries/${i.slug}` })),
    })).slice(0, 4) },
    { label: 'Markets', href: '/markets', columns: [{ title: 'Markets', items: seed.markets.map((m) => ({ label: m.name, href: `/markets/${m.path}` })) }] },
    { label: 'Pricing', href: '/pricing' },
    { label: 'About', href: '/about' },
  ];
  const o = nav.groups ?? {};
  const rank = (l: string) => { const i = (nav.order ?? []).indexOf(l); return i === -1 ? 99 : i; };
  const groups = base
    .filter((g) => !o[g.label]?.hidden)
    .sort((a, b) => rank(a.label) - rank(b.label))
    .map((g) => ({ ...g, label: o[g.label]?.label || g.label, href: o[g.label]?.href || g.href }));

  const contact = await getContact();
  const wa = contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}` : null;
  const socials = (['linkedin', 'facebook', 'instagram', 'x'] as const).filter((k) => contact[k]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <Header groups={groups} cta={nav.cta || 'Request a Quote'} />
      <main id="main">{children}</main>
      <footer className="mt-24 bg-navy text-warm">
        <div className="container-x grid gap-10 py-14 md:grid-cols-4">
          <div>
            <p className="font-serif text-2xl text-white">NEXA</p>
            <p className="mt-3 text-sm text-warm-300">{SITE.historyLine}. Outsourced accounting and finance, delivered from Nepal.</p>
            <ul className="mt-4 space-y-1 text-sm text-warm-300">
              {contact.email && <li><a className="hover:text-gold" href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              {contact.phone_display && <li>{contact.phone_display}</li>}
              {contact.address && <li>{contact.address}</li>}
              {socials.map((k) => <li key={k}><a className="capitalize hover:text-gold" href={contact[k]} rel="noopener noreferrer">{k}</a></li>)}
            </ul>
          </div>
          <FooterCol title="Services" links={core.slice(0, 7).map((s) => [s.name, `/services/${s.slug}`])} />
          <FooterCol title="Who we help" links={[['Accounting firms', '/who-we-help/accounting-firms'], ['Businesses', '/who-we-help/businesses'], ...seed.markets.map((m) => [m.name, `/markets/${m.path}`] as [string, string])]} />
          <FooterCol title="Company" links={[['About', '/about'], ['Why NEXA', '/why-nexa'], ['Contact', '/contact'], ['Careers', '/careers'], ['Resources', '/resources'], ['FAQs', '/resources/faqs'], ['Request a quote', quoteHref()]]} />
        </div>
        <div className="border-t border-white/10">
          <div className="container-x flex flex-col gap-2 py-6 text-xs text-warm-300 md:flex-row md:justify-between">
            <p>{seed.AUDIT_EXCLUSION}</p>
            <p><Link href="/privacy" className="underline">Privacy</Link> · <Link href="/terms" className="underline">Terms</Link> · © {new Date().getFullYear()} NEXA</p>
          </div>
        </div>
      </footer>
      {wa && (
        <a href={wa} aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-40 rounded-full bg-gold px-4 py-3 text-sm font-semibold text-navy shadow-card">WhatsApp</a>
      )}
    </>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-white">{title}</p>
      <ul className="mt-3 space-y-2 text-sm text-warm-300">
        {links.map(([l, h]) => <li key={h}><Link href={h} className="hover:text-gold">{l}</Link></li>)}
      </ul>
    </div>
  );
}
