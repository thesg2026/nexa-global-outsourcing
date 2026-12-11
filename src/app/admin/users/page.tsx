import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff, audit } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/server';
import { fd } from '@/lib/admin';
import { SITE } from '@/lib/site';

export const dynamic = 'force-dynamic';
const ROLES = ['super_admin', 'director', 'content_manager', 'market_manager', 'recruiter'];

async function requireSuper() {
  const s = await requireStaff();
  if (s.role !== 'super_admin') redirect('/admin?error=forbidden');
  return s;
}

export default async function Users({ searchParams }: { searchParams: Promise<{ err?: string; ok?: string }> }) {
  const me = await requireSuper();
  const sp = await searchParams;
  const db = serviceClient();
  const { data: staff } = await db.from('staff_profiles').select('*').order('created_at');

  async function invite(form: FormData) {
    'use server';
    const s = await requireSuper();
    const email = fd(form, 'email').toLowerCase();
    const role = fd(form, 'role');
    if (!ROLES.includes(role)) return;
    const db = serviceClient();
    const { data, error } = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${SITE.url}/auth/callback?next=/admin/reset` });
    if (error || !data.user) redirect(`/admin/users?err=${encodeURIComponent(error?.message ?? 'invite failed')}`);
    await db.from('staff_profiles').insert({
      id: data.user.id, full_name: fd(form, 'full_name'), role,
      markets: fd(form, 'markets').split(',').map((x) => x.trim().toLowerCase()).filter((x) => ['au', 'uk', 'us'].includes(x)),
      can_publish: form.get('can_publish') === 'on', can_access_recruiting: form.get('can_access_recruiting') === 'on',
    });
    await audit(s.id, 'invite', 'staff', data.user.id, { role });
    redirect('/admin/users?ok=invited');
  }

  async function update(form: FormData) {
    'use server';
    const s = await requireSuper();
    const id = fd(form, 'id');
    const role = fd(form, 'role');
    if (!ROLES.includes(role)) return;
    // A super admin cannot demote themselves, so at least one super admin always remains.
    if (id === s.id && role !== 'super_admin') redirect('/admin/users?err=You+cannot+demote+yourself');
    const db = serviceClient();
    await db.from('staff_profiles').update({
      role, markets: fd(form, 'markets').split(',').map((x) => x.trim().toLowerCase()).filter((x) => ['au', 'uk', 'us'].includes(x)),
      can_publish: form.get('can_publish') === 'on', can_access_recruiting: form.get('can_access_recruiting') === 'on',
    }).eq('id', id);
    await audit(s.id, 'role_change', 'staff', id, { role });
    revalidatePath('/admin/users');
  }

  // Offboarding: deactivate the profile (RLS stops working immediately) and ban the auth user so no session can be refreshed.
  async function deactivate(form: FormData) {
    'use server';
    const s = await requireSuper();
    const id = fd(form, 'id');
    if (id === s.id) redirect('/admin/users?err=You+cannot+deactivate+yourself');
    const db = serviceClient();
    await db.from('staff_profiles').update({ active: false }).eq('id', id);
    await db.auth.admin.updateUserById(id, { ban_duration: '876000h' });
    await db.from('leads').update({ owner_id: null }).eq('owner_id', id); // return their leads to the unassigned queue
    await db.from('vacancies').update({ recruiter_id: null }).eq('recruiter_id', id);
    await audit(s.id, 'offboard', 'staff', id);
    revalidatePath('/admin/users');
  }

  async function reactivate(form: FormData) {
    'use server';
    const s = await requireSuper();
    const id = fd(form, 'id');
    const db = serviceClient();
    await db.auth.admin.updateUserById(id, { ban_duration: 'none' });
    await db.from('staff_profiles').update({ active: true }).eq('id', id);
    await audit(s.id, 'reactivate', 'staff', id);
    revalidatePath('/admin/users');
  }

  return (
    <>
      <h1 className="text-3xl">Users</h1>
      {sp.err && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">{sp.err}</p>}
      {sp.ok && <p role="status" className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800">Invitation sent.</p>}
      <div className="mt-6 space-y-3">
        {(staff ?? []).map((u) => (
          <div key={u.id} className={`card ${u.active ? '' : 'opacity-60'}`}>
            <form action={update} className="grid gap-3 md:grid-cols-6">
              <input type="hidden" name="id" value={u.id} />
              <div className="md:col-span-2"><p className="font-medium">{u.full_name}</p><p className="text-xs text-ink-soft">{u.active ? 'Active' : 'Deactivated'}</p></div>
              <select name="role" defaultValue={u.role} aria-label="Role" className="input">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
              <input name="markets" defaultValue={(u.markets as string[]).join(',')} aria-label="Markets (au,uk,us)" placeholder="au,uk,us" className="input" />
              <div className="flex flex-col gap-1 text-xs"><label><input type="checkbox" name="can_publish" defaultChecked={u.can_publish} /> Can publish</label><label><input type="checkbox" name="can_access_recruiting" defaultChecked={u.can_access_recruiting} /> Recruiting access</label></div>
              <button className="btn-outline !min-h-9">Save</button>
            </form>
            {u.id !== me.id && (u.active
              ? <form action={deactivate} className="mt-2"><input type="hidden" name="id" value={u.id} /><button className="text-sm underline">Offboard: deactivate and revoke access</button></form>
              : <form action={reactivate} className="mt-2"><input type="hidden" name="id" value={u.id} /><button className="text-sm underline">Reactivate</button></form>)}
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-2xl">Invite a staff member</h2>
      <form action={invite} className="card mt-3 grid gap-3 md:grid-cols-3">
        <div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" required className="input" /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></div>
        <div><label className="label" htmlFor="role">Role</label><select id="role" name="role" className="input">{ROLES.map((r) => <option key={r}>{r}</option>)}</select></div>
        <div><label className="label" htmlFor="markets">Markets (au, uk, us)</label><input id="markets" name="markets" className="input" /></div>
        <label className="flex items-end gap-2 text-sm"><input type="checkbox" name="can_publish" /> Can publish</label>
        <label className="flex items-end gap-2 text-sm"><input type="checkbox" name="can_access_recruiting" /> Recruiting access</label>
        <div><button className="btn-gold">Send invitation</button></div>
      </form>
    </>
  );
}
