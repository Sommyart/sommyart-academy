'use client';
import { useEffect, useState } from 'react';
const api = async (body) => { const r = await fetch('/api/admin/mcsales', { method: 'POST', body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Failed'); return j; };
const N = (n) => '₦' + Number(n || 0).toLocaleString('en-NG');
export default function McSalesTab({ setMsg }) {
  const [ov, setOv] = useState({ email: '', price: '' }); const [pl, setPl] = useState({ email: '', name: '' }); const [link, setLink] = useState('');
  const [d, setD] = useState(null); const [busy, setBusy] = useState(''); const [ed, setEd] = useState(null); const [f, setF] = useState('paid');
  const load = async () => { try { const j = await api({ type: 'list' }); setD(j); if (!ed) setEd(j.products[0] || null); } catch (x) { setMsg('✗ ' + x.message); } };
  useEffect(() => { load(); }, []);
  if (!d) return <p>Loading…</p>;
  const p = ed; const orders = d.orders.filter(o => o.product_slug === p?.slug);
  const paid = orders.filter(o => o.status === 'paid'); const total = paid.reduce((a, o) => a + o.amount, 0);
  const shown = orders.filter(o => f === 'all' || o.status === f || (f === 'pending' && o.status === 'pending'));
  const run = async (key, body, ok) => { setBusy(key); setMsg(''); try { const j = await api(body); await load(); setMsg(ok(j)); } catch (x) { setMsg('✗ ' + x.message); } setBusy(''); };
  return (<div>
    {d.products.length > 1 && <select style={{ maxWidth: 900, marginBottom: 12 }} value={p?.slug || ''} onChange={e => setEd(d.products.find(x => x.slug === e.target.value))}>{d.products.map(x => <option key={x.slug} value={x.slug}>{x.title}</option>)}</select>}
    {p && <div className="formcard" style={{ maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><div><b>{p.title}</b><br /><small style={{ color: '#666' }}>Sales page: <a href={`/masterclass/${p.slug}`} target="_blank">sommyartacademy.site/masterclass/{p.slug}</a></small></div>
        <div style={{ textAlign: 'right' }}><b style={{ fontSize: 22 }}>{N(total)}</b><br /><small>{paid.length} paid</small></div></div>
      <div className="lp-grid" style={{ marginTop: 12 }}>
        <div><label>Price (₦)</label><input type="number" value={p.price} onChange={e => setEd({ ...p, price: e.target.value })} /></div>
        {p.kind !== 'recorded' && <div><label>Date & time shown</label><input value={p.date_text} onChange={e => setEd({ ...p, date_text: e.target.value })} /></div>}
      </div>
      <div className="lp-grid">
        <div><label>Early bird price (₦, optional)</label><input type="number" value={p.early_price ?? ''} onChange={e => setEd({ ...p, early_price: e.target.value })} /></div>
        <div><label>Early bird ends (end of this day, Lagos time)</label><input type="date" value={p.early_until ? new Date(p.early_until).toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' }) : ''} onChange={e => setEd({ ...p, early_until: e.target.value ? e.target.value + 'T23:59:59+01:00' : '' })} /></div>
      </div>
      {p.kind !== 'recorded' && <><label>WhatsApp group link (emailed after payment)</label><input placeholder="https://chat.whatsapp.com/..." value={p.wa_link || ''} onChange={e => setEd({ ...p, wa_link: e.target.value })} /></>}
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400, marginTop: 10 }}><input type="checkbox" style={{ width: 18, height: 18 }} checked={!!p.active} onChange={e => setEd({ ...p, active: e.target.checked })} /> Registration open</label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button className="btn btn-primary sm" disabled={!!busy} onClick={() => run('save', { type: 'save', product: p }, () => '✓ Saved.')}>{busy === 'save' ? 'Saving…' : 'Save'}</button>
        {p.kind !== 'recorded' && <button className="btn btn-dark sm" disabled={!!busy || !p.wa_link} onClick={() => confirm('Email the WhatsApp group link to paid buyers who have not received it yet?') && run('send', { type: 'send-link', slug: p.slug }, j => `✓ Group link emailed to ${j.sent} buyer(s).`)}>💬 Email group link to new buyers</button>}
        {p.kind !== 'recorded' && <button className="btn sm" style={{ border: '1px solid #ddd' }} disabled={!!busy || !p.wa_link} onClick={() => confirm(`Email the WhatsApp group link to ALL ${paid.length} paid buyers again?`) && run('send', { type: 'send-link', slug: p.slug, all: true }, j => `✓ Group link emailed to ${j.sent} buyer(s).`)}>Resend to all paid</button>}
      </div>
      {p.kind !== 'recorded' && !p.wa_link && <p className="note" style={{ color: '#b26a00' }}>⚠️ No WhatsApp link yet. Buyers are told it's coming. Add it and tap "Email group link to new buyers".</p>}
      <div style={{ borderTop: '1px solid #eee', marginTop: 16, paddingTop: 12 }}>
        <b>🎯 Special prices for individual people</b><p className="note">Anyone who registers with one of these emails pays this price instead. Students on this list must pay too.</p>
        {(d.overrides || []).filter(x => x.product_slug === p.slug).map(x => <div key={x.email} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, padding: '4px 0' }}><span style={{ flex: 1 }}>{x.email}: <b>{N(x.price)}</b></span><button className="btn sm" style={{ border: '1px solid #f2b8b8', color: '#c0262d' }} disabled={!!busy} onClick={() => run('ov', { type: 'override', slug: p.slug, email: x.email, remove: true }, () => '✓ Special price removed.')}>Remove</button></div>)}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}><input style={{ flex: '2 1 200px' }} type="email" placeholder="their email" value={ov.email} onChange={e => setOv({ ...ov, email: e.target.value })} /><input style={{ flex: '1 1 100px' }} type="number" placeholder="₦ price" value={ov.price} onChange={e => setOv({ ...ov, price: e.target.value })} /><button className="btn btn-dark sm" disabled={!!busy || !ov.email || ov.price === ''} onClick={() => run('ov', { type: 'override', slug: p.slug, ...ov }, () => { setOv({ email: '', price: '' }); return '✓ Special price saved.'; })}>Add</button></div>
        <b style={{ display: 'block', marginTop: 14 }}>🔗 Personal payment link</b><p className="note">Creates a checkout link for one person (at their special price if they have one) that you can send by WhatsApp or email.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><input style={{ flex: '1 1 140px' }} placeholder="their name" value={pl.name} onChange={e => setPl({ ...pl, name: e.target.value })} /><input style={{ flex: '2 1 200px' }} type="email" placeholder="their email" value={pl.email} onChange={e => setPl({ ...pl, email: e.target.value })} /><button className="btn btn-primary sm" disabled={!!busy || !pl.email} onClick={() => run('pl', { type: 'paylink', slug: p.slug, ...pl }, j => { setLink(j.url); return '✓ Payment link ready below.'; })}>Create link</button></div>
        {link && <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}><input readOnly value={link} onFocus={e => e.target.select()} /><button className="btn sm" style={{ border: '1px solid #ddd' }} onClick={() => navigator.clipboard?.writeText(link)}>Copy</button></div>}
      </div>
    </div>}
    <div style={{ display: 'flex', gap: 6, margin: '16px 0 10px', flexWrap: 'wrap' }}>{[['paid', 'Paid'], ['pending', 'Awaiting payment'], ['rejected', 'Rejected'], ['all', 'All']].map(([k, l]) => <button key={k} className="btn sm" style={{ border: '1px solid #ddd', background: f === k ? '#3B3591' : '#fff', color: f === k ? '#fff' : 'inherit' }} onClick={() => setF(k)}>{l} ({k === 'all' ? orders.length : orders.filter(o => o.status === k).length})</button>)}</div>
    <div style={{ maxWidth: 900 }}>{shown.length ? shown.map(o => <div key={o.id} className="row-card">
      <div><b>{o.name}</b> <span className={'pill ' + ({ paid: 'approved', pending: 'pending', rejected: 'rejected' }[o.status])}>{o.status}</span> {o.status === 'paid' && (o.link_sent_at ? <span className="pill approved">group link sent</span> : <span className="pill pending">link not sent</span>)}
        <div style={{ fontSize: 13, color: '#555' }}>{o.email} · {o.phone} · {N(o.amount)} · {o.pay_method || 'not paid yet'} · {new Date(o.created_at).toLocaleString('en-NG')}</div></div>
      <div className="acts">{o.status === 'pending' && o.receipt_path && <><a className="btn btn-dark sm" href={`/api/admin/receipt?p=${encodeURIComponent(o.receipt_path)}`} target="_blank" rel="noreferrer">View receipt</a>
        <button className="btn btn-primary sm" disabled={!!busy} onClick={() => confirm(`Confirm ${o.name}'s ${N(o.amount)} payment and email them?`) && run('c' + o.id, { type: 'confirm', token: o.token }, () => `✓ ${o.name} confirmed and emailed.`)}>Confirm payment</button></>}
        {o.status === 'pending' && <button className="btn sm" style={{ border: '1px solid #f2b8b8', color: '#c0262d' }} disabled={!!busy} onClick={() => confirm(`Reject ${o.name}'s order?`) && run('r' + o.id, { type: 'reject', id: o.id }, () => '✓ Rejected.')}>Reject</button>}</div>
    </div>) : <p className="note">Nothing here yet.</p>}</div>
  </div>);
}
