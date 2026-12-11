import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireContentEditor, requirePublisher, canPublish, refreshPublicSite, fd } from '@/lib/admin';
import { audit } from '@/lib/auth';
import { isSafeHref } from '@/lib/pure';
import { sessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Redirects({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const staff = await requireContentEditor();
  const sp = await searchParams;
  const sb = await sessionClient();
  const { data: rows } = await sb.from('redirects').select('*').order('created_at', { ascending: false });

  async function add(form: FormData) {
    'use server';
    const s = await requirePublisher();
    const from = ('/' + fd(form, 'from').replace(/^\/+|\/+$/g, '')).toLowerCase();
    const to = fd(form, 'to');
    if (from === '/' || from.startsWith('/admin') || from.startsWith('/api')) redirect('/admin/redirects?err=That+path+cannot+be+redirected');
    if (!isSafeHref(to, false) || to === from) redirect('/admin/redirects?err=Destination+must+start+with+%2F+or+https%3A%2F%2F+and+differ+from+the+source');
    // Refuse chains and loops: the destination must not itself be redirected.
    const sb = await sessionClient();
    const { data: chain } = await sb.from('redirects').select('id').eq('from_path', to).maybeSingle();
    if (chain) redirect('/admin/redirects?err=Destination+is+itself+redirected;+point+to+the+final+page');
    const { error } = await sb.from('redirects').insert({ from_path: from, to_path: to, permanent: form.get('temporary') !== 'on', note: fd(form, 'note') || null, created_by: s.id });
    if (error) redirect(`/admin/redirects?err=${encodeURIComponent(error.message)}`);
    await audit(s.id, 'redirect_add', 'redirect', from, { to });
    refreshPublicSite();
    redirect('/admin/redirects');
  }

  async function remove(form: FormData) {
    'use server';
    const s = await requirePublisher();
    const sb = await sessionClient();
    await sb.from('redirects').delete().eq('id', fd(form, 'id'));
    await audit(s.id, 'redirect_remove', 'redirect', fd(form, 'id'));
    refreshPublicSite();
    revalidatePath('/admin/redirects');
  }

  return (
    <>
      <h1 className="text-3xl">Redirects</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">When a URL changes, send the old address to the new one so links and search results keep working. Redirects apply only to addresses that no longer exist.</p>
      {sp.err && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">{sp.err}</p>}
      {canPublish(staff) && (
        <form action={add} className="card mt-6 grid gap-3 md:grid-cols-4">
          <div><label className="label" htmlFor="from">Old path</label><input id="from" name="from" required placeholder="/old-page" className="input" /></div>
          <div><label className="label" htmlFor="to">New path or https:// URL</label><input id="to" name="to" required placeholder="/services" className="input" /></div>
          <div><label className="label" htmlFor="note">Note</label><input id="note" name="note" className="input" /></div>
          <div className="flex items-end gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="temporary" /> Temporary</label><button className="btn-gold">Add</button></div>
        </form>
      )}
      <div className="mt-6 overflow-x-auto rounded-card bg-white shadow-card">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-navy text-white"><tr><th className="p-3">From</th><th className="p-3">To</th><th className="p-3">Type</th><th className="p-3"><span className="sr-only">Remove</span></th></tr></thead>
          <tbody className="divide-y divide-warm-300">
            {(rows ?? []).length === 0 && <tr><td colSpan={4} className="p-6 text-center text-ink-soft">No redirects.</td></tr>}
            {(rows ?? []).map((r) => <tr key={r.id}><td className="p-3">{r.from_path}</td><td className="p-3">{r.to_path}</td><td className="p-3">{r.permanent ? '308 permanent' : '307 temporary'}</td>
              <td className="p-3">{canPublish(staff) && <form action={remove}><input type="hidden" name="id" value={r.id} /><button className="underline">Remove</button></form>}</td></tr>)}
          </tbody>
        </table>
      </div>
    </>
  );
}
