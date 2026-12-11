import { redirect } from 'next/navigation';
import { sessionClient } from '@/lib/supabase/server';
import { SITE } from '@/lib/site';

const messages: Record<string, string> = {
  invalid: 'Email or password is incorrect.',
  'no-access': 'This account has no admin access.',
  'link-expired': 'That link has expired. Request a new one.',
};

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const { error, sent } = await searchParams;

  async function signIn(form: FormData) {
    'use server';
    const sb = await sessionClient();
    const { error } = await sb.auth.signInWithPassword({ email: String(form.get('email')), password: String(form.get('password')) });
    if (error) redirect('/admin/login?error=invalid');
    redirect('/admin');
  }

  async function forgot(form: FormData) {
    'use server';
    const sb = await sessionClient();
    // Same response whether or not the address exists, so the form cannot be used to discover staff emails.
    await sb.auth.resetPasswordForEmail(String(form.get('email')), { redirectTo: `${SITE.url}/auth/callback?next=/admin/reset` });
    redirect('/admin/login?sent=1');
  }

  return (
    <div className="mx-auto mt-16 max-w-sm space-y-8">
      <form action={signIn} className="card space-y-4">
        <h1 className="text-2xl">Staff sign in</h1>
        {error && <p role="alert" className="text-sm text-red-700">{messages[error] ?? 'Sign in failed.'}</p>}
        {sent && <p role="status" className="text-sm text-green-800">If that address belongs to a staff account, a reset link is on its way.</p>}
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" autoComplete="username" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required className="input" autoComplete="current-password" /></div>
        <button className="btn-gold w-full">Sign in</button>
      </form>
      <form action={forgot} className="card space-y-3">
        <h2 className="text-lg">Forgot your password?</h2>
        <div><label className="label" htmlFor="fe">Email</label><input id="fe" name="email" type="email" required className="input" /></div>
        <button className="btn-outline w-full">Email me a reset link</button>
      </form>
    </div>
  );
}
