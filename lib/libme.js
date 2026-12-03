import { cookies } from 'next/headers';
import { supabase } from './supabase';
import { ST_COOKIE } from './student';
export async function libMe() {
  const t = cookies().get(ST_COOKIE)?.value; if (!t) return null;
  const { data } = await supabase.rpc('lib_me', { k: process.env.ADMIN_KEY, p_token: t }); return data || null;
}
export async function libBooks(slug) { const { data } = await supabase.rpc('lib_public', { p_slug: slug || null }); return data || []; }
