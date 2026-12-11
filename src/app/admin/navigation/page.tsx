import { redirect } from 'next/navigation';
import { requireContentEditor, requirePublisher, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';
import { isSafeHref } from '@/lib/pure';
import { NAV_GROUPS, type NavOverride } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function Navigation({ searchParams }: { searchParams: Promise<{ err?: string; ok?: string }> }) {
  const staff = await requireContentEditor();
  const sp = await searchParams;
  const sb = await sessionClient();
  const { data } = await sb.from('site_settings').select('value').eq('key', 'public.nav').maybeSingle();
  const v = (data?.value ?? {}) as NavOverride;

  async function save(form: FormData) {
    'use server';
    const s = await requirePublisher(); // the menu is on every page, so publishers control it
    const groups: NonNullable<NavOverride['groups']> = {};
    const order: { name: string; pos: number }[] = [];
    for (const g of NAV_GROUPS) {
      const href = fd(form, `href_${g}`);
      if (href && !isSafeHref(href, false)) redirect('/admin/navigation?err=Links+must+start+with+%2F+or+https%3A%2F%2F');
      groups[g] = { label: fd(form, `label_${g}`) || undefined, href: href || undefined, hidden: form.get(`hide_${g}`) === 'on' };
      order.push({ name: g, pos: Number(fd(form, `pos_${g}`) || 0) });
    }
    if (Object.values(groups).every((g) => g.hidden)) redirect('/admin/navigation?err=At+least+one+menu+item+must+stay+visible');
    const value: NavOverride = { groups, order: order.sort((a, b) => a.pos - b.pos).map((x) => x.name), cta: fd(form, 'cta') || undefined };
    const sb = await sessionClient();
    await sb.from('site_settings').upsert({ key: 'public.nav', value });
    await audit(s.id, 'nav_change', 'site_settings', 'public.nav');
    refreshPublicSite();
    redirect('/admin/navigation?ok=1');
  }

  return (
    <>
      <h1 className="text-3xl">Navigation</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">Rename, reorder, hide or re-point the top-level menu items. The dropdown contents follow the published services, industries and markets. Only publishers can change the menu.</p>
      {sp.err && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">{sp.err}</p>}
      {sp.ok && <p role="status" className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800">Menu saved and published.</p>}
      <form action={save} className="card mt-6 space-y-4">
        {NAV_GROUPS.map((g, i) => (
          <fieldset key={g} className="grid gap-3 border-b border-warm-300 pb-4 md:grid-cols-5">
            <legend className="sr-only">{g}</legend>
            <p className="self-end font-medium text-navy">{g}</p>
            <div><label className="label" htmlFor={`label_${g}`}>Label</label><input id={`label_${g}`} name={`label_${g}`} defaultValue={v.groups?.[g]?.label ?? ''} placeholder={g} className="input" /></div>
            <div><label className="label" htmlFor={`href_${g}`}>Link (optional)</label><input id={`href_${g}`} name={`href_${g}`} defaultValue={v.groups?.[g]?.href ?? ''} className="input" /></div>
            <div><label className="label" htmlFor={`pos_${g}`}>Position</label><input id={`pos_${g}`} name={`pos_${g}`} type="number" defaultValue={Math.max(0, (v.order ?? []).indexOf(g)) || i} className="input" /></div>
            <label className="flex items-end gap-2 text-sm"><input type="checkbox" name={`hide_${g}`} defaultChecked={v.groups?.[g]?.hidden} /> Hide</label>
          </fieldset>
        ))}
        <div className="max-w-sm"><label className="label" htmlFor="cta">Header button text</label><input id="cta" name="cta" defaultValue={v.cta ?? ''} placeholder="Request a Quote" className="input" /></div>
        {canPublish(staff) ? <button className="btn-gold">Save and publish</button> : <p className="text-sm text-ink-soft">You can view the menu; a publisher must change it.</p>}
      </form>
    </>
  );
}
