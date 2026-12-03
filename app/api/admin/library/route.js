import { NextResponse } from 'next/server';
import { isAdmin, ADMIN_KEY } from '@/lib/admin';
import { supabase } from '@/lib/supabase';
import { r2Ready, presignPut, LMS_BUCKET } from '@/lib/r2';
import { revalidatePath } from 'next/cache';
export const dynamic = 'force-dynamic';
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const slugify = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
export async function POST(req) {
  if (!isAdmin()) return bad('Not logged in', 401);
  const b = await req.json().catch(() => ({})); const k = ADMIN_KEY();
  switch (b.type) {
    case 'get': { const { data, error } = await supabase.rpc('lib_admin', { k }); return error ? bad('Could not load') : NextResponse.json(data); }
    case 'pdf-url': {
      if (!r2Ready()) return bad('Cloudflare storage is not configured', 503);
      if (b.mime !== 'application/pdf') return bad('Use a PDF file'); if (!(b.size > 0) || b.size > 300 * 1024 ** 2) return bad('PDF must be under 300MB');
      const key = `library/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.pdf`;
      return NextResponse.json({ key, put: await presignPut(key, 3600, LMS_BUCKET()) });
    }
    case 'save': {
      const x = b.book || {}; if (!String(x.title || '').trim()) return bad('Title is required');
      const price = Math.max(0, Math.round(Number(x.price) || 0)); if (x.published && !x.file_key && !x.id) return bad('Upload the PDF before publishing');
      const { data, error } = await supabase.rpc('lib_book_save', { k, p: { ...x, title: x.title.trim(), slug: slugify(x.slug || x.title), price: String(price), pages: x.pages ? String(parseInt(x.pages) || '') : '' } });
      if (error) return bad(error.message.includes('duplicate') ? 'Another book already uses that web address' : 'Could not save');
      revalidatePath('/library'); return NextResponse.json({ book: data });
    }
    case 'delete': { await supabase.rpc('lib_book_delete', { k, p_id: b.id }); revalidatePath('/library'); return NextResponse.json({ ok: true }); }
    default: return bad('Unknown action');
  }
}
