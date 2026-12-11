import { NextResponse } from 'next/server';
import { requireStaff, isPrivileged, audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

// Approved fields only: no free-text message and no private notes. Directors and super admins only; every export is audit-logged.
const FIELDS = ['created_at', 'enquiry_type', 'client_type', 'market', 'services', 'plan', 'company', 'country', 'status', 'source_url', 'owner_id', 'next_follow_up'] as const;
const csv = (v: unknown) => {
  let s = Array.isArray(v) ? v.join('; ') : String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // neutralise spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const staff = await requireStaff();
  if (!isPrivileged(staff)) return new NextResponse('Forbidden', { status: 403 });
  const url = new URL(req.url);
  const sb = await sessionClient();
  let q = sb.from('leads').select(FIELDS.join(',')).order('created_at', { ascending: false }).limit(5000);
  for (const k of ['status', 'market'] as const) if (url.searchParams.get(k)) q = q.eq(k, url.searchParams.get(k)!);
  const { data } = await q;
  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  await audit(staff.id, 'export', 'leads', undefined, { rows: rows.length });
  const body = [FIELDS.join(','), ...rows.map((r) => FIELDS.map((f) => csv(r[f])).join(','))].join('\n');
  return new NextResponse(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="leads.csv"' } });
}
