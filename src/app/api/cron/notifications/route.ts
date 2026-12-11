import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase/server';
import { renderEmail, sendEmail } from '@/lib/email';

export const runtime = 'nodejs';
const MAX_ATTEMPTS = 6;

// Vercel Cron sends "Authorization: Bearer $CRON_SECRET".
export async function GET(req: Request) {
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return new NextResponse('Unauthorized', { status: 401 });
  const db = serviceClient();
  const { data: due } = await db.from('notifications').select('*')
    .in('status', ['queued', 'failed']).lte('next_attempt_at', new Date().toISOString()).order('created_at').limit(25);

  let sent = 0, failed = 0;
  for (const n of due ?? []) {
    try {
      const mail = renderEmail(n.kind, n.payload);
      await sendEmail(n.recipient, mail.subject, mail.text);
      await db.from('notifications').update({ status: 'sent', sent_at: new Date().toISOString(), attempts: n.attempts + 1, last_error: null }).eq('id', n.id);
      sent++;
    } catch (e) {
      const attempts = n.attempts + 1;
      const backoffMin = Math.min(2 ** attempts, 240);
      await db.from('notifications').update({
        status: attempts >= MAX_ATTEMPTS ? 'dead' : 'failed', attempts,
        last_error: String((e as Error).message).slice(0, 300),
        next_attempt_at: new Date(Date.now() + backoffMin * 60_000).toISOString(),
      }).eq('id', n.id);
      failed++;
    }
  }
  return NextResponse.json({ sent, failed });
}
