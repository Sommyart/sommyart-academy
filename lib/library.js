import { supabase } from './supabase';
import { psFetch } from './paystack';
import { issueReceipt } from './receipts';
import { send, wrap, SITE_URL } from './mail';
const K = () => process.env.ADMIN_KEY;
const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const readerUrl = (bookId, token) => `${SITE_URL}/library/read/${bookId}${token ? `?o=${token}` : ''}`;
// Verify a Paystack library payment (refs start with LB-), mark the order paid once, and email the reader link.
export async function libVerify(ref) {
  if (!/^LB-[A-Za-z0-9-]+$/.test(ref || '')) return { ok: false, reason: 'Invalid reference' };
  const v = await psFetch(`/transaction/verify/${encodeURIComponent(ref)}`);
  if (!v.status || v.data?.status !== 'success') return { ok: false, reason: v.data?.gateway_response || 'Payment not completed' };
  if (v.data.currency !== 'NGN') return { ok: false, reason: 'Unexpected currency' };
  const { data, error } = await supabase.rpc('lib_order_paid', { k: K(), p_ref: ref, p_kobo: v.data.amount });
  if (error || !data || data.error) return { ok: false, reason: data?.error || 'Could not confirm' };
  const o = data.order; const b = data.book || {};
  if (!data.already) {
    const url = readerUrl(o.book_id, o.token);
    await send(o.email, `Your ebook is ready: ${b.title} 📚`, wrap('Your ebook is ready 📚', `<p>Hi ${esc(String(o.name).split(' ')[0])},</p><p>Thank you for buying <b>${esc(b.title)}</b>${b.author ? ` by ${esc(b.author)}` : ''}. You can read it any time with your personal link below.</p><p style="text-align:center;margin:20px 0"><a href="${url}" style="display:inline-block;background:linear-gradient(90deg,#18B9E8,#2459D7);color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">📖 Read my ebook</a></p><p style="font-size:13px;color:#666">Keep this email: the link is personal to you, so please don't share it. If you create a <a href="${SITE_URL}/student">student portal account</a> with this same email (${esc(o.email)}), the book also appears in your library there.</p><p>Happy reading!<br>Sommyart Academy</p>`)).catch(() => {});
    await issueReceipt({ kind: 'library', source_id: o.id, name: o.name, email: o.email, item: `Ebook: ${b.title}`, amount: o.amount, method: 'paystack', reference: ref, paid_at: o.paid_at });
    await send(process.env.ADMIN_EMAIL || 'josiahbenmoshe@gmail.com', `📚 Ebook sold: ${b.title} (₦${Number(o.amount).toLocaleString('en-NG')})`, wrap('Ebook sale', `<p><b>${esc(o.name)}</b> (${esc(o.email)}${o.phone ? ', ' + esc(o.phone) : ''}) bought <b>${esc(b.title)}</b> for ₦${Number(o.amount).toLocaleString('en-NG')} via Paystack. Their reading link was emailed automatically.</p>`)).catch(() => {});
  }
  return { ok: true, order: o, book: b };
}
