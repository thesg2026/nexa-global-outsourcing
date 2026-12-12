import Link from 'next/link';
import { sessionClient } from '@/lib/supabase/server';

export default async function AdminNav() {
  const sb = await sessionClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: s } = await sb.from('staff_profiles').select('role, can_access_recruiting, active').eq('id', user.id).maybeSingle();
  if (!s?.active) return null;
  const editor = ['super_admin', 'director', 'content_manager', 'market_manager'].includes(s.role);
  const sales = s.role !== 'recruiter' && s.role !== 'content_manager';
  const recruiting = s.role === 'super_admin' || s.role === 'recruiter' || (s.role === 'director' && s.can_access_recruiting);
  const items: [string, string][] = [['Dashboard', '/admin']];
  if (sales) items.push(['Leads', '/admin/leads'], ['Messages', '/admin/messages']);
  if (recruiting) items.push(['Vacancies', '/admin/vacancies'], ['Applications', '/admin/applications']);
  if (editor) items.push(['Pages', '/admin/pages'], ['Services & pricing', '/admin/services'], ['Industries & markets', '/admin/industries'], ['Resources & proof', '/admin/resources'], ['FAQs', '/admin/faqs'], ['Media', '/admin/media'], ['Navigation', '/admin/navigation'], ['Redirects', '/admin/redirects'], ['Settings', '/admin/settings']);
  if (s.role === 'super_admin') items.push(['Users', '/admin/users'], ['Activity', '/admin/activity']);
  return (
    <nav aria-label="Admin" className="container-x flex flex-wrap items-center gap-x-4 gap-y-1 pb-3 text-sm">
      {items.map(([l, h]) => <Link key={h} href={h} className="rounded py-1 hover:text-gold">{l}</Link>)}
      <form action="/admin/logout" method="post" className="ml-auto"><button className="underline">Sign out</button></form>
    </nav>
  );
}
