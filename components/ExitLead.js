'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
// Friendly "before you go" email capture. Shown once a week at most, only on public marketing pages,
// never to signed-in students. People who subscribe here start the course follow-up emails.
const SHOW_ON = /^\/($|courses|pricing|blog|library|about)/;
const KEY = 'sa_xl';
export default function ExitLead() {
  const path = usePathname();
  const [open, setOpen] = useState(false); const [email, setEmail] = useState(''); const [name, setName] = useState(''); const [st, setSt] = useState('');
  useEffect(() => {
    if (!SHOW_ON.test(path || '/')) return;
    let skip = false;
    try { if (document.cookie.includes('sa_sf=1')) skip = true; const t = Number(localStorage.getItem(KEY) || 0); if (t && Date.now() < t) skip = true; if (sessionStorage.getItem('sa_xs')) skip = true; } catch {}
    if (skip) return;
    let armed = false; let shown = false;
    const show = () => { if (shown) return; shown = true; setOpen(true); try { sessionStorage.setItem('sa_xs', '1'); localStorage.setItem(KEY, String(Date.now() + 7 * 864e5)); } catch {} };
    const arm = setTimeout(() => { armed = true; }, 8000);
    const onOut = (e) => { if (armed && e.clientY <= 0 && !e.relatedTarget) show(); };
    const slow = setTimeout(show, 55000);
    document.addEventListener('mouseout', onOut);
    return () => { clearTimeout(arm); clearTimeout(slow); document.removeEventListener('mouseout', onOut); };
  }, [path]);
  useEffect(() => { if (!open) return; const k = (e) => e.key === 'Escape' && setOpen(false); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [open]);
  if (!open) return null;
  async function go(e) {
    e.preventDefault(); setSt('busy');
    try { const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name, source: 'exit-popup' }) }); setSt(r.ok ? 'ok' : 'err'); if (r.ok) try { localStorage.setItem(KEY, String(Date.now() + 365 * 864e5)); } catch {} }
    catch { setSt('err'); }
  }
  return (<div role="dialog" aria-modal="true" aria-label="Get free AI tips" onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(23,23,42,.55)', zIndex: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
    <div className="formcard" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420, width: '100%', position: 'relative', textAlign: 'center' }}>
      <button type="button" onClick={() => setOpen(false)} aria-label="Close" style={{ position: 'absolute', top: 10, right: 12, background: 'none', border: 0, fontSize: 24, lineHeight: 1, cursor: 'pointer', color: '#666' }}>×</button>
      {st === 'ok' ? <><h2 style={{ fontSize: 22 }}>🎉 You're in!</h2><p className="sub" style={{ margin: '10px 0 16px' }}>Check your inbox for a welcome note. We'll send you free AI tips and tell you when new courses open.</p><a className="btn btn-primary" href="/courses" style={{ justifyContent: 'center' }}>Browse courses</a></> : <>
        <h2 style={{ fontSize: 22 }}>Before you go 👋</h2>
        <p className="sub" style={{ margin: '10px 0 16px' }}>Get free AI tips, tutorials and new course updates from Sommyart Academy. No spam, and you can unsubscribe anytime.</p>
        <form onSubmit={go} style={{ display: 'grid', gap: 10 }}>
          <input placeholder="First name" value={name} onChange={(e) => setName(e.target.value)} aria-label="First name" />
          <input required type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
          <button className="btn btn-primary" disabled={st === 'busy'} style={{ justifyContent: 'center' }}>{st === 'busy' ? 'Joining…' : 'Send me free tips'}</button>
          {st === 'err' && <p className="err">Please check your email and try again.</p>}
        </form>
        <button type="button" onClick={() => setOpen(false)} style={{ background: 'none', border: 0, marginTop: 12, color: '#888', cursor: 'pointer', fontSize: 13 }}>No thanks</button></>}
    </div></div>);
}
