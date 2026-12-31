import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { wrap, SITE_URL } from '@/lib/mail';
import { BRAND } from '@/lib/config';
// One-off: queues the New Year 2027 greeting in Resend for 6am Lagos time on 1 Jan. Idempotency keys stop double sends.
export const dynamic = 'force-dynamic'; export const maxDuration = 60;
const AT = '2027-01-01T05:00:00.000Z', VID = `${SITE_URL}/videos/happy-new-year-2027.mp4`, IMG = `${SITE_URL}/videos/happy-new-year-2027.jpg`;
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nice = (n) => { const f = String(n || '').trim().split(/\s+/)[0]; return f ? f[0].toUpperCase() + f.slice(1).toLowerCase() : 'there'; };
export async function POST(req) {
  const s = req.headers.get('x-cron-secret') || '';
  const { data: ok } = s ? await supabase.rpc('followup_cron_ok', { p_secret: s }) : { data: false };
  if (!ok) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (Date.now() > Date.parse('2027-01-01T11:00:00Z')) return NextResponse.json({ error: 'expired' }, { status: 410 });
  const { people = [], move = [] } = await req.json(); const out = [];
  for (const id of move.slice(0, 60)) { // reschedule emails already queued
    const r = await fetch(`https://api.resend.com/emails/${encodeURIComponent(id)}`, { method: 'PATCH', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ scheduled_at: AT }) });
    const j = await r.json().catch(() => ({})); out.push({ ok: r.ok, id, err: r.ok ? undefined : j.message });
    await new Promise((x) => setTimeout(x, 550));
  }
  for (const p of people.slice(0, 60)) {
    const unsub = p.t ? `${SITE_URL}/unsubscribe?t=${p.t}` : null;
    const html = wrap('Happy New Year 2027! 🎆', `<p>Hi ${esc(nice(p.fn))},</p><p>Happy New Year! Thank you for being part of the Sommyart Academy family in 2026.</p>
<a href="${VID}" style="display:block;margin:18px 0"><img src="${IMG}" width="510" alt="Watch our Happy New Year 2027 video" style="width:100%;border-radius:12px;display:block"></a><p style="text-align:center;margin:0 0 18px"><a href="${VID}" style="display:inline-block;background:#3B3591;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">▶ Watch our New Year video</a><br><span style="font-size:12px;color:#777">It is also attached to this email.</span></p>
<p>We wish you a 2027 full of new skills, new income and big wins. Keep learning, keep creating, and keep building. We are with you every step of the way.</p>${p.st ? `<p>Your lessons, notes and certificates are always waiting in your <a href="${SITE_URL}/student">student portal</a>.</p>` : `<p>Whenever you are ready to start learning, you will find us at <a href="${SITE_URL}">sommyartacademy.site</a>.</p>`}<p>With love,<br><b>Josiah and the Sommyart Academy team</b></p>${unsub ? `<p style="margin-top:28px;font-size:12px;color:#888">You are receiving this because you joined Sommyart Academy. <a href="${unsub}" style="color:#888">Unsubscribe</a></p>` : ''}`);
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `newyear-2027/${p.e}` },
      body: JSON.stringify({ from: `Sommyart Academy <${process.env.MAIL_FROM || 'hello@sommyartacademy.site'}>`, reply_to: BRAND.email, to: [p.e], subject: 'Happy New Year from Sommyart Academy 🎆', html, ...(Date.now() < Date.parse(AT) - 60000 ? { scheduled_at: AT } : {}), attachments: [{ filename: 'Happy-New-Year-2027-Sommyart-Academy.mp4', path: VID }], ...(unsub ? { headers: { 'List-Unsubscribe': `<${unsub}>` } } : {}) }) });
    const j = await r.json().catch(() => ({})); out.push({ ok: r.ok, id: j.id, err: r.ok ? undefined : j.message });
    await new Promise((x) => setTimeout(x, 550));
  }
  return NextResponse.json({ sent: out.filter((x) => x.ok).length, failed: out.filter((x) => !x.ok), ids: out.map((x) => x.id) });
}
