import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { ST_COOKIE } from '@/lib/student';
import { psFetch } from '@/lib/paystack';
export const dynamic = 'force-dynamic';
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const isId = (x) => /^[0-9a-f-]{36}$/.test(String(x || ''));
// POST { action: 'add' | 'remove' | 'buy', book, name, email, phone }
export async function POST(req) {
  const b = await req.json().catch(() => ({})); const k = process.env.ADMIN_KEY; const t = cookies().get(ST_COOKIE)?.value;
  if (!isId(b.book)) return bad('Book not found');
  if (b.action === 'add' || b.action === 'remove') {
    if (!t) return bad('Please log in to your student portal first', 401);
    if (b.action === 'remove') { await supabase.rpc('lib_remove', { k, p_token: t, p_book: b.book }); return NextResponse.json({ ok: true }); }
    const { data } = await supabase.rpc('lib_add', { k, p_token: t, p_book: b.book });
    return data?.ok ? NextResponse.json({ ok: true }) : bad(data?.error || 'Could not add the book');
  }
  if (b.action !== 'buy') return bad('Unknown action');
  const name = String(b.name || '').trim().slice(0, 80), email = String(b.email || '').trim().toLowerCase().slice(0, 120), phone = String(b.phone || '').trim().slice(0, 30);
  if (name.length < 2) return bad('Please enter your full name'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad('Please enter a valid email');
  if (!process.env.PAYSTACK_SECRET_KEY) return bad('Card payment is not available right now. Please message us on WhatsApp.', 503);
  const ref = `LB-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const { data: o, error } = await supabase.rpc('lib_order_new', { k, p: { book_id: b.book, name, email, phone, ref } });
  if (error || !o?.id) return bad('This book is not for sale right now');
  const origin = process.env.SITE_URL || 'https://www.sommyartacademy.site';
  const init = await psFetch('/transaction/initialize', { method: 'POST', body: JSON.stringify({ email, amount: o.amount * 100, currency: 'NGN', reference: ref, callback_url: `${origin}/library/paid`, metadata: { kind: 'library', book: b.book, name } }) });
  if (!init.status) return bad('Could not start payment. Please try again.', 502);
  return NextResponse.json({ url: init.data.authorization_url });
}
