import Link from 'next/link';
import { Inbox, Clock, FileUser, Briefcase, MessageSquare, FileText, Tag, Factory, CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { requireStaff, canSeeLeads, canSeeRecruiting } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const staff = await requireStaff();
  const sb = await sessionClient(); // RLS limits every count and list to what this user may see
  const count = async (table: string, f: (q: any) => any = (q) => q) => (await f(sb.from(table).select('id', { count: 'exact', head: true }))).count ?? 0;
  const today = new Date().toISOString().slice(0, 10);
  const editor = ['super_admin', 'director', 'content_manager', 'market_manager'].includes(staff.role);

  const cards: { label: string; value: number; href: string; icon: LucideIcon }[] = [];
  if (canSeeLeads(staff)) {
    cards.push({ label: 'New enquiries', value: await count('leads', (q) => q.eq('status', 'new')), href: '/admin/leads?status=new', icon: Inbox });
    cards.push({ label: 'Follow-ups overdue', value: await count('leads', (q) => q.lt('next_follow_up', today).not('status', 'in', '(won,lost,spam)')), href: '/admin/leads', icon: Clock });
    cards.push({ label: 'New messages', value: await count('contact_messages', (q) => q.eq('status', 'new')), href: '/admin/messages', icon: MessageSquare });
  }
  if (canSeeRecruiting(staff)) {
    cards.push({ label: 'New applications', value: await count('applications', (q) => q.eq('stage', 'new').eq('cv_confirmed', true)), href: '/admin/applications?stage=new', icon: FileUser });
    cards.push({ label: 'Published vacancies', value: await count('vacancies', (q) => q.eq('status', 'published')), href: '/admin/vacancies', icon: Briefcase });
  }

  const recentLeads = canSeeLeads(staff) ? (await sb.from('leads').select('id, created_at, name, company, market, enquiry_type, status').order('created_at', { ascending: false }).limit(5)).data ?? [] : [];
  const recentApps = canSeeRecruiting(staff) ? (await sb.from('applications').select('id, created_at, full_name, stage').eq('cv_confirmed', true).order('created_at', { ascending: false }).limit(5)).data ?? [] : [];

  // Publishing status: what is live on the public site and what is still a draft.
  const content = editor ? [
    { label: 'Services', icon: Tag, href: '/admin/services', live: await count('services', (q) => q.eq('status', 'published')), total: await count('services') },
    { label: 'Industries', icon: Factory, href: '/admin/industries', live: await count('industries', (q) => q.eq('status', 'published')), total: await count('industries') },
    { label: 'Pages', icon: FileText, href: '/admin/pages', live: await count('content_pages', (q) => q.eq('status', 'published')), total: await count('content_pages') },
  ] : [];
  const setup = editor ? [
    { label: 'Publish your services', done: (content[0]?.live ?? 0) > 0, href: '/admin/services' },
    { label: 'Add approved prices (rates)', done: (await count('rates', (q) => q.not('approved_at', 'is', null))) > 0, href: '/admin/services' },
    { label: 'Publish industries and markets', done: (content[1]?.live ?? 0) > 0, href: '/admin/industries' },
    { label: 'Publish key pages (About, Contact, Privacy, Terms)', done: (content[2]?.live ?? 0) > 0, href: '/admin/pages' },
    { label: 'Set contact details in Settings', done: (await count('site_settings')) > 0, href: '/admin/settings' },
  ] : [];

  return (
    <>
      <h1 className="text-3xl">Welcome, {staff.full_name}</h1>
      <p className="mt-1 text-sm text-ink-soft">Here is what needs attention today.</p>
      {cards.length === 0 && <p className="mt-4 text-ink-soft">No modules are assigned to your role yet.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="card lift group flex items-center gap-3">
            <span aria-hidden className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-600 transition-colors group-hover:bg-gold group-hover:text-navy"><c.icon size={20} /></span>
            <span><span className="block text-2xl font-semibold text-navy">{c.value}</span><span className="block text-xs text-ink-soft">{c.label}</span></span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {recentLeads.length > 0 || canSeeLeads(staff) ? (
          <section className="card" aria-labelledby="rl">
            <div className="flex items-center justify-between"><h2 id="rl" className="text-xl">Latest enquiries</h2><Link href="/admin/leads" className="inline-flex items-center gap-1 text-sm font-semibold underline">All <ArrowRight size={14} aria-hidden /></Link></div>
            <ul className="mt-3 divide-y divide-warm-300 text-sm">
              {recentLeads.length === 0 && <li className="py-3 text-ink-soft">No enquiries yet.</li>}
              {recentLeads.map((l) => (<li key={l.id} className="flex items-center justify-between gap-3 py-2.5"><span><Link className="font-medium text-navy underline" href={`/admin/leads/${l.id}`}>{l.name}</Link><span className="text-ink-soft">, {l.company} · {l.market.toUpperCase()} · {l.enquiry_type}</span></span><span className="shrink-0 rounded-full bg-gold-100 px-2 py-0.5 text-xs">{l.status}</span></li>))}
            </ul>
          </section>
        ) : null}
        {canSeeRecruiting(staff) && (
          <section className="card" aria-labelledby="ra">
            <div className="flex items-center justify-between"><h2 id="ra" className="text-xl">Latest applications</h2><Link href="/admin/applications" className="inline-flex items-center gap-1 text-sm font-semibold underline">All <ArrowRight size={14} aria-hidden /></Link></div>
            <ul className="mt-3 divide-y divide-warm-300 text-sm">
              {recentApps.length === 0 && <li className="py-3 text-ink-soft">No applications yet.</li>}
              {recentApps.map((a) => (<li key={a.id} className="flex items-center justify-between gap-3 py-2.5"><Link className="font-medium text-navy underline" href={`/admin/applications/${a.id}`}>{a.full_name}</Link><span className="shrink-0 rounded-full bg-gold-100 px-2 py-0.5 text-xs">{a.stage}</span></li>))}
            </ul>
          </section>
        )}
        {editor && (
          <section className="card" aria-labelledby="pub">
            <h2 id="pub" className="text-xl">Publishing status</h2>
            <p className="mt-1 text-sm text-ink-soft">Nothing is public until it is published. Drafts stay hidden.</p>
            <ul className="mt-3 space-y-3">
              {content.map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className="flex items-center justify-between text-sm"><span className="inline-flex items-center gap-2 font-medium text-navy"><c.icon size={16} aria-hidden className="text-gold-600" />{c.label}</span><span className="text-ink-soft">{c.live} of {c.total} live</span></Link>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-warm-300" role="progressbar" aria-valuemin={0} aria-valuemax={c.total} aria-valuenow={c.live} aria-label={`${c.label} published`}><div className="h-full rounded-full bg-gold" style={{ width: `${c.total ? Math.round((c.live / c.total) * 100) : 0}%` }} /></div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {editor && (
          <section className="card" aria-labelledby="chk">
            <h2 id="chk" className="text-xl">Before you go live</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {setup.map((s) => (<li key={s.label}><Link href={s.href} className="flex items-start gap-2 hover:underline">{s.done ? <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-green-700" /> : <Circle size={18} aria-hidden className="mt-0.5 shrink-0 text-ink-soft" />}<span className={s.done ? 'text-ink-soft line-through' : 'text-navy'}>{s.label}</span></Link></li>))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
