import Link from 'next/link';
import { requireContentEditor, fd } from '@/lib/admin';
import { sessionClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export default async function Services() {
  await requireContentEditor();
  const sb = await sessionClient();
  const [{ data: services }, { data: models }, { data: rates }] = await Promise.all([
    sb.from('services').select('slug, kind, name, status, sort').order('sort'),
    sb.from('engagement_models').select('slug, name, status').order('sort'),
    sb.from('rates').select('id, label, status, approved_at, price_type, amount_min, currency, unit').order('label'),
  ]);

  async function addRate(form: FormData) {
    'use server';
    await requireContentEditor();
    const sb = await sessionClient();
    const target = fd(form, 'target'); // "service:slug" or "model:slug"
    const [kind, slug] = target.split(':');
    const type = fd(form, 'price_type') as 'fixed' | 'from' | 'range' | 'custom';
    await sb.from('rates').insert({
      service_slug: kind === 'service' ? slug : null, model_slug: kind === 'model' ? slug : null,
      label: fd(form, 'label'), price_type: type,
      amount_min: type === 'custom' ? null : Number(fd(form, 'amount_min')),
      amount_max: type === 'range' ? Number(fd(form, 'amount_max')) : null,
      currency: fd(form, 'currency').toUpperCase() || 'USD', unit: fd(form, 'unit') || null,
      limits: fd(form, 'limits') || null, tax_note: fd(form, 'tax_note') || null, assumptions: fd(form, 'assumptions') || null,
      inclusions: fd(form, 'inclusions').split('\n').map((x) => x.trim()).filter(Boolean),
      addons: fd(form, 'addons').split('\n').map((x) => x.trim()).filter(Boolean),
      setup_fee: fd(form, 'setup_fee') ? Number(fd(form, 'setup_fee')) : null, status: 'draft',
    });
    revalidatePath('/admin/services');
  }

  return (
    <>
      <h1 className="text-3xl">Services and pricing</h1>
      <h2 className="mt-8 text-2xl">Services and workstreams</h2>
      <ul className="mt-3 grid gap-2 md:grid-cols-2">
        {(services ?? []).map((s) => <li key={s.slug} className="card flex justify-between"><Link href={`/admin/services/${s.slug}`} className="font-medium">{s.name}</Link><span className="text-sm text-ink-soft">{s.kind} · {s.status}</span></li>)}
      </ul>

      <h2 className="mt-10 text-2xl">Rates</h2>
      <p className="text-sm text-ink-soft">A rate is public only when it is published and approved. Publishing is for publishers. Service pages, package cards and the price table all read these same rows.</p>
      <div className="mt-3 overflow-x-auto rounded-card bg-white shadow-card">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-navy text-white"><tr><th className="p-3">Label</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3"><span className="sr-only">Open</span></th></tr></thead>
          <tbody className="divide-y divide-warm-300">
            {(rates ?? []).length === 0 && <tr><td colSpan={4} className="p-6 text-center text-ink-soft">No rates yet. Everything shows as a custom quote.</td></tr>}
            {(rates ?? []).map((r) => <tr key={r.id}><td className="p-3">{r.label}</td><td className="p-3">{r.price_type === 'custom' ? 'Custom quote' : `${r.currency} ${r.amount_min} ${r.unit ?? ''}`}</td><td className="p-3">{r.status}{r.approved_at ? ' · approved' : ''}</td><td className="p-3"><Link className="underline" href={`/admin/services/rate/${r.id}`}>Open</Link></td></tr>)}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-2xl">Add a rate</h2>
      <form action={addRate} className="card mt-3 grid gap-3 md:grid-cols-3">
        <div className="md:col-span-2"><label className="label" htmlFor="target">Applies to</label>
          <select id="target" name="target" className="input">
            <optgroup label="Services">{(services ?? []).map((s) => <option key={s.slug} value={`service:${s.slug}`}>{s.name}</option>)}</optgroup>
            <optgroup label="Engagement models">{(models ?? []).map((m) => <option key={m.slug} value={`model:${m.slug}`}>{m.name}</option>)}</optgroup>
          </select></div>
        <div><label className="label" htmlFor="label">Label</label><input id="label" name="label" required className="input" /></div>
        <div><label className="label" htmlFor="price_type">Format</label><select id="price_type" name="price_type" className="input"><option value="fixed">Fixed fee</option><option value="from">Starting price</option><option value="range">Range</option><option value="custom">Custom quote</option></select></div>
        <div><label className="label" htmlFor="amount_min">Amount (min)</label><input id="amount_min" name="amount_min" type="number" step="0.01" className="input" /></div>
        <div><label className="label" htmlFor="amount_max">Amount (max)</label><input id="amount_max" name="amount_max" type="number" step="0.01" className="input" /></div>
        <div><label className="label" htmlFor="currency">Currency</label><input id="currency" name="currency" defaultValue="USD" maxLength={3} className="input" /></div>
        <div><label className="label" htmlFor="unit">Billing unit</label><input id="unit" name="unit" placeholder="per month" className="input" /></div>
        <div><label className="label" htmlFor="setup_fee">Setup fee</label><input id="setup_fee" name="setup_fee" type="number" step="0.01" className="input" /></div>
        <div><label className="label" htmlFor="limits">Volume limits</label><input id="limits" name="limits" className="input" /></div>
        <div><label className="label" htmlFor="tax_note">Taxes and third-party fees</label><input id="tax_note" name="tax_note" className="input" /></div>
        <div><label className="label" htmlFor="assumptions">Assumptions</label><input id="assumptions" name="assumptions" className="input" /></div>
        <div><label className="label" htmlFor="inclusions">Inclusions (one per line)</label><textarea id="inclusions" name="inclusions" rows={3} className="input" /></div>
        <div><label className="label" htmlFor="addons">Add-ons (one per line)</label><textarea id="addons" name="addons" rows={3} className="input" /></div>
        <div className="flex items-end"><button className="btn-gold">Save as draft</button></div>
      </form>
    </>
  );
}
