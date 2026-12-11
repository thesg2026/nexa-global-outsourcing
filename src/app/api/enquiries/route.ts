import { NextResponse } from 'next/server';
import { enquirySchema } from '@/lib/validation';
import { passesChallenge } from '@/lib/abuse';
import { serviceClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let json: unknown;
  try { json = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }

  const parsed = enquirySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  const v = parsed.data;

  // Honeypot: pretend success so bots learn nothing.
  if (v.website) return NextResponse.json({ ok: true });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (!(await passesChallenge(v.turnstile_token, ip))) {
    return NextResponse.json({ error: 'Challenge failed' }, { status: 400 });
  }

  const db = serviceClient();

  // Idempotent: a retry with the same submission_id returns the saved record, never a duplicate.
  const existing = await db.from('leads').select('id').eq('submission_id', v.submission_id).maybeSingle();
  if (existing.data) return NextResponse.json({ ok: true, reference: existing.data.id.slice(0, 8).toUpperCase() });

  const { turnstile_token: _t, website: _w, ...row } = v;
  const { data, error } = await db.from('leads').insert({
    ...row,
    desired_start: row.desired_start || null,
    campaign: row.campaign ?? {},
  }).select('id').single();

  if (error) {
    if (error.code === '23505') { // concurrent retry won the race
      const again = await db.from('leads').select('id').eq('submission_id', v.submission_id).single();
      if (again.data) return NextResponse.json({ ok: true, reference: again.data.id.slice(0, 8).toUpperCase() });
    }
    return NextResponse.json({ error: 'Could not save your enquiry. Please try again or email us.' }, { status: 500 });
  }

  // Only now is the lead durable. Queue email separately; a provider outage must not lose the lead.
  const { data: market } = v.market !== 'other'
    ? await db.from('markets').select('contact_email').eq('slug', v.market).maybeSingle()
    : { data: null };
  const staffTo = market?.contact_email || process.env.SALES_INBOX_EMAIL;
  const jobs = [{ kind: 'lead_ack', recipient: v.email, payload: { name: v.name, ref: data.id.slice(0, 8).toUpperCase() } }];
  if (staffTo) jobs.push({ kind: 'lead_staff', recipient: staffTo, payload: { lead_id: data.id, type: v.enquiry_type, market: v.market } });
  await db.from('notifications').insert(jobs);

  return NextResponse.json({ ok: true, reference: data.id.slice(0, 8).toUpperCase() });
}
