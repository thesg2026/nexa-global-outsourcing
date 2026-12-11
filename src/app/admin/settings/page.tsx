import { redirect } from 'next/navigation';
import { requireContentEditor, requirePublisher, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Settings() {
  const staff = await requireContentEditor();
  const sb = await sessionClient();
  const { data } = await sb.from('site_settings').select('value').eq('key', 'public.contact').maybeSingle();
  const v = (data?.value ?? {}) as Record<string, string>;

  async function save(form: FormData) {
    'use server';
    const s = await requirePublisher(); // contact details and social links are site-wide and public
    const sb = await sessionClient();
    const phone = fd(form, 'whatsapp').replace(/[^\d]/g, '');
    const urls = ['linkedin', 'facebook', 'instagram', 'x'].map((k) => [k, fd(form, k)] as const);
    if (urls.some(([, u]) => u && !u.startsWith('https://'))) redirect('/admin/settings?err=social-urls-must-start-with-https');
    await sb.from('site_settings').upsert({
      key: 'public.contact',
      value: { email: fd(form, 'email'), whatsapp: phone, phone_display: fd(form, 'phone_display'), address: fd(form, 'address'), ...Object.fromEntries(urls) },
    });
    await audit(s.id, 'settings_change', 'site_settings', 'public.contact');
    refreshPublicSite();
    redirect('/admin/settings?ok=1');
  }

  return (
    <>
      <h1 className="text-3xl">Navigation and settings</h1>
      <p className="mt-2 text-sm text-ink-soft">Public contact details and social links. Only publishers can change them. Leave a field empty to hide it on the site.</p>
      <form action={save} className="card mt-6 grid gap-4 md:grid-cols-2">
        <div><label className="label" htmlFor="email">Public email</label><input id="email" name="email" type="email" defaultValue={v.email ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="whatsapp">WhatsApp number (digits with country code)</label><input id="whatsapp" name="whatsapp" defaultValue={v.whatsapp ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="phone_display">Phone (as displayed)</label><input id="phone_display" name="phone_display" defaultValue={v.phone_display ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="address">Business address (only if NEXA approves)</label><input id="address" name="address" defaultValue={v.address ?? ''} className="input" /></div>
        {['linkedin', 'facebook', 'instagram', 'x'].map((k) => <div key={k}><label className="label" htmlFor={k}>{k} URL</label><input id={k} name={k} type="url" defaultValue={v[k] ?? ''} className="input" /></div>)}
        <div className="md:col-span-2">{canPublish(staff) ? <button className="btn-gold">Save and publish</button> : <p className="text-sm text-ink-soft">You can view these settings; a publisher must change them.</p>}</div>
      </form>
    </>
  );
}
