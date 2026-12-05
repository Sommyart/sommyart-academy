'use client';
// Bell with unread count for logged-in students, plus a one-time card asking them to turn on phone notifications.
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const b64 = (s) => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
async function subscribe() {
  const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) });
  await fetch('/api/push/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub) });
}
export default function NotifBell() {
  const path = usePathname() || ''; const [d, setD] = useState(null); const [open, setOpen] = useState(false); const [ask, setAsk] = useState(false); const [iosHint, setIosHint] = useState(false); const [busy, setBusy] = useState(false);
  const load = async () => { try { const r = await (await fetch('/api/notifications', { cache: 'no-store' })).json(); setD(r); try { if (navigator.setAppBadge) r.unread ? navigator.setAppBadge(r.unread) : navigator.clearAppBadge(); } catch {} } catch {} };
  useEffect(() => { if (!document.cookie.split('; ').includes('sa_sf=1')) { setD(null); return; } load(); }, [path]);
  useEffect(() => {
    if (!d?.student || !KEY) return;
    const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (!supported) { if (ios && !standalone && store.get('sa_np') !== 'no') setIosHint(true); return; }
    if (Notification.permission === 'granted') { subscribe().catch(() => {}); return; }
    if (Notification.permission === 'default' && store.get('sa_np') !== 'no' && Number(store.get('sa_np_t') || 0) < Date.now() - 3 * 864e5) setAsk(true);
  }, [d?.student]);
  if (!d?.student) return null;
  const enable = async () => { setBusy(true); try { const p = await Notification.requestPermission(); if (p === 'granted') await subscribe(); else store.set('sa_np', 'no'); } catch {} setBusy(false); setAsk(false); };
  const later = () => { store.set('sa_np_t', String(Date.now())); setAsk(false); setIosHint(false); };
  const toggle = async () => { const o = !open; setOpen(o); if (o && d.unread) { await fetch('/api/notifications', { method: 'POST' }); setD({ ...d, unread: 0, items: d.items.map(i => ({ ...i, new: false })) }); try { navigator.clearAppBadge && navigator.clearAppBadge(); } catch {} } };
  return (<span style={{ position: 'relative', display: 'inline-flex' }}>
    <button onClick={toggle} aria-label={`Notifications${d.unread ? `, ${d.unread} new` : ''}`} style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: 22, position: 'relative', padding: '4px 6px' }}>🔔
      {d.unread > 0 && <span style={{ position: 'absolute', top: 0, right: 0, background: '#E5484D', color: '#fff', borderRadius: 10, fontSize: 11, fontWeight: 700, minWidth: 18, height: 18, lineHeight: '18px', textAlign: 'center', padding: '0 4px' }}>{d.unread > 9 ? '9+' : d.unread}</span>}
    </button>
    {open && <div style={{ position: 'absolute', right: 0, top: 40, width: 'min(330px, 90vw)', maxHeight: 420, overflowY: 'auto', background: '#fff', borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,.18)', zIndex: 60, textAlign: 'left' }}>
      <div style={{ padding: '12px 14px', borderBottom: '1px solid #eee', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>Notifications {typeof Notification !== 'undefined' && Notification.permission !== 'granted' && KEY && <button onClick={enable} style={{ border: 0, background: 'none', color: '#3B2B9B', cursor: 'pointer', fontSize: 13 }}>Turn on phone alerts</button>}</div>
      {!d.items.length && <p style={{ padding: 14, color: '#666', margin: 0 }}>No notifications yet.</p>}
      {d.items.map(i => <a key={i.id} href={i.url || '/learn'} style={{ display: 'block', padding: '10px 14px', borderBottom: '1px solid #f3f3f3', color: '#222', textDecoration: 'none', background: i.new ? '#F4F1FF' : '#fff' }}><b style={{ fontSize: 14 }}>{i.title}</b>{i.body && <div style={{ fontSize: 13, color: '#555', marginTop: 2 }}>{i.body}</div>}<small style={{ color: '#999' }}>{new Date(i.date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}</small></a>)}
    </div>}
    {(ask || iosHint) && <div role="dialog" style={{ position: 'fixed', left: 16, right: 16, bottom: 16, maxWidth: 420, margin: '0 auto', background: '#fff', borderRadius: 14, boxShadow: '0 12px 40px rgba(0,0,0,.25)', padding: 16, zIndex: 70, textAlign: 'left' }}>
      <b style={{ fontSize: 16 }}>🔔 Turn on notifications</b>
      {ask ? <><p style={{ margin: '6px 0 12px', fontSize: 14, color: '#444' }}>Get an alert on your phone when new lessons, classes and announcements are posted.</p>
        <div style={{ display: 'flex', gap: 8 }}><button className="btn btn-primary sm" disabled={busy} onClick={enable}>{busy ? 'Turning on…' : 'Allow notifications'}</button><button className="btn sm" onClick={later}>Not now</button></div></>
      : <><p style={{ margin: '6px 0 12px', fontSize: 14, color: '#444' }}>On iPhone, first add this site to your Home Screen: tap the Share button, then “Add to Home Screen”. Open the app from there and you can turn on notifications.</p><button className="btn sm" onClick={later}>OK</button></>}
    </div>}
  </span>);
}
