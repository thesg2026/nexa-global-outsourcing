export const SITE = {
  name: 'NEXA',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nexa.com.np',
  historyLine: 'Serving clients since 2020',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '',
};

export const whatsappHref = () => (SITE.whatsapp ? `https://wa.me/${SITE.whatsapp.replace(/\D/g, '')}` : null);

/** Quote-link builder: preselects client type, service, market or plan in the enquiry form. */
export function quoteHref(p: { type?: 'quote' | 'partnership'; client?: 'business' | 'accounting_firm'; service?: string; market?: string; plan?: string } = {}) {
  const q = new URLSearchParams();
  if (p.type) q.set('type', p.type);
  if (p.client) q.set('client', p.client);
  if (p.service) q.set('service', p.service);
  if (p.market) q.set('market', p.market);
  if (p.plan) q.set('plan', p.plan);
  const s = q.toString();
  return s ? `/request-a-quote?${s}` : '/request-a-quote';
}
