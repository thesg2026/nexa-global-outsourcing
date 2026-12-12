import { NextResponse } from 'next/server';
import { subscribeSchema } from '@/lib/validation';
import { passesChallenge } from '@/lib/abuse';
import { serviceClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let json: unknown;
  try { json = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const parsed = subscribeSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  const v = parsed.data;
  if (v.website) return NextResponse.json({ ok: true });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (!(await passesChallenge(v.turnstile_token, ip))) return NextResponse.json({ error: 'Challenge failed' }, { status: 400 });

  const db = serviceClient();
  const { error } = await db.from('subscribers').insert({ email: v.email.toLowerCase(), market: v.market, source_url: v.source_url ?? null });
  // A repeat sign-up is not an error and must not reveal whether the address is already on the list.
  if (error && error.code !== '23505') return NextResponse.json({ error: 'Could not subscribe. Please try again.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
