import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { ST_COOKIE } from '@/lib/student';
import { presignGet, LMS_BUCKET } from '@/lib/r2';
export const dynamic = 'force-dynamic';
// GET ?b=bookId&o=orderToken&dl=1 -> short-lived link to the PDF (JSON for the reader, redirect for download)
export async function GET(req) {
  const u = new URL(req.url).searchParams; const b = u.get('b') || ''; const o = (u.get('o') || '').slice(0, 80);
  if (!/^[0-9a-f-]{36}$/.test(b)) return NextResponse.json({ error: 'Bad book' }, { status: 400 });
  const { data } = await supabase.rpc('lib_file', { k: process.env.ADMIN_KEY, p_book: b, p_token: cookies().get(ST_COOKIE)?.value || null, p_order: o || null });
  if (!data?.file_key) return NextResponse.json({ error: 'You do not have this book yet' }, { status: 403 });
  const h = { 'Cache-Control': 'private, no-store' };
  if (u.get('dl')) {
    if (!data.allow_download) return NextResponse.json({ error: 'This book can only be read online' }, { status: 403 });
    const name = (data.file_name || data.slug || 'ebook').replace(/[^\w .-]+/g, '') + '.pdf';
    return NextResponse.redirect(await presignGet(data.file_key, 600, LMS_BUCKET(), { 'response-content-disposition': `attachment; filename="${name}"` }), { status: 302, headers: h });
  }
  return NextResponse.json({ url: await presignGet(data.file_key, 2 * 3600, LMS_BUCKET(), { 'response-content-type': 'application/pdf' }), title: data.title, author: data.author, allow_download: data.allow_download }, { headers: h });
}
