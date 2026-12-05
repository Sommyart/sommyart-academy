import { NextResponse } from 'next/server';
import { isAdmin, ADMIN_KEY } from '@/lib/admin';
import { supabase } from '@/lib/supabase';
import { sendPush, pushReady } from '@/lib/push';
export const dynamic = 'force-dynamic'; export const maxDuration = 60;
export async function POST(req) {
  if (!isAdmin()) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  const b = await req.json().catch(() => ({})); const k = ADMIN_KEY();
  if (b.action === 'list') return NextResponse.json({ ...(await supabase.rpc('notif_admin', { k })).data, ready: pushReady() });
  if (b.action !== 'send') return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  const title = String(b.title || '').trim(); if (!title) return NextResponse.json({ error: 'Add a title' }, { status: 400 });
  const audience = ['all', 'students', 'vip', 'regular'].includes(b.audience) ? b.audience : 'students';
  let url = String(b.url || '/learn').trim(); if (!url.startsWith('/') && !url.startsWith('https://')) url = '/learn';
  const { data: n, error } = await supabase.rpc('notif_add', { k, p: { title, body: b.body || '', url, audience } }); if (error) return NextResponse.json({ error: 'Could not save' }, { status: 500 });
  const r = await sendPush(audience, { title: n.title, body: n.body, url: n.url, tag: n.id });
  await supabase.rpc('notif_sent', { k, p_id: n.id, p_sent: r.sent });
  return NextResponse.json({ ok: true, ...r });
}
