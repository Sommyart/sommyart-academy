import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { ST_COOKIE } from '@/lib/student';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const s = await req.json().catch(() => ({}));
  if (!/^https:\/\//.test(s.endpoint || '') || !s.keys?.p256dh || !s.keys?.auth) return NextResponse.json({ error: 'Bad subscription' }, { status: 400 });
  const { error } = await supabase.rpc('push_save', { k: process.env.ADMIN_KEY, p_token: cookies().get(ST_COOKIE)?.value || null, p: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } } });
  return error ? NextResponse.json({ error: 'Could not save' }, { status: 500 }) : NextResponse.json({ ok: true });
}
