import { redirect } from 'next/navigation';
import { sessionClient } from '@/lib/supabase/server';

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  async function signIn(form: FormData) {
    'use server';
    const sb = await sessionClient();
    const { error } = await sb.auth.signInWithPassword({ email: String(form.get('email')), password: String(form.get('password')) });
    if (error) redirect('/admin/login?error=invalid');
    redirect('/admin');
  }

  return (
    <form action={signIn} className="card mx-auto mt-16 max-w-sm space-y-4">
      <h1 className="text-2xl">Staff sign in</h1>
      {error && <p role="alert" className="text-sm text-red-700">{error === 'no-access' ? 'This account has no admin access.' : 'Email or password is incorrect.'}</p>}
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" autoComplete="username" /></div>
      <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required className="input" autoComplete="current-password" /></div>
      <button className="btn-gold w-full">Sign in</button>
    </form>
  );
}
