'use client';
import { useEffect, useState } from 'react';
import { uploadFile } from '@/lib/upload';
const api = async (body) => { const r = await fetch('/api/admin/library', { method: 'POST', body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Failed'); return j; };
const put = (url, file, onP) => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('PUT', url); x.setRequestHeader('Content-Type', file.type); x.upload.onprogress = e => e.lengthComputable && onP(Math.round(e.loaded / e.total * 100)); x.onload = () => x.status < 300 ? res() : rej(new Error('Upload failed (' + x.status + ')')); x.onerror = () => rej(new Error('Upload failed. In the 📚 LMS tab, tap "Allow video uploads (once)", then try again.')); x.send(file); });
const naira = (n) => '₦' + Number(n || 0).toLocaleString('en-NG');
const blank = { id: '', title: '', author: 'Sommyart Academy', description: '', category: '', price: '', pages: '', cover_url: '', file_key: '', file_name: '', allow_download: false, published: false, slug: '' };
export default function LibraryTab({ setMsg }) {
  const [d, setD] = useState(null); const [e, setE] = useState(null); const [busy, setBusy] = useState(''); const [pct, setPct] = useState(0); const [showOrders, setShowOrders] = useState(false);
  const load = async () => { try { setD(await api({ type: 'get' })); } catch (x) { setMsg('✗ ' + x.message); } };
  useEffect(() => { load(); }, []);
  if (!d) return <p>Loading library…</p>;
  const revenue = d.orders.reduce((a, o) => a + o.amount, 0);
  async function save(ev) { ev.preventDefault(); setBusy('s'); try { await api({ type: 'save', book: e }); setE(null); await load(); setMsg('✓ Book saved.'); } catch (x) { setMsg('✗ ' + x.message); } setBusy(''); }
  async function pdf(f) {
    if (!f) return; setBusy('pdf'); setPct(0);
    try { const u = await api({ type: 'pdf-url', mime: f.type, size: f.size }); await put(u.put, f, setPct);
      let pages = e.pages; try { const buf = new Uint8Array(await f.slice(0, Math.min(f.size, 8e6)).arrayBuffer()); const t = new TextDecoder('latin1').decode(buf); const m = [...t.matchAll(/\/Type\s*\/Pages[^>]*?\/Count\s+(\d+)/g)].map(x => +x[1]); if (m.length) pages = String(Math.max(...m)); } catch {}
      setE(x => ({ ...x, file_key: u.key, file_name: f.name.replace(/\.pdf$/i, ''), pages })); setMsg('✓ PDF uploaded. Now save the book.');
    } catch (x) { setMsg('✗ ' + x.message); } setBusy('');
  }
  async function cover(f) { if (!f) return; setBusy('cover'); try { const url = await uploadFile(f, 'cover'); setE(x => ({ ...x, cover_url: url })); } catch (x) { setMsg('✗ ' + x.message); } setBusy(''); }
  return (<div>
    <div className="formcard" style={{ maxWidth: 860 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <b style={{ flex: 1 }}>📚 Library · {d.books.length} books · {d.orders.length} sold · {naira(revenue)}</b>
        <button className="btn btn-dark sm" onClick={() => setE({ ...blank })}>+ Add a book</button>
        <button className="btn sm" style={{ border: '1px solid #ddd' }} onClick={() => setShowOrders(!showOrders)}>{showOrders ? 'Hide sales' : 'Show sales'}</button>
        <a className="btn sm" style={{ border: '1px solid #ddd' }} href="/library" target="_blank" rel="noreferrer">View library ↗</a>
      </div>
      <p className="note">Students with an approved account add any published book free. Visitors pay the price you set (Paystack) and get a personal reading link by email. Set the price to 0 to make a book students-only.</p>
    </div>
    {showOrders && <div className="formcard" style={{ maxWidth: 860, marginTop: 16 }}>{d.orders.length ? d.orders.map(o => <div key={o.id} style={{ borderTop: '1px solid #f0f0f0', padding: '8px 0', fontSize: 14 }}><b>{o.name}</b> bought <b>{o.title}</b> for {naira(o.amount)} <small style={{ color: '#666' }}>· {o.email}{o.phone ? ' · ' + o.phone : ''} · {new Date(o.paid_at).toLocaleString('en-NG')}</small></div>) : <p className="note">No sales yet.</p>}</div>}
    {e && <form className="formcard" style={{ maxWidth: 860, marginTop: 16, border: '2px solid #C9C4F0' }} onSubmit={save}>
      <b>{e.id ? 'Edit book' : 'New book'}</b>
      <label>Title</label><input required value={e.title} onChange={x => setE({ ...e, title: x.target.value })} />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px' }}><label>Author</label><input value={e.author} onChange={x => setE({ ...e, author: x.target.value })} /></div>
        <div style={{ flex: '1 1 160px' }}><label>Category</label><input placeholder="e.g. Prompt Engineering" value={e.category} onChange={x => setE({ ...e, category: x.target.value })} /></div>
        <div style={{ flex: '1 1 120px' }}><label>Price for visitors (₦)</label><input type="number" min="0" placeholder="e.g. 5000" value={e.price} onChange={x => setE({ ...e, price: x.target.value })} /></div>
        <div style={{ flex: '0 1 100px' }}><label>Pages</label><input type="number" min="1" value={e.pages || ''} onChange={x => setE({ ...e, pages: x.target.value })} /></div>
      </div>
      <label>Description (what the reader will learn)</label><textarea rows={4} value={e.description} onChange={x => setE({ ...e, description: x.target.value })} />
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start', marginTop: 10 }}>
        <div>{e.cover_url ? <img src={e.cover_url} alt="" style={{ width: 110, borderRadius: 8, display: 'block' }} /> : <div style={{ width: 110, height: 146, borderRadius: 8, background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#888' }}>No cover</div>}
          <label className="btn sm" style={{ border: '1px solid #ddd', cursor: 'pointer', marginTop: 6 }}>{busy === 'cover' ? 'Uploading…' : 'Cover image'}<input type="file" accept="image/*" hidden onChange={x => cover(x.target.files[0])} /></label></div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <label className="btn btn-dark sm" style={{ cursor: 'pointer' }}>{busy === 'pdf' ? `Uploading PDF ${pct}%` : e.file_key ? 'Replace PDF' : 'Upload the book PDF'}<input type="file" accept="application/pdf" hidden disabled={!!busy} onChange={x => pdf(x.target.files[0])} /></label>
          <p className="note">{e.file_key ? `✓ PDF: ${e.file_name || 'uploaded'}` : 'No PDF yet.'}</p>
          <label style={{ fontWeight: 400, display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 18, height: 18 }} checked={!!e.allow_download} onChange={x => setE({ ...e, allow_download: x.target.checked })} /> Allow PDF download (otherwise read online only)</label>
          <label style={{ fontWeight: 400, display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 18, height: 18 }} checked={!!e.published} onChange={x => setE({ ...e, published: x.target.checked })} /> Published (shows in the library)</label>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button className="btn btn-primary sm" disabled={!!busy}>{busy === 's' ? 'Saving…' : 'Save book'}</button><button type="button" className="btn sm" style={{ border: '1px solid #ddd' }} onClick={() => setE(null)}>Cancel</button>
        {e.id && <button type="button" className="btn sm" style={{ border: '1px solid #f2b8b8', color: '#c0262d', marginLeft: 'auto' }} onClick={async () => { if (!confirm(`Delete "${e.title}"? Students and buyers will lose access to it.`)) return; await api({ type: 'delete', id: e.id }); setE(null); load(); setMsg('✓ Book deleted.'); }}>Delete</button>}</div>
    </form>}
    <div className="formcard" style={{ maxWidth: 860, marginTop: 16 }}>
      {d.books.length ? d.books.map(b => <div key={b.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderTop: '1px solid #f0f0f0', flexWrap: 'wrap' }}>
        {b.cover_url ? <img src={b.cover_url} alt="" style={{ width: 44, height: 58, objectFit: 'cover', borderRadius: 6 }} /> : <div style={{ width: 44, height: 58, borderRadius: 6, background: '#E9E6FB' }} />}
        <span style={{ flex: '1 1 240px' }}><b>{b.title}</b> <span className={'pill ' + (b.published ? 'approved' : 'pending')}>{b.published ? 'Published' : 'Draft'}</span><br /><small style={{ color: '#666' }}>{b.price > 0 ? naira(b.price) : 'Students only'} · {b.allow_download ? 'download allowed' : 'read online only'} · {b.owners} students added · {b.sold} sold{b.file_key ? '' : ' · ⚠️ no PDF'}</small></span>
        <button className="btn sm" style={{ border: '1px solid #ddd' }} onClick={() => setE({ ...blank, ...b, price: String(b.price ?? ''), pages: b.pages ? String(b.pages) : '' })}>Edit</button>
      </div>) : <p className="note">No books yet. Tap "+ Add a book".</p>}
    </div>
  </div>);
}
