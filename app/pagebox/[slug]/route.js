import { supabase } from '@/lib/supabase';
import { isAdmin, ADMIN_KEY } from '@/lib/admin';
export const dynamic = 'force-dynamic';
// Serves an AI-built page's HTML for the sandboxed frame on /p/[slug]. Admins can preview drafts with ?preview=1.
const CSP = ["default-src 'none'", "script-src 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net", "style-src 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net", "font-src https://fonts.gstatic.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net data:", 'img-src https: data: blob:', 'media-src https: blob:', "connect-src 'none'", 'frame-src https://www.youtube.com https://www.youtube-nocookie.com', "form-action 'none'", "base-uri 'none'", "frame-ancestors 'self'"].join('; ');
const SIZE = `<script>(function(){function s(){try{parent.postMessage({type:'sa-height',h:Math.ceil(document.documentElement.scrollHeight)},'*')}catch(e){}}addEventListener('load',s);new ResizeObserver(s).observe(document.documentElement);setInterval(s,1500)})();</script>`;
export async function GET(req, { params }) {
  const preview = new URL(req.url).searchParams.get('preview') && isAdmin();
  let html = '';
  if (preview) { const { data } = await supabase.rpc('sp_admin', { k: ADMIN_KEY() }); html = (data || []).find(p => p.slug === params.slug)?.html || ''; }
  else { const { data } = await supabase.rpc('sp_public', { p_slug: params.slug }); html = data?.[0]?.html || ''; }
  if (!html) return new Response('Not found', { status: 404 });
  html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, SIZE + '</body>') : html + SIZE;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': preview ? 'no-store' : 'public, max-age=60', 'X-Robots-Tag': 'noindex' } });
}
