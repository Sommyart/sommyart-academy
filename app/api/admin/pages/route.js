import { NextResponse } from 'next/server';
import { isAdmin, ADMIN_KEY } from '@/lib/admin';
import { supabase } from '@/lib/supabase';
import { geminiReady, generate } from '@/lib/gemini';
import { PAGE_SYSTEM, cleanHtml } from '@/lib/pagegen';
import { revalidatePath, revalidateTag } from 'next/cache';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const slugify = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const RESERVED = ['admin', 'api', 'library', 'learn', 'student', 'blog', 'courses', 'pricing', 'refer', 'masterclass', 'scholarship', 'enroll', 'pay', 'receipt', 'certificate'];
export async function POST(req) {
  if (!isAdmin()) return bad('Not logged in', 401);
  const b = await req.json().catch(() => ({})); const k = ADMIN_KEY();
  const refresh = (slug) => { revalidateTag('site-pages'); if (slug) revalidatePath(`/p/${slug}`); };
  switch (b.type) {
    case 'get': return NextResponse.json({ pages: (await supabase.rpc('sp_admin', { k })).data || [], ai: geminiReady() });
    case 'generate': {
      if (!geminiReady()) return bad('Add GEMINI_API_KEY in Vercel to use the AI builder', 503);
      const ask = String(b.prompt || '').trim().slice(0, 6000); if (ask.length < 5) return bad('Describe what you want');
      const parts = b.html
        ? [{ text: `Here is the current page:\n\n${String(b.html).slice(0, 200000)}\n\nChange it as follows, keeping everything else the same, and return the full updated HTML document:\n${ask}` }]
        : [{ text: `Build this page:\n${ask}` }];
      try { const html = cleanHtml(await generate(parts, { system: PAGE_SYSTEM, temperature: 0.7, maxTokens: 60000 })); if (!/<html|<body|<div/i.test(html)) throw new Error('The AI did not return a page. Try again.'); return NextResponse.json({ html }); }
      catch (e) { return bad(e.message, 502); }
    }
    case 'save': {
      const p = b.page || {}; const slug = slugify(p.slug || p.title);
      if (!String(p.title || '').trim() || !slug) return bad('Give the page a title'); if (RESERVED.includes(slug)) return bad('That web address is used by the site. Pick another.');
      if (String(p.html || '').length > 900000) return bad('Page is too large');
      const { data, error } = await supabase.rpc('sp_save', { k, p: { ...p, slug, title: p.title.trim() } });
      if (error) return bad(error.message.includes('duplicate') ? 'Another page already uses that web address' : 'Could not save'); refresh(slug); return NextResponse.json({ page: data });
    }
    case 'delete': { await supabase.rpc('sp_delete', { k, p_id: b.id }); refresh(b.slug); return NextResponse.json({ ok: true }); }
    case 'entries': return NextResponse.json({ rows: (await supabase.rpc('sp_entries', { k, p_id: b.id })).data || [] });
    default: return bad('Unknown action');
  }
}
