import { supabase } from './supabase';
import { psFetch } from './paystack';
import { issueReceipt } from './receipts';
import { send, tplMcPaid, wrap } from './mail';
const K = () => process.env.ADMIN_KEY;
export async function mcConfirm(token, method, ref) {
  const { data, error } = await supabase.rpc('mco_mark_paid', { k: K(), p_token: token, p_method: method, p_ref: ref || null });
  if (error || !data || data.error) return { ok: false, reason: data?.error || 'Could not confirm' };
  if (!data.already) {
    const o = data.order;
    const site = process.env.SITE_URL || 'https://www.sommyartacademy.site';
    if (data.kind === 'recorded') await send(o.email, `You're in! ${data.title} 🎉`, wrap('Your course is ready 🎉', `<p>Hi ${String(o.name).split(' ')[0].replace(/[<>&]/g, '')},</p><p>Thank you! We've received your payment of <b>₦${Number(o.amount).toLocaleString('en-NG')}</b> for <b>${data.title}</b>.</p><p><b>How to start watching:</b></p><ol><li>Go to <a href="${site}/student">${site.replace('https://', '')}/student</a>.</li><li>Log in, or tap <b>Create account</b> if you're new. Use this same email: <b>${o.email}</b>.</li><li>Open <b>My courses</b> and start the course. Your progress saves automatically, and you get a certificate when you finish.</li></ol><p style="text-align:center;margin:20px 0"><a href="${site}/learn${data.lms_slug ? '/' + data.lms_slug : ''}" style="display:inline-block;background:linear-gradient(90deg,#18B9E8,#2459D7);color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">Start the course</a></p><p>Questions? Reply to this email or WhatsApp +234 913 455 9428.<br>Sommyart Academy</p>`)).catch(() => {});
    else await send(o.email, `You're in! ${data.title} 🎉`, tplMcPaid(o, data.title, data.date_text, data.wa_link)).catch(() => {});
    if (data.wa_link) await supabase.rpc('mco_link_sent', { k: K(), p_ids: [o.id] });
    await issueReceipt({ kind: 'masterclass', source_id: o.id, name: o.name, email: o.email, item: data.title, amount: o.amount, method, reference: ref || o.paystack_ref, paid_at: o.paid_at });
    await send(process.env.ADMIN_EMAIL || 'josiahbenmoshe@gmail.com', `💰 ${data.title}: ${o.name} paid ₦${o.amount.toLocaleString('en-NG')} (${method})`, wrap('Masterclass payment', `<p><b>${o.name}</b> (${o.email}, ${o.phone}) paid ₦${o.amount.toLocaleString('en-NG')} for ${data.title} via ${method}.${data.wa_link ? ' The WhatsApp group link was emailed.' : data.kind === 'recorded' ? ' They were emailed how to open the course in their portal.' : ' <b>No WhatsApp link is set yet.</b> Add it in admin → Masterclass sales, then tap "Email group link".'}</p>`)).catch(() => {});
  }
  return { ok: true, already: !!data.already, order: data.order };
}
export async function mcVerifyPaystack(token, ref) {
  if (!/^MC-[A-Za-z0-9-]+$/.test(ref || '')) return { ok: false, reason: 'Invalid reference' };
  const { data: o } = await supabase.rpc('mco_by_token', { k: K(), p_token: String(token || '') });
  if (!o?.id || o.paystack_ref !== ref) return { ok: false, reason: 'Reference does not match this order' };
  const v = await psFetch(`/transaction/verify/${encodeURIComponent(ref)}`);
  if (!v.status || v.data?.status !== 'success') return { ok: false, reason: v.data?.gateway_response || 'Payment not completed' };
  if (v.data.currency !== 'NGN' || v.data.amount < o.amount * 100) return { ok: false, reason: 'Unexpected amount' };
  return mcConfirm(token, 'paystack', ref);
}
