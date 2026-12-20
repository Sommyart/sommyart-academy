import { supabase } from './supabase';
import { send, wrap, SITE_URL } from './mail';
import { PACKAGES, naira, BRAND } from './config';

const SITE = SITE_URL;
const WA = `https://wa.me/${BRAND.whatsapp}`;
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const btn = (href, label) => `<p style="margin:16px 0;text-align:center"><a href="${href}" style="display:inline-block;background:linear-gradient(90deg,#E71AA8,#F6A64B);color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-weight:bold">${label}</a></p>`;
const help = `<p style="font-size:14px;color:#555">Need a hand? Just reply to this email or chat with us on <a href="${WA}">WhatsApp (+234 913 455 9428)</a>.</p>`;
const foot = (why, token) => `<p style="margin-top:26px;font-size:12px;color:#888">${why} <a href="${SITE}/unsubscribe?f=${token}" style="color:#888">Unsubscribe</a></p>`;
const pkgOf = (p) => (PACKAGES[p] ? p : 'regular');
const hi = (l) => `<p>Hi ${esc(l.first_name) || 'there'},</p>`;
const perks = (p) => `<ul style="padding-left:20px;margin:8px 0">${PACKAGES[p].perks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

const WHY_PAY = 'You are receiving this because you started registering at Sommyart Academy.';
const WHY_SUB = 'You are receiving this because you subscribed to Sommyart Academy updates.';

// Each template returns { subject, html }. l = { first_name, package, track, step, unsub_token }.
const T = {
  payment: [
    (l) => { const p = pkgOf(l.package); const P = PACKAGES[p]; return {
      subject: 'You were one step away from joining Sommyart Academy',
      html: wrap('You were so close! 🎓', `${hi(l)}<p>We noticed you started to register for the <b>${P.name}</b> (${naira(P.price)}), but the payment did not go through.</p><p>This happens sometimes because of a network drop, a card limit or a bank timeout, and it is easy to pick up again. If your bank did send you a debit alert, reply to this email with the details and we will check it for you right away.</p>${btn(`${SITE}/enroll/${p}`, 'Complete my registration')}<p>You can pay by card, bank transfer or USSD on Paystack, and your classroom access arrives by email as soon as it is confirmed. If you prefer, you can also pay by manual bank transfer and upload your receipt.</p>${help}${foot(WHY_PAY, l.unsub_token)}`) }; },
    (l) => { const p = pkgOf(l.package); const P = PACKAGES[p]; return {
      subject: `What you get with the ${P.name}`,
      html: wrap('Still thinking it over?', `${hi(l)}<p>Here is what comes with the <b>${P.name}</b> at ${naira(P.price)}:</p>${perks(p)}<p>You learn at your own pace, practise on real projects, and earn a certificate when you finish a course.</p>${btn(`${SITE}/enroll/${p}`, `Join with the ${P.name}`)}<p>Have a question first? Ask us anything and we will answer honestly.</p>${help}${foot(WHY_PAY, l.unsub_token)}`) }; },
    (l) => { const p = pkgOf(l.package); const other = p === 'vip' ? 'regular' : 'vip'; return {
      subject: 'Last reminder about your Sommyart Academy registration',
      html: wrap('A last note from us', `${hi(l)}<p>This is our last reminder about your unfinished registration, and then we will leave you alone.</p><p>If something stopped you, such as a payment problem, the price, or not being sure which package fits, tell us and we will sort it out with you. Many students start with the <b>${PACKAGES.regular.name}</b> (${naira(PACKAGES.regular.price)}) and upgrade later.</p>${btn(`${SITE}/enroll/${p}`, 'Finish my registration')}<p style="text-align:center;font-size:14px"><a href="${SITE}/enroll/${other}">Prefer the ${PACKAGES[other].name} (${naira(PACKAGES[other].price)}) instead?</a></p>${help}${foot(WHY_PAY, l.unsub_token)}`) }; },
  ],
  form: [
    (l) => { const p = pkgOf(l.package); const P = PACKAGES[p]; return {
      subject: 'Finish your Sommyart Academy registration',
      html: wrap('Your registration is waiting', `${hi(l)}<p>You started registering for the <b>${P.name}</b> (${naira(P.price)}) but did not finish. It only takes about two minutes to complete.</p>${btn(`${SITE}/enroll/${p}`, 'Continue my registration')}<p>Pay securely by card, bank transfer or USSD and get your classroom access by email right away.</p>${help}${foot(WHY_PAY, l.unsub_token)}`) }; },
    (l) => { const p = pkgOf(l.package); return {
      subject: 'Questions before you enroll? We have answers',
      html: wrap('Quick answers before you decide', `${hi(l)}<p>Here are the questions we hear most often:</p><p><b>Do I need experience?</b><br>No. The courses are beginner friendly and you learn step by step.</p><p><b>How do I pay?</b><br>Card, bank transfer or USSD on Paystack with instant access, or a manual bank transfer with a receipt upload.</p><p><b>Do I get a certificate?</b><br>Yes, when you complete a course.</p><p><b>What if I get stuck?</b><br>Our team and the WhatsApp community are there to help you.</p>${btn(`${SITE}/enroll/${p}`, 'Start learning today')}${help}${foot(WHY_PAY, l.unsub_token)}`) }; },
  ],
  nurture: [
    (l) => ({
      subject: 'Which AI skill should you learn first?',
      html: wrap('Pick your first AI skill 🚀', `${hi(l)}<p>Thanks for joining the Sommyart Academy community. If you are wondering where to start, here are the paths most of our students choose:</p><ul style="padding-left:20px"><li><b>Create:</b> AI art, AI photo editing, AI video creation and AI voice-overs</li><li><b>Build:</b> web development with AI, no-code apps and AI automation</li><li><b>Earn:</b> digital marketing, AI content creation and social media management</li></ul><p>All of them are taught in plain language, so you can begin even if you have never used AI tools before.</p>${btn(`${SITE}/courses`, 'Browse the courses')}${help}${foot(WHY_SUB, l.unsub_token)}`) }),
    (l) => ({
      subject: 'Regular or VIP? Which Sommyart Academy package fits you',
      html: wrap('Choosing your package', `${hi(l)}<p>Here is how our two packages compare, so you can pick with confidence:</p><p><b>${PACKAGES.regular.name} (${naira(PACKAGES.regular.price)})</b></p>${perks('regular')}<p><b>${PACKAGES.vip.name} (${naira(PACKAGES.vip.price)})</b></p>${perks('vip')}${btn(`${SITE}/pricing`, 'See packages and enroll')}<p>Not sure which one? Message us on WhatsApp and we will help you choose.</p>${help}${foot(WHY_SUB, l.unsub_token)}`) }),
    (l) => ({
      subject: 'Ready when you are',
      html: wrap('Your AI journey can start today', `${hi(l)}<p>If you have been waiting for the right moment to learn AI skills, today is a good day to begin. A few hours a week is enough to build something real.</p>${btn(`${SITE}/pricing`, 'Choose my package')}<p>Want to read first? Our <a href="${SITE}/blog">blog</a> has free tutorials and tips. And if you have any question at all, we are one message away.</p>${help}${foot(WHY_SUB, l.unsub_token)}`) }),
  ],
};

export const SAMPLE_LEAD = { first_name: 'Josiah', package: 'vip', unsub_token: '00000000-0000-0000-0000-000000000000' };
export function buildFollowup(l) { const f = T[l.track]?.[l.step]; return f ? f(l) : null; }
export function allSamples() { return Object.entries(T).flatMap(([track, fns]) => fns.map((f, step) => ({ track, step, ...f({ ...SAMPLE_LEAD, track, step }) }))); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function runFollowups({ max = 40, dry = false } = {}) {
  const k = process.env.ADMIN_KEY;
  const sync = (await supabase.rpc('followup_sync', { k })).data;
  const { data: due, error } = await supabase.rpc('followup_due', { k, n: max });
  if (error) return { error: error.message, sync };
  const out = { sync, due: (due || []).length, sent: 0, would: [], errors: 0 };
  const seen = new Set();
  for (const l of due || []) {
    if (seen.has(l.email)) continue; seen.add(l.email);
    const t = buildFollowup(l); if (!t) continue;
    if (dry) { out.would.push({ email: l.email, track: l.track, step: l.step + 1, subject: t.subject }); continue; }
    try {
      const r = await send(l.email, t.subject, t.html);
      if (r?.skipped) { out.errors++; continue; }
      let m = await supabase.rpc('followup_mark', { k, p_id: l.id, p_subject: t.subject });
      if (m.error) m = await supabase.rpc('followup_mark', { k, p_id: l.id, p_subject: t.subject });
      out.sent++;
    } catch { out.errors++; }
    await wait(600);
  }
  return out;
}
