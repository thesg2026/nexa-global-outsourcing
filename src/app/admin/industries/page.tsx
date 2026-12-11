import { revalidatePath } from 'next/cache';
import { requireContentEditor, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function IndustriesAndMarkets() {
  const staff = await requireContentEditor();
  const sb = await sessionClient();
  const [{ data: industries }, { data: markets }] = await Promise.all([
    sb.from('industries').select('*').order('sort'),
    sb.from('markets').select('*').order('sort'),
  ]);
  const statuses = canPublish(staff) ? ['draft', 'in_review', 'published', 'archived'] : ['draft', 'in_review'];

  async function saveIndustry(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    const slug = fd(form, 'slug'); const status = fd(form, 'status');
    await sb.from('industries').update({
      summary: fd(form, 'summary'), finance_work: fd(form, 'finance_work'),
      confirmed_scope: form.get('confirmed_scope') === 'on', status,
      related_service_slugs: fd(form, 'related').split(',').map((x) => x.trim()).filter(Boolean),
    }).eq('slug', slug);
    if (status === 'published') { await audit(s.id, 'publish', 'industry', slug); refreshPublicSite(); }
    revalidatePath('/admin/industries');
  }

  async function saveMarket(form: FormData) {
    'use server';
    const s = await requireContentEditor();
    const sb = await sessionClient();
    const slug = fd(form, 'slug'); const status = fd(form, 'status');
    await sb.from('markets').update({
      relationship_lead_name: fd(form, 'lead_name') || null, relationship_lead_title: fd(form, 'lead_title') || null,
      contact_email: fd(form, 'contact_email') || null, collaboration_hours: fd(form, 'hours') || null,
      timezone: fd(form, 'timezone'), supported_tools: fd(form, 'tools').split(',').map((x) => x.trim()).filter(Boolean), status,
    }).eq('slug', slug);
    await audit(s.id, status === 'published' ? 'publish' : 'market_edit', 'market', slug);
    if (status === 'published') refreshPublicSite();
    revalidatePath('/admin/industries');
  }

  const StatusSel = ({ v }: { v: string }) => (
    <select name="status" defaultValue={v} aria-label="Status" className="input w-auto">{statuses.map((x) => <option key={x}>{x}</option>)}{!statuses.includes(v) && <option>{v}</option>}</select>
  );

  return (
    <>
      <h1 className="text-3xl">Industries and markets</h1>
      <h2 className="mt-8 text-2xl">Markets</h2>
      {(markets ?? []).length === 0 && <p className="mt-2 text-ink-soft">No markets yet. Run the seed script.</p>}
      <div className="mt-3 space-y-4">
        {(markets ?? []).map((m) => (
          <form key={m.slug} action={saveMarket} className="card grid gap-3 md:grid-cols-3">
            <input type="hidden" name="slug" value={m.slug} />
            <h3 className="text-xl md:col-span-3">{m.name}</h3>
            <div><label className="label">Relationship lead</label><input name="lead_name" defaultValue={m.relationship_lead_name ?? ''} className="input" /></div>
            <div><label className="label">Title</label><input name="lead_title" defaultValue={m.relationship_lead_title ?? ''} className="input" /></div>
            <div><label className="label">Enquiry routing email (internal)</label><input name="contact_email" type="email" defaultValue={m.contact_email ?? ''} className="input" /></div>
            <div><label className="label">Collaboration hours</label><input name="hours" defaultValue={m.collaboration_hours ?? ''} className="input" /></div>
            <div><label className="label">Time zone (IANA)</label><input name="timezone" defaultValue={m.timezone} className="input" /></div>
            <div><label className="label">Supported tools (comma separated)</label><input name="tools" defaultValue={(m.supported_tools as string[]).join(', ')} className="input" /></div>
            <div className="flex items-end gap-2 md:col-span-3"><StatusSel v={m.status} /><button className="btn-outline">Save market</button></div>
          </form>
        ))}
      </div>

      <h2 className="mt-12 text-2xl">Industries</h2>
      <p className="text-sm text-ink-soft">A sector is shown publicly only when its status is published and NEXA has confirmed delivery scope.</p>
      <div className="mt-3 space-y-3">
        {(industries ?? []).map((i) => (
          <form key={i.slug} action={saveIndustry} className="card grid gap-3 md:grid-cols-2">
            <input type="hidden" name="slug" value={i.slug} />
            <h3 className="text-lg md:col-span-2">{i.name}</h3>
            <div><label className="label">Description</label><textarea name="summary" rows={2} defaultValue={i.summary} className="input" /></div>
            <div><label className="label">Finance work illustrated</label><textarea name="finance_work" rows={2} defaultValue={i.finance_work} className="input" /></div>
            <div><label className="label">Related service slugs</label><input name="related" defaultValue={(i.related_service_slugs as string[]).join(', ')} className="input" /></div>
            <div className="flex items-end gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirmed_scope" defaultChecked={i.confirmed_scope} /> NEXA confirmed delivery scope</label><StatusSel v={i.status} /><button className="btn-outline">Save</button></div>
          </form>
        ))}
      </div>
    </>
  );
}
