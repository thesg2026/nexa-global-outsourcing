import { NextResponse } from 'next/server';
import { requireStaff, audit } from '@/lib/auth';
import { sessionClient, serviceClient } from '@/lib/supabase/server';

// Issues a 60-second signed URL, only after RLS confirms this staff member may see the application.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff();
  const { id } = await params;
  const sb = await sessionClient();
  const { data: app } = await sb.from('applications').select('id, cv_path').eq('id', id).maybeSingle(); // RLS scope check
  if (!app?.cv_path) return new NextResponse('Not found', { status: 404 });

  const signed = await serviceClient().storage.from('cvs').createSignedUrl(app.cv_path, 60);
  if (signed.error || !signed.data) return new NextResponse('Unavailable', { status: 502 });
  await audit(staff.id, 'cv_access', 'application', app.id); // no CV contents in the log
  return NextResponse.redirect(signed.data.signedUrl, 302);
}
