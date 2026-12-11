import Link from 'next/link';
import { requireStaff, canSeeLeads, canSeeRecruiting } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const staff = await requireStaff();
  const sb = await sessionClient(); // RLS limits every count to what this user may see
  const count = async (table: string, f: (q: any) => any) => (await f(sb.from(table).select('id', { count: 'exact', head: true }))).count ?? 0;

  const cards: { label: string; value: number; href: string }[] = [];
  if (canSeeLeads(staff)) {
    cards.push({ label: 'New enquiries', value: await count('leads', (q) => q.eq('status', 'new')), href: '/admin/leads?status=new' });
    cards.push({ label: 'Follow-ups overdue', value: await count('leads', (q) => q.lt('next_follow_up', new Date().toISOString().slice(0, 10)).not('status', 'in', '(won,lost,spam)')), href: '/admin/leads?overdue=1' });
  }
  if (canSeeRecruiting(staff)) {
    cards.push({ label: 'New applications', value: await count('applications', (q) => q.eq('stage', 'new').eq('cv_confirmed', true)), href: '/admin/applications?stage=new' });
    cards.push({ label: 'Published vacancies', value: await count('vacancies', (q) => q.eq('status', 'published')), href: '/admin/applications' });
  }
  return (
    <>
      <h1 className="text-3xl">Welcome, {staff.full_name}</h1>
      {cards.length === 0 && <p className="mt-4 text-ink-soft">No modules are assigned to your role yet.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => <Link key={c.label} href={c.href} className="card"><p className="text-3xl font-semibold text-navy">{c.value}</p><p className="text-sm text-ink-soft">{c.label}</p></Link>)}
      </div>
    </>
  );
}
