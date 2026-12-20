'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { PACKAGES, naira } from '@/lib/config';
export default function EnrollForm({ pkg, bank, refCode, paystack }) {
  const p = PACKAGES[pkg]; const r = useRouter();
  const [f, setF] = useState({ first: '', surname: '', other: '', email: '', gender: '', phone: '' });
  const [file, setFile] = useState(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [copied, setCopied] = useState(false);
  const ready = bank.number && bank.bank;
  const [method, setMethod] = useState(paystack ? 'paystack' : 'transfer'); const instant = method === 'paystack';
  const [lead, setLead] = useState('');
  const [referred, setReferred] = useState(!!refCode); const [ref, setRef] = useState(refCode || '');
  useEffect(() => { const u = new URLSearchParams(location.search).get('ref'); if (u) { setRef(u.toUpperCase().slice(0, 20)); setReferred(true); return; } try { const r = localStorage.getItem('sa_ref'); if (r) { setRef(r); setReferred(true); } } catch {} }, []);
  async function submit(e) {
    e.preventDefault(); setErr('');
    if (instant) {
      setBusy(true);
      try { const res = await fetch('/api/paystack/init', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, pkg, ref: referred ? ref : '' }) }); const j = await res.json(); if (!res.ok || !j.url) throw new Error(j.error || 'Could not start payment.'); window.location.href = j.url; }
      catch (x) { setErr(x.message); setBusy(false); }
      return;
    }
    if (!file) return setErr('Please upload your payment receipt.');
    if (file.size > 10 * 1024 * 1024) return setErr('Receipt must be under 10MB.');
    setBusy(true);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from('receipts').upload(path, file, { contentType: file.type });
      if (up.error) throw new Error('Upload failed. Use a JPG, PNG or PDF and try again.');
      const res = await fetch('/api/enroll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, pkg, receipt: path, ref: referred ? ref : '' }) });
      const j = await res.json(); if (!res.ok) throw new Error(j.error || 'Something went wrong.');
      r.push(`/thank-you?pkg=${pkg}&name=${encodeURIComponent(f.first)}`);
    } catch (x) { setErr(x.message); setBusy(false); }
  }
  return (<><ol className="stepper">{(instant ? [['Choose package', true], ['Your details', false], ['Pay securely', false]] : [['Choose package', true], ['Transfer payment', false], ['Upload receipt', false]]).map(([t, done], i) => <li key={t} className={done ? 'done' : 'now'}><span>{done ? '✓' : i + 1}</span>{t}</li>)}</ol>
  <div className="grid2" style={{ paddingTop: 10 }}>
    <div>
      <h1 className="h2" style={{fontSize:34}}>You chose the <span className="grad-text">{p.name}</span></h1>
      {paystack && <div className="paymethod" role="radiogroup" aria-label="Payment method">
        <button type="button" className={instant ? 'on' : ''} onClick={() => setMethod('paystack')}><b>💳 Pay instantly</b><small>Card, bank transfer or USSD via Paystack. Instant access.</small></button>
        <button type="button" className={!instant ? 'on' : ''} onClick={() => setMethod('transfer')}><b>🏦 Manual transfer</b><small>Pay to our account and upload your receipt.</small></button>
      </div>}
      {instant ? <div className="bank"><div className="row"><small>Amount</small><b style={{fontSize:22}}>{naira(p.price)}</b></div><p style={{marginTop:10,fontSize:14,opacity:.9}}>🔒 You'll pay on Paystack's secure page. As soon as it's confirmed, your welcome email and Google Classroom access arrive automatically. No receipt needed.</p></div> : <>
      <p className="sub">Transfer exactly <b>{naira(p.price)}</b> to the account below, then upload your receipt.</p>
      <div className="bank">
        {ready ? (<>
          <div className="row"><small>Bank</small><b>{bank.bank}</b></div>
          <div className="row"><small>Account name</small><b>{bank.name}</b></div>
          <div className="row"><small>Account number</small><span><b style={{fontSize:20,letterSpacing:1}}>{bank.number}</b> <button type="button" className="copy-btn" onClick={() => { navigator.clipboard.writeText(bank.number); setCopied(true); }}>{copied ? 'Copied' : 'Copy'}</button></span></div>
          <div className="row"><small>Amount</small><b style={{fontSize:20}}>{naira(p.price)}</b></div>
        </>) : <p>Account details are being updated. Please chat with us on WhatsApp for payment details.</p>}
      </div></>}
      <ul style={{marginTop:20,paddingLeft:18,color:'#555',fontSize:15}}>{p.perks.map(x=><li key={x}>{x}</li>)}</ul>
      <div className="assure">{instant ? <div>⚡ <b>Instant access.</b> Paystack confirms your payment and we email your classroom access right away.</div> : <><div>⏱️ <b>Fast confirmation.</b> We check receipts and send your classroom access by email, usually within a few hours.</div><div>📩 <b>Instant receipt notice.</b> You'll get an email as soon as we receive your upload.</div></>}<div>💬 <b>Need help paying?</b> <a href="https://wa.me/2349134559428" target="_blank" rel="noreferrer">Chat with us on WhatsApp</a> (+234 913 455 9428).</div></div>
      <p className="note"><a href={pkg==='vip'?'/enroll/regular':'/enroll/vip'}>Switch to {pkg==='vip'?'Regular':'VIP'} package</a></p>
    </div>
    <form className="formcard" onSubmit={submit}>
      <span className="eyebrow">{instant ? 'Step 2 · Your details' : 'Step 3 · After paying, upload your receipt'}</span>
      <h2 style={{fontSize:22}}>Your details</h2>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}><div><label>First name</label><input required value={f.first} onChange={e=>setF({...f,first:e.target.value})} placeholder="e.g. Chiamaka" /></div><div><label>Surname</label><input required value={f.surname} onChange={e=>setF({...f,surname:e.target.value})} placeholder="e.g. Okafor" /></div></div>
      <label>Other name <small style={{color:'#888',fontWeight:400}}>(optional)</small></label><input value={f.other} onChange={e=>setF({...f,other:e.target.value})} placeholder="e.g. Adaeze" />
      <label>Email address (for your Google Classroom access)</label><input required type="email" value={f.email} onChange={e=>setF({...f,email:e.target.value})} onBlur={()=>{ const em=f.email.trim().toLowerCase(); if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) && em!==lead){ setLead(em); fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:em,first:f.first,pkg})}).catch(()=>{}); } }} placeholder="you@gmail.com" />
      <label>Gender</label><select required value={f.gender} onChange={e=>setF({...f,gender:e.target.value})}><option value="" disabled>Select gender</option><option>Male</option><option>Female</option></select>
      <label>Phone number (WhatsApp)</label><input required inputMode="tel" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="+234 80..." />
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={referred} onChange={e => setReferred(e.target.checked)} /> Someone referred me (optional)</label>
      {referred && <input value={ref} onChange={e => setRef(e.target.value)} placeholder="Referrer's code or WhatsApp number" />}
      {!instant && <><label>Payment receipt</label>
      <label className={'drop'+(file?' has':'')} style={{fontWeight:400}}>
        <input type="file" accept="image/*,application/pdf" style={{display:'none'}} onChange={e=>setFile(e.target.files[0]||null)} />
        {file ? <><b>✓ {file.name}</b><br/><small>Tap to change</small></> : <><b>Tap to upload receipt</b><br/><small>JPG, PNG or PDF, up to 10MB</small></>}
      </label></>}
      {err && <p className="err">{err}</p>}
      <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',marginTop:20}} disabled={busy}>{instant ? (busy ? 'Opening Paystack…' : `Pay ${naira(p.price)} securely →`) : (busy ? 'Submitting…' : 'Submit payment')}</button>
      <p className="note">Use a Gmail address if you can, since Google Classroom works best with Google accounts.</p>
      <p className="note" style={{fontSize:12}}>If you don't finish registering, we may send you a reminder by email. You can unsubscribe anytime.</p>
    </form>
  </div></>);
}
