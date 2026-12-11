import { permanentRedirect, redirect } from 'next/navigation';
import { publicClient, supabaseConfigured } from './supabase/server';

/** Called when no route matches. Sends the visitor on if an approved redirect exists for this path; otherwise returns so the caller can 404. */
export async function applyRedirect(path: string) {
  if (!supabaseConfigured()) return;
  const clean = ('/' + path.replace(/^\/+|\/+$/g, '')).toLowerCase();
  const { data } = await publicClient().from('redirects').select('to_path, permanent').eq('from_path', clean).maybeSingle();
  if (!data) return;
  if (data.permanent) permanentRedirect(data.to_path); else redirect(data.to_path);
}
