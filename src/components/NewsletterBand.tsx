import { Mail, BellRing, FileText } from 'lucide-react';
import SubscribeForm from '@/components/SubscribeForm';

/** Newsletter sign-up band. Sign-ups save to Supabase as "pending" until an email provider is connected. */
export default function NewsletterBand() {
  return (
    <section aria-labelledby="nl-h" className="bg-gradient-to-br from-gold-100 via-warm to-white py-10 md:py-14">
      <div className="container-x grid items-center gap-8 lg:grid-cols-2">
        <div>
          <span aria-hidden className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold"><Mail size={22} /></span>
          <h2 id="nl-h" className="mt-4 text-3xl">Subscribe to our newsletter</h2>
          <p className="mt-2 max-w-xl text-ink-soft">Occasional updates from NEXA: finance operations tips, changes that affect Australian, UK and US businesses, and new services. No spam, and you can unsubscribe at any time.</p>
          <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
            <li className="flex items-center gap-2"><FileText size={16} aria-hidden className="text-gold-600" />Practical guides and checklists</li>
            <li className="flex items-center gap-2"><BellRing size={16} aria-hidden className="text-gold-600" />Updates by market: AU, UK, US</li>
          </ul>
        </div>
        <div className="rounded-card bg-navy p-6 shadow-card"><SubscribeForm /></div>
      </div>
    </section>
  );
}
