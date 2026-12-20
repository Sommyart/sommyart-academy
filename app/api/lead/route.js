import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  await supabase.rpc('lead_capture', { p_email: String(b.email || '').slice(0, 200), p_first: String(b.first || '').slice(0, 60), p_pkg: String(b.pkg || '') });
  return NextResponse.json({ ok: true });
}
