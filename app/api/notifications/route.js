import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { ST_COOKIE } from '@/lib/student';
export const dynamic = 'force-dynamic';
export async function GET() {
  const t = cookies().get(ST_COOKIE)?.value; if (!t) return NextResponse.json({ items: [], unread: 0, student: false });
  const { data } = await supabase.rpc('notif_mine', { k: process.env.ADMIN_KEY, p_token: t });
  return NextResponse.json(data ? { ...data, student: true } : { items: [], unread: 0, student: false });
}
export async function POST() {
  const t = cookies().get(ST_COOKIE)?.value; if (t) await supabase.rpc('notif_seen_now', { k: process.env.ADMIN_KEY, p_token: t });
  return NextResponse.json({ ok: true });
}
