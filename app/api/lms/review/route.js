import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { ST_COOKIE } from '@/lib/student';
export const dynamic = 'force-dynamic';
const isId = (x) => /^[0-9a-f-]{36}$/.test(String(x || ''));
export async function GET(req) {
  const c = new URL(req.url).searchParams.get('c'); const t = cookies().get(ST_COOKIE)?.value;
  if (!t || !isId(c)) return NextResponse.json({ mine: null });
  const { data } = await supabase.rpc('rv_mine', { k: process.env.ADMIN_KEY, p_token: t, p_course: c }); return NextResponse.json({ mine: data || null });
}
export async function POST(req) {
  const b = await req.json().catch(() => ({})); const t = cookies().get(ST_COOKIE)?.value;
  if (!t) return NextResponse.json({ error: 'Please log in' }, { status: 401 }); if (!isId(b.course)) return NextResponse.json({ error: 'Bad course' }, { status: 400 });
  const { data, error } = await supabase.rpc('rv_save', { k: process.env.ADMIN_KEY, p_token: t, p_course: b.course, p_stars: Math.round(Number(b.stars)), p_review: String(b.review || '').trim().slice(0, 1500) });
  if (error || data?.error) return NextResponse.json({ error: data?.error || 'Could not save' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
