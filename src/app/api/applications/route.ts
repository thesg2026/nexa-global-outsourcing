import { NextResponse } from 'next/server';
import { applicationFieldsSchema, CV_MAX_BYTES, looksLikePdf } from '@/lib/validation';
import { passesChallenge } from '@/lib/abuse';
import { serviceClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

  const slug = String(form.get('vacancy') ?? '');
  const parsed = applicationFieldsSchema.safeParse({
    submission_id: form.get('submission_id'),
    full_name: form.get('full_name'),
    email: form.get('email'),
    phone: form.get('phone') || undefined,
    location: form.get('location') || undefined,
    years_experience: form.get('years_experience') || undefined,
    links: form.getAll('links').map(String).filter(Boolean),
    consent: form.get('consent'),
    website: form.get('website') || undefined,
    turnstile_token: form.get('turnstile_token') || undefined,
  });
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  const v = parsed.data;
  if (v.website) return NextResponse.json({ ok: true });
  if (!(await passesChallenge(v.turnstile_token, req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()))) {
    return NextResponse.json({ error: 'Challenge failed' }, { status: 400 });
  }

  const db = serviceClient();

  // Safe retry: same submission_id returns the same reference.
  const prior = await db.from('applications').select('reference, cv_confirmed').eq('submission_id', v.submission_id).maybeSingle();
  if (prior.data?.cv_confirmed) return NextResponse.json({ ok: true, reference: prior.data.reference });

  // Open/closed rule is enforced here, not only in the UI.
  const { data: vac } = await db.from('vacancies').select('*').eq('slug', slug).maybeSingle();
  const now = new Date();
  const open = vac && vac.status === 'published' && (!vac.opens_at || new Date(vac.opens_at) <= now) && (!vac.closes_at || new Date(vac.closes_at) > now);
  if (!vac || !open) return NextResponse.json({ error: 'This role is no longer accepting applications.' }, { status: 410 });

  const cv = form.get('cv');
  if (!(cv instanceof File) || cv.size === 0) return NextResponse.json({ error: 'Please attach your CV as a PDF.' }, { status: 422 });
  if (cv.size > CV_MAX_BYTES) return NextResponse.json({ error: `CV must be under ${Math.round(CV_MAX_BYTES / 1048576)} MB.` }, { status: 422 });
  const bytes = new Uint8Array(await cv.arrayBuffer());
  if (!looksLikePdf(bytes)) return NextResponse.json({ error: 'CV must be a PDF file.' }, { status: 422 });

  const answers: Record<string, string> = {};
  for (const q of (vac.screening_questions as { id: string }[]) ?? []) answers[q.id] = String(form.get(`q_${q.id}`) ?? '').slice(0, 2000);

  const reference = prior.data?.reference ?? `NX-${now.getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const path = `${vac.id}/${v.submission_id}.pdf`; // deterministic: a retry overwrites, never orphans

  // 1) record (cv_confirmed=false) 2) file 3) confirm. Confirmation only after the file is durable.
  if (!prior.data) {
    const { error } = await db.from('applications').insert({
      submission_id: v.submission_id, reference, vacancy_id: vac.id, full_name: v.full_name, email: v.email,
      phone: v.phone ?? null, location: v.location ?? null, years_experience: v.years_experience ?? null,
      links: v.links, answers, cv_path: path, cv_confirmed: false,
    });
    if (error && error.code !== '23505') return NextResponse.json({ error: 'Could not save your application. Please retry.' }, { status: 500 });
  }
  const up = await db.storage.from('cvs').upload(path, bytes, { contentType: 'application/pdf', upsert: true });
  if (up.error) return NextResponse.json({ error: 'Upload interrupted. Please retry; nothing was lost.' }, { status: 502 });
  await db.from('applications').update({ cv_confirmed: true }).eq('submission_id', v.submission_id);

  // Notifications carry no CV and no notes: reference and an admin link only.
  const staff = (vac.alert_emails as string[]) ?? [];
  await db.from('notifications').insert([
    { kind: 'application_ack', recipient: v.email, payload: { name: v.full_name, ref: reference, role: vac.title } },
    ...staff.map((to) => ({ kind: 'application_staff', recipient: to, payload: { ref: reference, role: vac.title } })),
  ]);

  return NextResponse.json({ ok: true, reference });
}
