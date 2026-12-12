import Link from 'next/link';
import { Menu, LogOut } from 'lucide-react';
import { sessionClient } from '@/lib/supabase/server';
import AdminLink from '@/components/AdminLink';

type Entry = [label: string, href: string, icon: string];

/** Admin shell: sidebar on large screens, a collapsible menu on small ones. Plain wrapper when nobody is signed in (login pages). */
export default async function AdminShell({ children }: { children: React.ReactNode }) {
  const sb = await sessionClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: s } = user ? await sb.from('staff_profiles').select('full_name, role, can_access_recruiting, active').eq('id', user.id).maybeSingle() : { data: null };
  if (!user || !s?.active) {
    return <div className="mx-auto w-full max-w-md px-5 py-12">{children}</div>;
  }
  const editor = ['super_admin', 'director', 'content_manager', 'market_manager'].includes(s.role);
  const sales = s.role !== 'recruiter' && s.role !== 'content_manager';
  const recruiting = s.role === 'super_admin' || s.role === 'recruiter' || (s.role === 'director' && s.can_access_recruiting);
  const groups: { title: string; items: Entry[] }[] = [{ title: 'Overview', items: [['Dashboard', '/admin', 'dashboard']] }];
  if (sales) groups.push({ title: 'Sales', items: [['Leads', '/admin/leads', 'leads'], ['Messages', '/admin/messages', 'messages']] });
  if (recruiting) groups.push({ title: 'Recruiting', items: [['Vacancies', '/admin/vacancies', 'vacancies'], ['Applications', '/admin/applications', 'applications']] });
  if (editor) groups.push({ title: 'Content', items: [['Pages', '/admin/pages', 'pages'], ['Services & pricing', '/admin/services', 'services'], ['Industries & markets', '/admin/industries', 'industries'], ['Resources & proof', '/admin/resources', 'resources'], ['FAQs', '/admin/faqs', 'faqs'], ['Media', '/admin/media', 'media'], ['Navigation', '/admin/navigation', 'navigation'], ['Redirects', '/admin/redirects', 'redirects']] });
  const site: Entry[] = [];
  if (editor) site.push(['Settings', '/admin/settings', 'settings']);
  site.push(['Security (MFA)', '/admin/security', 'security']);
  if (s.role === 'super_admin') site.push(['Users', '/admin/users', 'users'], ['Activity', '/admin/activity', 'activity']);
  groups.push({ title: 'Site', items: site });

  const nav = (
    <nav aria-label="Admin" className="space-y-5">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-warm-300/70">{g.title}</p>
          <ul className="mt-1 space-y-0.5">{g.items.map(([l, h, i]) => <li key={h}><AdminLink href={h} label={l} icon={i} /></li>)}</ul>
        </div>
      ))}
    </nav>
  );
  const who = (
    <div className="border-t border-white/10 pt-4 text-sm text-warm-300">
      <p className="font-medium text-white">{s.full_name}</p>
      <p className="text-xs capitalize">{s.role.replace('_', ' ')}</p>
      <div className="mt-3 flex items-center gap-3 text-xs">
        <Link href="/" className="underline hover:text-gold" target="_blank">View site</Link>
        <form action="/admin/logout" method="post"><button className="inline-flex items-center gap-1 underline hover:text-gold"><LogOut size={12} aria-hidden />Sign out</button></form>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden bg-navy p-4 text-white lg:flex lg:flex-col lg:justify-between lg:gap-6 lg:overflow-y-auto lg:sticky lg:top-0 lg:h-screen">
        <div>
          <Link href="/admin" className="mb-6 flex items-center gap-2 px-1"><span aria-hidden className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gold font-serif font-semibold text-navy">N</span><span className="font-serif text-lg">NEXA Admin</span></Link>
          {nav}
        </div>
        {who}
      </aside>
      <div className="min-w-0">
        <details className="bg-navy text-white lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5"><span className="font-serif text-lg">NEXA Admin</span><Menu aria-hidden /><span className="sr-only">Menu</span></summary>
          <div className="space-y-5 px-4 pb-5">{nav}{who}</div>
        </details>
        <main className="mx-auto w-full max-w-6xl px-5 py-8">{children}</main>
      </div>
    </div>
  );
}
