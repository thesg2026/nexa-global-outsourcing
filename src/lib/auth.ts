import { redirect } from 'next/navigation';
import { sessionClient, serviceClient } from './supabase/server';

export type Staff = {
  id: string; full_name: string;
  role: 'super_admin' | 'director' | 'content_manager' | 'market_manager' | 'recruiter';
  markets: string[]; can_publish: boolean; can_access_recruiting: boolean;
};

const PRIVILEGED = ['super_admin', 'director'];

/**
 * Returns the active staff member or redirects to sign-in.
 * Privileged roles (and anyone who can publish) must have completed MFA (aal2) for this session.
 * Call at the top of every admin page and server action.
 */
export async function requireStaff(opts: { skipMfa?: boolean } = {}): Promise<Staff> {
  const sb = await sessionClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data } = await sb.from('staff_profiles')
    .select('id, full_name, role, markets, can_publish, can_access_recruiting, active')
    .eq('id', user.id).maybeSingle();
  if (!data || !data.active) redirect('/admin/login?error=no-access');

  if (!opts.skipMfa && (PRIVILEGED.includes(data.role) || data.can_publish)) {
    const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel !== 'aal2') redirect('/admin/security');
  }
  return data as Staff;
}

export const isPrivileged = (s: Staff) => PRIVILEGED.includes(s.role);
export const canSeeLeads = (s: Staff) => s.role !== 'recruiter';
export const canSeeRecruiting = (s: Staff) =>
  s.role === 'super_admin' || s.role === 'recruiter' || (s.role === 'director' && s.can_access_recruiting);

export async function audit(actor: string | null, action: string, targetType: string, targetId?: string, detail: Record<string, unknown> = {}) {
  await serviceClient().from('audit_log').insert({ actor_id: actor, action, target_type: targetType, target_id: targetId ?? null, detail });
}
