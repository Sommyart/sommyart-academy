import { NextResponse } from 'next/server';
import { isAdmin, ADMIN_KEY } from '@/lib/admin';
import { supabase } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  if (!isAdmin()) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  const b = await req.json().catch(() => ({})); const k = ADMIN_KEY();
  if (b.type === 'toggle') { await supabase.rpc('rv_toggle', { k, p_id: b.id, p_visible: !!b.visible }); return NextResponse.json({ ok: true }); }
  return NextResponse.json({ reviews: (await supabase.rpc('rv_admin', { k })).data || [] });
}
