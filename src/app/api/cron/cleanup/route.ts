import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

// Removes orphaned CV uploads/records whose confirmation never completed (older than 24h).
// Retention-based deletion of expired applications is a separate, authorised admin action
// (retention period to be approved by NEXA); it is intentionally not automated here.
export async function GET(req: Request) {
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return new NextResponse('Unauthorized', { status: 401 });
  const db = serviceClient();
  const cutoff = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { data } = await db.from('applications').select('id, cv_path').eq('cv_confirmed', false).lt('created_at', cutoff).limit(100);
  const paths = (data ?? []).map((a) => a.cv_path).filter(Boolean) as string[];
  if (paths.length) await db.storage.from('cvs').remove(paths);
  if (data?.length) await db.from('applications').delete().in('id', data.map((a) => a.id));
  return NextResponse.json({ removed: data?.length ?? 0 });
}
