import { NextResponse } from 'next/server';
import { sessionClient } from '@/lib/supabase/server';

// Exchanges the emailed code (invitation or password recovery) for a session, then continues.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next') ?? '/admin';
  const safeNext = next.startsWith('/admin') ? next : '/admin'; // never redirect off-site
  if (code) {
    const sb = await sessionClient();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL('/admin/login?error=link-expired', url.origin));
  }
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
