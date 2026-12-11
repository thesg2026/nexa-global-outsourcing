import { redirect } from 'next/navigation';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Reached from an invitation or recovery email (via /auth/callback). Lets the person choose a password.
export default async function Reset({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const sb = await sessionClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/admin/login?error=link-expired');
  const { err } = await searchParams;

  async function setPassword(form: FormData) {
    'use server';
    const pw = String(form.get('password') ?? '');
    if (pw.length < 12 || pw !== String(form.get('confirm') ?? '')) redirect('/admin/reset?err=1');
    const sb = await sessionClient();
    const { error } = await sb.auth.updateUser({ password: pw });
    redirect(error ? '/admin/reset?err=1' : '/admin');
  }

  return (
    <form action={setPassword} className="card mx-auto mt-10 max-w-sm space-y-4">
      <h1 className="text-2xl">Choose a password</h1>
      {err && <p role="alert" className="text-sm text-red-700">Passwords must match and be at least 12 characters.</p>}
      <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" minLength={12} required autoComplete="new-password" className="input" /></div>
      <div><label className="label" htmlFor="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" minLength={12} required autoComplete="new-password" className="input" /></div>
      <button className="btn-gold w-full">Save password</button>
    </form>
  );
}
