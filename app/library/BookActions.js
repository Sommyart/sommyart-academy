'use client';
import { useState } from 'react';
const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
// Buttons on a book card / book page. me = { active, owned[] } for logged-in students, else null.
export default function BookActions({ book, me, compact }) {
  const owned = !!me?.owned?.includes(book.id); const [has, setHas] = useState(owned); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const [buy, setBuy] = useState(false); const [f, setF] = useState({ name: me?.name || '', email: me?.email || '', phone: '' });
  const post = async (body) => { const r = await fetch('/api/library', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ book: book.id, ...body }) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong'); return j; };
  const read = <a className="btn btn-primary sm" href={`/library/read/${book.id}`}>📖 Read now</a>;
  if (has) return <div className="lib-act">{read}{!compact && <button className="btn sm lib-ghost" disabled={busy} onClick={async () => { setBusy(true); try { await post({ action: 'remove' }); setHas(false); } catch (e) { setErr(e.message); } setBusy(false); }}>Remove from my library</button>}{err && <small className="lib-err">{err}</small>}</div>;
  if (me?.active) return <div className="lib-act"><button className="btn btn-primary sm" disabled={busy} onClick={async () => { setBusy(true); setErr(''); try { await post({ action: 'add' }); setHas(true); } catch (e) { setErr(e.message); } setBusy(false); }}>{busy ? 'Adding…' : '＋ Add to my library (free for students)'}</button>{err && <small className="lib-err">{err}</small>}</div>;
  if (!(book.price > 0)) return <div className="lib-act"><a className="btn btn-primary sm" href="/student">Log in as a student to read</a></div>;
  return (<div className="lib-act">
    {!buy ? <button className="btn btn-primary sm" onClick={() => setBuy(true)}>Buy for {naira(book.price)}</button>
      : <form className="lib-buy" onSubmit={async e => { e.preventDefault(); setBusy(true); setErr(''); try { const { url } = await post({ action: 'buy', ...f }); location.href = url; } catch (x) { setErr(x.message); setBusy(false); } }}>
        <input required placeholder="Full name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
        <input required type="email" placeholder="Email (we send your book here)" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
        <input placeholder="Phone / WhatsApp (optional)" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} />
        <button className="btn btn-primary sm" disabled={busy}>{busy ? 'Opening Paystack…' : `Pay ${naira(book.price)} securely`}</button>
      </form>}
    {!compact && !me && <small className="lib-note">Sommyart Academy student? <a href="/student">Log in</a> to add it free.</small>}
    {err && <small className="lib-err">{err}</small>}
  </div>);
}
