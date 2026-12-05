import webpush from 'web-push';
import { supabase } from '@/lib/supabase';
const pub = () => process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY;
export const pushReady = () => !!(pub() && process.env.VAPID_PRIVATE_KEY);
// Sends one notification to every device in the audience; removes devices that are gone.
export async function sendPush(audience, payload) {
  if (!pushReady()) return { sent: 0, failed: 0, ready: false };
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:sommyartacademy@gmail.com', pub(), process.env.VAPID_PRIVATE_KEY);
  const k = process.env.ADMIN_KEY; const { data: subs } = await supabase.rpc('push_targets', { k, p_audience: audience });
  const body = JSON.stringify(payload); const dead = []; let sent = 0, failed = 0;
  for (let i = 0; i < (subs || []).length; i += 50) {
    await Promise.all(subs.slice(i, i + 50).map(async s => {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, { TTL: 86400, urgency: 'high' }); sent++; }
      catch (e) { failed++; if (e.statusCode === 404 || e.statusCode === 410) dead.push(s.endpoint); }
    }));
  }
  if (dead.length) await supabase.rpc('push_drop', { k, p_endpoints: dead });
  return { sent, failed, removed: dead.length, ready: true };
}
