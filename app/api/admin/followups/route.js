import { NextResponse } from 'next/server';
import { isAdmin, ADMIN_KEY } from '@/lib/admin';
import { supabase } from '@/lib/supabase';
import { send } from '@/lib/mail';
import { allSamples } from '@/lib/followups';
export const dynamic = 'force-dynamic'; export const maxDuration = 60;
export async function POST(req) {
  if (!isAdmin()) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  const b = await req.json().catch(() => ({})); const k = ADMIN_KEY();
  if (b.action === 'list') { const { data, error } = await supabase.rpc('followup_admin', { k }); return error ? NextResponse.json({ error: 'Could not load' }, { status: 500 }) : NextResponse.json(data); }
  if (b.action === 'toggle') { await supabase.rpc('followup_set', { k, p_enabled: !!b.enabled }); return NextResponse.json({ ok: true }); }
  if (b.action === 'preview') {
    // sends one copy of every follow-up email, to the admin's own inbox only
    const to = process.env.ADMIN_EMAIL || 'josiahbenmoshe@gmail.com'; let n = 0;
    for (const s of allSamples()) { try { await send(to, `[Preview ${s.track} #${s.step + 1}] ${s.subject}`, s.html); n++; } catch {} await new Promise(r => setTimeout(r, 600)); }
    return NextResponse.json({ ok: true, sent: n, to });
  }
  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
