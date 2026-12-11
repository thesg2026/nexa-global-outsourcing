import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { Staff } from './auth';
import { requireStaff } from './auth';

export const canEditContent = (s: Staff) => ['super_admin', 'director', 'content_manager', 'market_manager'].includes(s.role);
export const canPublish = (s: Staff) => s.role === 'super_admin' || s.role === 'director' || s.can_publish;
export const isSuper = (s: Staff) => s.role === 'super_admin';

/** Use at the top of every content server action. The database enforces the same rules through RLS; this gives a clean error first. */
export async function requireContentEditor() {
  const s = await requireStaff();
  if (!canEditContent(s)) redirect('/admin?error=forbidden');
  return s;
}
export async function requirePublisher() {
  const s = await requireStaff();
  if (!canPublish(s)) redirect('/admin?error=forbidden');
  return s;
}

/** Refresh every cached public page after a publish. Prior versions stay live until this runs. */
export function refreshPublicSite() { revalidatePath('/', 'layout'); }

export const fd = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
export const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
