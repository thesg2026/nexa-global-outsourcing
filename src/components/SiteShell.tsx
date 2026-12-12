import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUp, Mail, MapPin, Phone, MessageCircle, ShieldCheck, Linkedin, Facebook, Instagram, Twitter, Briefcase } from 'lucide-react';
import Header from './Header';
import SubscribeForm from './SubscribeForm';
import ChatWidget from './ChatWidget';
import { socialAsset } from '@/lib/social';
import { getFaqs } from '@/lib/resources';
import { faqGroups } from '@/content/details';
import { getServices, getContact, getNav, seed } from '@/lib/data';
import { SITE, quoteHref } from '@/lib/site';
import { images, type Img } from '@/content/images';

export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const services = await getServices();
  const core = services.filter((s) => s.kind === 'core');
  const pages = new Map<string, string>();
  services.filter((s) => s.kind === 'workstream').forEach((s) => pages.set(s.page, seed.workstreamPages[s.page] ?? s.page));
  const grouped = Object.entries(seed.industryGroups);

  const bySlug = (slugs: string[]) => slugs.map((sl) => core.find((c) => c.slug === sl)).filter((c): c is NonNullable<typeof c> => !!c);
  const placed = new Set<string>();
  const col = (title: string, slugs: string[]) => { const items = bySlug(slugs); items.forEach((c) => placed.add(c.slug)); return { title, kind: 'service' as const, items: items.map((c) => ({ label: c.name, href: `/services/${c.slug}`, desc: c.summary })) }; };
  const serviceColumns = [
    col('Bookkeeping and accounts', ['monthly-bookkeeping', 'reconciliations', 'catch-up-cleanup-migrations', 'accounts-payable', 'accounts-receivable']),
    col('Close and reporting', ['payroll-support', 'month-end-year-end', 'financial-reporting', 'budgeting-cash-flow']),
    { title: 'Advisory and systems', kind: 'service' as const, items: core.filter((c) => !placed.has(c.slug)).map((c) => ({ label: c.name, href: `/services/${c.slug}`, desc: c.summary })) },
    { title: 'Specialist workstreams', kind: 'service' as const, items: [...pages].map(([slug, label]) => ({ label, href: `/services/${slug}` })) },
  ];
  const nav = await getNav();
  const base: React.ComponentProps<typeof Header>['groups'] = [
    { label: 'Services', icon: 'services', href: '/services', columns: serviceColumns },
    { label: 'Who We Help', icon: 'who', href: '/who-we-help/accounting-firms', columns: [
      { title: 'Accounting firms', kind: 'audience', items: [
        { label: 'White-label delivery', href: '/who-we-help/accounting-firms' },
        { label: 'Dedicated teams', href: '/services/white-label-dedicated-teams' },
        { label: 'Overflow and seasonal capacity', href: '/who-we-help/accounting-firms' },
        { label: 'Compare engagement models', href: '/pricing#models' },
      ] },
      { title: 'Businesses', kind: 'audience', items: [
        { label: 'Outsourced finance operations', href: '/who-we-help/businesses' },
        { label: 'Monthly bookkeeping', href: '/services/monthly-bookkeeping' },
        { label: 'Fractional controller or CFO', href: '/services/virtual-controller-cfo' },
        { label: 'Catch-up and cleanup', href: '/services/catch-up-cleanup-migrations' },
      ] },
      { title: 'Getting started', kind: 'service', items: [
        { label: 'Request a quote', href: '/request-a-quote' },
        { label: 'Talk to us', href: '/contact' },
        { label: 'Frequently asked questions', href: '/resources/faqs' },
        { label: 'Pricing', href: '/pricing' },
      ] },
    ] },
    { label: 'Industries', icon: 'industries', href: '/industries', columns: grouped.slice(0, 6).map(([g, title]) => ({
      title, kind: 'industry' as const, items: seed.industries.filter((i) => i.group === g).map((i) => ({ label: i.name, href: `/industries/${i.slug}` })),
    })).slice(0, 4) },
    { label: 'Markets', icon: 'markets', href: '/markets', columns: [
      ...seed.markets.map((m) => ({ title: m.name, kind: 'market' as const, items: [
        { label: `NEXA for ${m.name}`, href: `/markets/${m.path}` },
        { label: 'Get a quote', href: `/request-a-quote?market=${m.slug}` },
        { label: 'Request a callback', href: '/contact' },
        { label: 'FAQs', href: '/resources/faqs' },
      ] })),
      { title: 'Delivered from Nepal', kind: 'service' as const, items: [
        { label: 'About NEXA', href: '/about' },
        { label: 'Why NEXA', href: '/why-nexa' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ] },
    ] },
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
  const dbFaqs = await getFaqs();
  const chatFaqs = dbFaqs.length ? dbFaqs.map((f) => ({ q: f.question, a: f.answer, group: f.scope === 'global' ? 'General' : String(f.scope) })) : faqGroups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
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
            <Link href="/" className="inline-block" aria-label="NEXA Advisory and Consulting, home">
              <Image src="/images/nexa-logos/Banner_White.png" alt="NEXA Advisory and Consulting" width={3780} height={849} sizes="200px" className="h-11 w-auto" />
            </Link>
            <p className="mt-3 max-w-xs text-sm text-warm-300">Outsourced accounting and finance, delivered from Nepal for businesses and accounting firms in Australia, the UK and the US.</p>
            <ul className="mt-5 space-y-2 text-sm text-warm-300">
              {contact.email && <li className="flex items-center gap-2"><Mail size={15} aria-hidden className="text-gold" /><a className="hover:text-gold" href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              {contact.phone_display && <li className="flex items-center gap-2"><Phone size={15} aria-hidden className="text-gold" />{contact.phone_display}</li>}
              {wa && <li className="flex items-center gap-2">{socialAsset('whatsapp') ? <Image src={socialAsset('whatsapp')!} alt="" width={15} height={15} className="h-[15px] w-[15px]" /> : <MessageCircle size={15} aria-hidden className="text-gold" />}<a className="hover:text-gold" href={wa} rel="noopener noreferrer">WhatsApp</a></li>}
              {contact.address && <li className="flex items-start gap-2"><MapPin size={15} aria-hidden className="mt-0.5 shrink-0 text-gold" />{contact.address}</li>}
            </ul>
            <div className="mt-6 max-w-xs"><SubscribeForm /></div>
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-2">
                {socials.map((k) => { const I = SOCIAL[k]; const asset = socialAsset(k); const label = k === 'x' ? 'X' : k[0].toUpperCase() + k.slice(1); return (
                  <li key={k}><a href={contact[k]} rel="noopener noreferrer" target="_blank" aria-label={`NEXA on ${label}`} className="inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/5 text-warm-300 transition-transform hover:scale-110 hover:border-gold">
                    {asset ? <Image src={asset} alt="" width={44} height={44} className="h-full w-full object-contain" /> : <I size={18} aria-hidden />}
                  </a></li>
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
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat with NEXA on WhatsApp" className="fixed bottom-[4.75rem] right-3 z-40 inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#25D366] text-white shadow-card transition-transform hover:scale-105 sm:right-5">
          {socialAsset('whatsapp') ? <Image src={socialAsset('whatsapp')!} alt="" width={56} height={56} className="h-full w-full object-contain" /> : <MessageCircle size={26} aria-hidden />}
        </a>
      )}
      <ChatWidget faqs={chatFaqs} whatsapp={wa} waIcon={socialAsset('whatsapp')} email={contact.email ?? null} />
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
