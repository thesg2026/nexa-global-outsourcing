import Link from 'next/link';
import { ArrowRight, ArrowUp, Mail, MapPin, Phone, MessageCircle, ShieldCheck, Linkedin, Facebook, Instagram, Twitter, Briefcase } from 'lucide-react';
import Header from './Header';
import SubscribeForm from './SubscribeForm';
import { getServices, getContact, getNav, seed } from '@/lib/data';
import { SITE, quoteHref } from '@/lib/site';
import { images, type Img } from '@/content/images';

export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const services = await getServices();
  const core = services.filter((s) => s.kind === 'core');
  const pages = new Map<string, string>();
  services.filter((s) => s.kind === 'workstream').forEach((s) => pages.set(s.page, seed.workstreamPages[s.page] ?? s.page));
  const grouped = Object.entries(seed.industryGroups);

  const nav = await getNav();
  const base: React.ComponentProps<typeof Header>['groups'] = [
    { label: 'Services', icon: 'services', href: '/services', columns: [
      { title: 'Core services', kind: 'service', wide: true, items: core.map((s) => ({ label: s.name, href: `/services/${s.slug}`, desc: s.summary })) },
      { title: 'Specialist workstreams', kind: 'service', items: [...pages].map(([slug, label]) => ({ label, href: `/services/${slug}` })) },
    ] },
    { label: 'Who We Help', icon: 'who', href: '/who-we-help/accounting-firms', columns: [
      { title: 'Audience', kind: 'audience', items: [
        { label: 'For Accounting Firms', href: '/who-we-help/accounting-firms' },
        { label: 'For Businesses', href: '/who-we-help/businesses' },
      ] },
    ] },
    { label: 'Industries', icon: 'industries', href: '/industries', columns: grouped.slice(0, 6).map(([g, title]) => ({
      title, kind: 'industry' as const, items: seed.industries.filter((i) => i.group === g).map((i) => ({ label: i.name, href: `/industries/${i.slug}` })),
    })).slice(0, 4) },
    { label: 'Markets', icon: 'markets', href: '/markets', columns: [{ title: 'Markets', kind: 'market', items: seed.markets.map((m) => ({ label: m.name, href: `/markets/${m.path}` })) }] },
    { label: 'Pricing', icon: 'pricing', href: '/pricing' },
    { label: 'About', icon: 'about', href: '/about' },
  ];
  const feat = (img: Img, title: string, text: string, href: string) => (img ? { src: img.src, width: img.width, height: img.height, title, text, href } : undefined);
  const features: Record<string, ReturnType<typeof feat>> = {
    Services: feat(images.services['monthly-bookkeeping'], 'Core services and workstreams', 'From daily bookkeeping to CFO support.', '/services'),
    'Who We Help': feat(images.whiteLabel, 'White-label for accounting firms', 'Production under your procedures.', '/who-we-help/accounting-firms'),
    Industries: feat(images.industries['technology-saas'], 'Sector-specific finance work', `${seed.industries.length} industries, one approach.`, '/industries'),
    Markets: feat(images.markets.au, 'Australia, UK and US', 'Relationship teams in your market.', '/markets'),
  };
  const o = nav.groups ?? {};
  const rank = (l: string) => { const i = (nav.order ?? []).indexOf(l); return i === -1 ? 99 : i; };
  const groups = base
    .filter((g) => !o[g.label]?.hidden)
    .sort((a, b) => rank(a.label) - rank(b.label))
    .map((g) => ({ ...g, feature: features[g.label], label: o[g.label]?.label || g.label, href: o[g.label]?.href || g.href }));

  const contact = await getContact();
  const wa = contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}` : null;
  const socials = (['linkedin', 'facebook', 'instagram', 'x'] as const).filter((k) => contact[k]);
  const SOCIAL = { linkedin: Linkedin, facebook: Facebook, instagram: Instagram, x: Twitter } as const;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <div className="hidden bg-navy text-xs text-warm-300 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          <p className="inline-flex items-center gap-1.5"><ShieldCheck size={13} aria-hidden className="text-gold" />{SITE.historyLine}</p>
          <ul className="flex items-center gap-5">
            {contact.email && <li><a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 hover:text-gold"><Mail size={13} aria-hidden />{contact.email}</a></li>}
            {contact.phone_display && <li className="inline-flex items-center gap-1.5"><Phone size={13} aria-hidden />{contact.phone_display}</li>}
            <li><Link href="/careers" className="inline-flex items-center gap-1.5 hover:text-gold"><Briefcase size={13} aria-hidden />Careers</Link></li>
          </ul>
        </div>
      </div>
      <Header groups={groups} cta={nav.cta || 'Request a Quote'} />
      <main id="main">{children}</main>

      <section aria-labelledby="footer-cta" className="relative isolate mt-12 overflow-hidden bg-navy-700 text-white">
        <div className="dots absolute inset-0 -z-10 opacity-40" aria-hidden />
        <div className="container-x flex flex-col items-start justify-between gap-6 py-9 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 id="footer-cta" className="font-serif text-3xl !text-white">Ready to hand off your finance operation?</h2>
            <p className="mt-2 text-warm-300">Tell us about your records, software and volumes. We reply with a scoped quote, or a discovery call where the scope needs one.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={quoteHref({ type: 'quote', client: 'business' })} className="btn-gold arrow-link gap-2">Request a quote<ArrowRight size={15} aria-hidden /></Link>
            <Link href={quoteHref({ type: 'partnership', client: 'accounting_firm' })} className="btn border border-white text-white hover:bg-white hover:text-navy">White-label enquiry</Link>
          </div>
        </div>
      </section>

      <footer className="bg-navy text-warm">
        <div className="container-x grid gap-10 py-9 md:py-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2" aria-label="NEXA home">
              <span aria-hidden className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold font-serif text-lg font-semibold text-navy">N</span>
              <span className="font-serif text-2xl text-white">NEXA</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-warm-300">Outsourced accounting and finance, delivered from Nepal for businesses and accounting firms in Australia, the UK and the US.</p>
            <ul className="mt-5 space-y-2 text-sm text-warm-300">
              {contact.email && <li className="flex items-center gap-2"><Mail size={15} aria-hidden className="text-gold" /><a className="hover:text-gold" href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              {contact.phone_display && <li className="flex items-center gap-2"><Phone size={15} aria-hidden className="text-gold" />{contact.phone_display}</li>}
              {wa && <li className="flex items-center gap-2"><MessageCircle size={15} aria-hidden className="text-gold" /><a className="hover:text-gold" href={wa} rel="noopener noreferrer">WhatsApp</a></li>}
              {contact.address && <li className="flex items-start gap-2"><MapPin size={15} aria-hidden className="mt-0.5 shrink-0 text-gold" />{contact.address}</li>}
            </ul>
            <div className="mt-6 max-w-xs"><SubscribeForm /></div>
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-2">
                {socials.map((k) => { const I = SOCIAL[k]; return (
                  <li key={k}><a href={contact[k]} rel="noopener noreferrer" aria-label={`NEXA on ${k === 'x' ? 'X' : k}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-warm-300 transition-colors hover:border-gold hover:bg-gold hover:text-navy"><I size={16} aria-hidden /></a></li>
                ); })}
              </ul>
            )}
          </div>
          <FooterCol title="Services" links={core.slice(0, 7).map((s) => [s.name, `/services/${s.slug}`])} more={['All services', '/services']} />
          <FooterCol title="Who we help" links={[['Accounting firms', '/who-we-help/accounting-firms'], ['Businesses', '/who-we-help/businesses'], ['Industries', '/industries'], ...seed.markets.map((m) => [m.name, `/markets/${m.path}`] as [string, string])]} />
          <FooterCol title="Company" links={[['About', '/about'], ['Why NEXA', '/why-nexa'], ['Pricing', '/pricing'], ['Contact', '/contact'], ['Careers', '/careers'], ['Resources', '/resources'], ['FAQs', '/resources/faqs']]} />
        </div>
        <div className="border-t border-white/10">
          <div className="container-x flex flex-col gap-3 py-6 text-xs text-warm-300 md:flex-row md:items-center md:justify-between">
            <p className="max-w-2xl">{seed.AUDIT_EXCLUSION}</p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link href="/privacy" className="underline hover:text-gold">Privacy</Link>
              <Link href="/terms" className="underline hover:text-gold">Terms</Link>
              <span>© {new Date().getFullYear()} NEXA</span>
              <a href="#main" className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 hover:border-gold hover:text-gold"><ArrowUp size={12} aria-hidden />Back to top</a>
            </p>
          </div>
        </div>
      </footer>
      {wa && (
        <a href={wa} aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-4 py-3 text-sm font-semibold text-navy shadow-card transition-transform hover:scale-105"><MessageCircle size={18} aria-hidden />WhatsApp</a>
      )}
    </>
  );
}

function FooterCol({ title, links, more }: { title: string; links: [string, string][]; more?: [string, string] }) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-wide text-white">{title}</p>
      <span aria-hidden className="mt-2 block h-0.5 w-8 rounded bg-gold" />
      <ul className="mt-4 space-y-2 text-sm text-warm-300">
        {links.map(([l, h]) => <li key={h}><Link href={h} className="hover:text-gold">{l}</Link></li>)}
        {more && <li><Link href={more[1]} className="arrow-link inline-flex items-center gap-1 font-semibold text-gold">{more[0]}<ArrowRight size={13} aria-hidden /></Link></li>}
      </ul>
    </div>
  );
}
