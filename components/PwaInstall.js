'use client';
import { useEffect, useState } from 'react';
// Registers the service worker and offers an "Install the app" bar on Android/desktop Chrome.
export default function PwaInstall() {
  const [evt, setEvt] = useState(null);
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    let dismissed = false; try { dismissed = localStorage.getItem('sa-install-dismissed') === '1'; } catch {}
    const h = (e) => { e.preventDefault(); if (!dismissed && !location.pathname.startsWith('/admin')) setEvt(e); };
    window.addEventListener('beforeinstallprompt', h); return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  if (!evt) return null;
  const close = () => { setEvt(null); try { localStorage.setItem('sa-install-dismissed', '1'); } catch {} };
  return (<div className="pwa-bar" role="dialog" aria-label="Install the Sommyart Academy app">
    <img src="/app-icon-192.png" alt="" /><span><b>Get the Sommyart Academy app</b><small>Your courses and library, one tap away</small></span>
    <button className="btn btn-primary sm" onClick={async () => { evt.prompt(); await evt.userChoice.catch(() => {}); close(); }}>Install</button>
    <button className="pwa-x" aria-label="Not now" onClick={close}>×</button>
  </div>);
}
