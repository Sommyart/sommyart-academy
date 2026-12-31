'use client';
import { useEffect, useRef, useState } from 'react';
// Happy New Year banner + fireworks. Switches itself on at midnight Lagos time (1 Jan 2027) and off on 4 Jan.
// Preview any time with ?newyear=1 on any page.
const START = Date.parse('2027-01-01T00:00:00+01:00'), END = Date.parse('2027-01-04T00:00:00+01:00');
const MSG = '🎆 Happy New Year 2027 from Sommyart Academy! May this year bring you new skills, new income and big wins 🎉';
export default function NewYear() {
  const [on, setOn] = useState(false); const [shut, setShut] = useState(false); const cv = useRef(null);
  useEffect(() => {
    const preview = /[?&]newyear=1/.test(location.search); let t;
    const check = () => { const n = Date.now(); if (preview || (n >= START && n < END)) setOn(true); else if (n < START) t = setTimeout(check, Math.min(START - n, 2147483647)); };
    check(); return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!on || shut) return; document.body.style.paddingTop = '36px'; return () => { document.body.style.paddingTop = ''; };
  }, [on, shut]);
  useEffect(() => {
    if (!on || shut || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = cv.current; if (!c) return; const g = c.getContext('2d'); let W, H, raf, parts = [], rockets = [], last = 0, end = performance.now() + 25000;
    const fit = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; fit(); addEventListener('resize', fit);
    const cols = ['#ffd166', '#ff5fc8', '#5ad1ff', '#ffffff', '#9b8cff', '#7dffb0'];
    const launch = () => rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -(H * 0.011 + Math.random() * H * 0.004), ty: H * (0.15 + Math.random() * 0.35), col: cols[(Math.random() * cols.length) | 0] });
    const boom = (x, y, col) => { const n = 60; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, s = 1.5 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col: Math.random() < 0.3 ? '#fff' : col }); } };
    const tick = (now) => {
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      if (now < end && now - last > 380) { last = now; launch(); if (Math.random() < 0.4) launch(); }
      rockets = rockets.filter(r => { r.y += r.vy; g.fillStyle = r.col; g.fillRect(r.x, r.y, 3, 8); if (r.y <= r.ty) { boom(r.x, r.y, r.col); return false; } return true; });
      parts = parts.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.vx *= 0.985; p.life -= 0.013; g.globalAlpha = Math.max(p.life, 0); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, 2.2, 0, 6.283); g.fill(); return p.life > 0; });
      g.globalAlpha = 1;
      if (now < end || parts.length || rockets.length) raf = requestAnimationFrame(tick); else g.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
  }, [on, shut]);
  if (!on || shut) return null;
  return (<>
    <style>{`@keyframes nyScroll{from{transform:translateX(100%)}to{transform:translateX(-100%)}}@media (prefers-reduced-motion:reduce){.ny-t{animation:none!important;transform:none!important;white-space:normal!important}}`}</style>
    <canvas ref={cv} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 9998, pointerEvents: 'none' }} />
    <div role="status" style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 36, zIndex: 9999, background: 'linear-gradient(90deg,#3B3591,#D63AAF)', color: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', fontWeight: 600, fontSize: 14 }}>
      <div className="ny-t" style={{ whiteSpace: 'nowrap', paddingRight: 40, animation: 'nyScroll 22s linear infinite', willChange: 'transform' }}>{MSG}</div>
      <button onClick={() => setShut(true)} aria-label="Close" style={{ position: 'absolute', right: 0, top: 0, height: 36, width: 38, border: 0, background: 'linear-gradient(90deg,transparent,#D63AAF 40%)', color: '#fff', fontSize: 20, cursor: 'pointer' }}>×</button>
    </div>
  </>);
}
