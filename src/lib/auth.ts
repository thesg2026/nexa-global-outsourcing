import { redirect } from 'next/navigation';
import { sessionClient, serviceClient } from './supabase/server';

export type Staff = {
  id: string; full_name: string;
  role: 'super_admin' | 'director' | 'content_manager' | 'market_manager' | 'recruiter';
  markets: string[]; can_publish: boolean; can_access_recruiting: boolean;
};

/** Returns the active staff member or redirects to sign-in. Call at the top of every admin page and server action. */
export async function requireStaff(): Promise<Staff> {
  const sb = await sessionClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data } = await sb.from('staff_profiles')
    .select('id, full_name, role, markets, can_publish, can_access_recruiting, active')
    .eq('id', user.id).maybeSingle();
  if (!data || !data.active) redirect('/admin/login?error=no-access');
  return data as Staff;
}

export const isPrivileged = (s: Staff) => s.role === 'super_admin' || s.role === 'director';
export const canSeeLeads = (s: Staff) => s.role !== 'recruiter';
export const canSeeRecruiting = (s: Staff) =>
  s.role === 'super_admin' || s.role === 'recruiter' || (s.role === 'director' && s.can_access_recruiting);

export async function audit(actor: string | null, action: string, targetType: string, targetId?: string, detail: Record<string, unknown> = {}) {
  await serviceClient().from('audit_log').insert({ actor_id: actor, action, target_type: targetType, target_id: targetId ?? null, detail });
}
