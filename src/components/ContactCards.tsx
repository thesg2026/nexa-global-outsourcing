import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getContact } from '@/lib/data';
import { IconTile } from '@/components/icons';

/** Shows only the contact details NEXA has published in admin settings. */
export default async function ContactCards() {
  const c = await getContact();
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp.replace(/\D/g, '')}` : null;
  const items = [
    c.email && { icon: Mail, label: 'Email', value: c.email, href: `mailto:${c.email}` },
    c.phone_display && { icon: Phone, label: 'Phone', value: c.phone_display, href: undefined },
    wa && { icon: MessageCircle, label: 'WhatsApp', value: 'Chat on WhatsApp', href: wa },
    c.address && { icon: MapPin, label: 'Office', value: c.address, href: undefined },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];
  if (!items.length) return <p className="mt-8 rounded-card bg-gold-100 p-4 text-sm text-ink-soft">Contact details appear here once NEXA publishes them in settings. Until then, please use the quote form.</p>;
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {items.map((i) => (
        <li key={i.label} className="card lift group flex items-start gap-4">
          <IconTile icon={i.icon} />
          <div><p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{i.label}</p>
            {i.href ? <a className="font-medium text-navy underline" href={i.href} rel="noopener noreferrer">{i.value}</a> : <p className="font-medium text-navy">{i.value}</p>}</div>
        </li>
      ))}
    </ul>
  );
}
