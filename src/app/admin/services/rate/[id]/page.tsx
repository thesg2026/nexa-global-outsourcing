import { notFound, redirect } from 'next/navigation';
import { requireContentEditor, requirePublisher, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function RatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await requireContentEditor();
  const sb = await sessionClient();
  const { data: r } = await sb.from('rates').select('*').eq('id', id).maybeSingle();
  if (!r) notFound();

  async function update(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    const type = fd(form, 'price_type');
    // Editing a published rate returns it to draft: a changed price must be re-approved by a publisher.
    await sb.from('rates').update({
      label: fd(form, 'label'), price_type: type,
      amount_min: type === 'custom' ? null : Number(fd(form, 'amount_min')),
      amount_max: type === 'range' ? Number(fd(form, 'amount_max')) : null,
      currency: fd(form, 'currency').toUpperCase(), unit: fd(form, 'unit') || null,
      limits: fd(form, 'limits') || null, tax_note: fd(form, 'tax_note') || null, assumptions: fd(form, 'assumptions') || null,
      setup_fee: fd(form, 'setup_fee') ? Number(fd(form, 'setup_fee')) : null,
      status: 'draft', approved_at: null, approved_by: null,
    }).eq('id', id);
    await audit(s.id, 'price_change', 'rate', id);
    redirect(`/admin/services/rate/${id}`);
  }
  async function publish() {
    'use server';
    const s = await requirePublisher();
    const sb = await sessionClient();
    const { error } = await sb.from('rates').update({ status: 'published', approved_at: new Date().toISOString(), approved_by: s.id }).eq('id', id);
    if (!error) { await audit(s.id, 'publish', 'rate', id); refreshPublicSite(); }
    redirect(`/admin/services/rate/${id}`);
  }
  async function unpublish() {
    'use server';
    const s = await requirePublisher();
    const sb = await sessionClient();
    await sb.from('rates').update({ status: 'archived', approved_at: null }).eq('id', id);
    await audit(s.id, 'unpublish', 'rate', id);
    refreshPublicSite();
    redirect(`/admin/services/rate/${id}`);
  }

  return (
    <>
      <h1 className="text-3xl">{r.label}</h1>
      <p className="mt-1 text-sm text-ink-soft">Status: {r.status}{r.approved_at && ` · approved ${new Date(r.approved_at).toLocaleDateString('en-GB')}`}</p>
      <form action={update} className="card mt-6 grid gap-3 md:grid-cols-3">
        <div><label className="label" htmlFor="label">Label</label><input id="label" name="label" defaultValue={r.label} className="input" required /></div>
        <div><label className="label" htmlFor="price_type">Format</label><select id="price_type" name="price_type" defaultValue={r.price_type} className="input"><option value="fixed">Fixed fee</option><option value="from">Starting price</option><option value="range">Range</option><option value="custom">Custom quote</option></select></div>
        <div><label className="label" htmlFor="currency">Currency</label><input id="currency" name="currency" defaultValue={r.currency} maxLength={3} className="input" /></div>
        <div><label className="label" htmlFor="amount_min">Amount (min)</label><input id="amount_min" name="amount_min" type="number" step="0.01" defaultValue={r.amount_min ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="amount_max">Amount (max)</label><input id="amount_max" name="amount_max" type="number" step="0.01" defaultValue={r.amount_max ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="unit">Billing unit</label><input id="unit" name="unit" defaultValue={r.unit ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="setup_fee">Setup fee</label><input id="setup_fee" name="setup_fee" type="number" step="0.01" defaultValue={r.setup_fee ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="limits">Volume limits</label><input id="limits" name="limits" defaultValue={r.limits ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="tax_note">Taxes and third-party fees</label><input id="tax_note" name="tax_note" defaultValue={r.tax_note ?? ''} className="input" /></div>
        <div className="md:col-span-3"><label className="label" htmlFor="assumptions">Assumptions</label><input id="assumptions" name="assumptions" defaultValue={r.assumptions ?? ''} className="input" /></div>
        <div className="md:col-span-3"><button className="btn-outline">Save changes (returns to draft for re-approval)</button></div>
      </form>
      {canPublish(staff) ? (
        <div className="mt-6 flex gap-3">
          {r.status !== 'published' && <form action={publish}><button className="btn-gold">Approve and publish</button></form>}
          {r.status === 'published' && <form action={unpublish}><button className="btn-outline">Unpublish</button></form>}
        </div>
      ) : <p className="mt-6 text-sm text-ink-soft">A publisher must approve this rate before it appears on the site.</p>}
    </>
  );
}
