import { NextResponse } from 'next/server';
import { sessionClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const sb = await sessionClient();
  await sb.auth.signOut();
  return NextResponse.redirect(new URL('/admin/login', req.url), 303);
}
