import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
// Stores a form submission from an AI-built page (sent from the page's parent frame).
export async function POST(req) {
  const b = await req.json().catch(() => ({})); const slug = String(b.slug || '').slice(0, 60);
  if (!/^[a-z0-9-]+$/.test(slug) || !b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return NextResponse.json({ error: 'bad' }, { status: 400 });
  const data = {}; for (const [k, v] of Object.entries(b.data).slice(0, 40)) data[String(k).slice(0, 60)] = typeof v === 'object' ? JSON.stringify(v).slice(0, 2000) : String(v ?? '').slice(0, 2000);
  const { data: ok } = await supabase.rpc('sp_entry_add', { k: process.env.ADMIN_KEY, p_slug: slug, p_data: data });
  return NextResponse.json({ ok: !!ok }, { status: ok ? 200 : 429 });
}
