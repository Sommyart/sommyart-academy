'use client';
import { useEffect, useState } from 'react';
import Frame from '../p/[slug]/Frame';
const api = async (body) => { const r = await fetch('/api/admin/pages', { method: 'POST', body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Failed'); return j; };
const IDEAS = ['A registration page for our next free webinar on AI for small businesses, with a form for name, email, WhatsApp number and "what do you want to learn?"', 'A "Which AI course is right for me?" quiz with 5 questions that recommends a Sommyart Academy course at the end', 'A Christmas promo page: 20% off the VIP package until 31 December, with a countdown timer and a WhatsApp button', 'A free AI prompt generator tool: the visitor picks a goal and a style, and it builds a ready-to-copy prompt'];
const csv = (rows) => { const keys = [...new Set(rows.flatMap(r => Object.keys(r.data)))]; const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`; return [['submitted_at', ...keys].map(q).join(','), ...rows.map(r => [new Date(r.created_at).toLocaleString('en-NG'), ...keys.map(k => r.data[k])].map(q).join(','))].join('\n'); };
export default function PagesTab({ setMsg }) {
  const [pages, setPages] = useState(null); const [ai, setAi] = useState(true); const [ed, setEd] = useState(null); const [busy, setBusy] = useState(''); const [ask, setAsk] = useState(''); const [title, setTitle] = useState('');
  const [hist, setHist] = useState([]); const [v, setV] = useState(0); const [code, setCode] = useState(false); const [rows, setRows] = useState(null);
  const load = async () => { try { const j = await api({ type: 'get' }); setPages(j.pages); setAi(j.ai); } catch (x) { setMsg('✗ ' + x.message); } };
  useEffect(() => { load(); }, []);
  if (!pages) return <p>Loading pages…</p>;
  const save = async (p, note) => { const { page } = await api({ type: 'save', page: p }); setEd(page); setV(Date.now()); await load(); if (note) setMsg(note); return page; };
  async function create(e) {
    e.preventDefault(); if (!title.trim() || ask.trim().length < 5) return setMsg('✗ Give the page a title and describe it.'); setBusy('gen'); setMsg('');
    try { const { html } = await api({ type: 'generate', prompt: ask }); await save({ title, html, prompt: ask, published: false, in_nav: false }, '✓ Draft ready. Check the preview, then publish.'); setAsk(''); setTitle(''); setHist([]); setRows(null); }
    catch (x) { setMsg('✗ ' + x.message); } setBusy('');
  }
  async function change(e) {
    e.preventDefault(); if (ask.trim().length < 3) return; setBusy('gen'); setMsg('');
    try { const { html } = await api({ type: 'generate', prompt: ask, html: ed.html }); setHist(h => [...h.slice(-9), ed.html]); await save({ ...ed, html, prompt: (ed.prompt ? ed.prompt + '\n---\n' : '') + ask }, '✓ Page updated.' + (ed.published ? ' The live page now shows the change.' : '')); setAsk(''); }
    catch (x) { setMsg('✗ ' + x.message); } setBusy('');
  }
  if (!ed) return (<div>
    <form className="formcard" style={{ maxWidth: 860 }} onSubmit={create}>
      <b>🧩 Build a new page with AI</b>
      <p className="note">Describe a page or tool in plain words. The AI builds it, you preview it as a draft, ask for changes, then publish it at sommyartacademy.site/p/your-page. It can't touch payments, logins or student data, so it can't break the site.</p>
      {!ai && <p className="note" style={{ color: '#c0262d' }}>⚠️ The AI is off: add GEMINI_API_KEY in Vercel (Settings → Environment Variables), then redeploy.</p>}
      <label>Page title</label><input placeholder="e.g. Free AI Webinar" value={title} onChange={e => setTitle(e.target.value)} />
      <label>What should it be?</label><textarea rows={5} placeholder="Describe the page: what it's for, sections, buttons, forms, prices, dates, links…" value={ask} onChange={e => setAsk(e.target.value)} />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 0' }}>{IDEAS.map((t, i) => <button type="button" key={i} className="btn sm" style={{ border: '1px solid #e2def8', fontSize: 12 }} onClick={() => setAsk(t)}>💡 {t.split(',')[0].slice(0, 42)}…</button>)}</div>
      <button className="btn btn-primary sm" disabled={busy === 'gen' || !ai}>{busy === 'gen' ? '✨ Building your page (up to 2 minutes)…' : '✨ Build page'}</button>
    </form>
    <div className="formcard" style={{ maxWidth: 860, marginTop: 16 }}>
      <b>Your pages</b>
      {pages.length ? pages.map(p => <div key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0', borderTop: '1px solid #f0f0f0', flexWrap: 'wrap' }}>
        <span style={{ flex: '1 1 240px' }}><b>{p.title}</b> <span className={'pill ' + (p.published ? 'approved' : 'pending')}>{p.published ? 'Live' : 'Draft'}</span>{p.in_nav && <span className="pill approved" style={{ marginLeft: 4 }}>In menu</span>}<br /><small style={{ color: '#666' }}>/p/{p.slug} · {p.entries} form entries · updated {new Date(p.updated_at).toLocaleDateString('en-NG')}</small></span>
        {p.published && <a className="btn sm" style={{ border: '1px solid #ddd' }} href={`/p/${p.slug}`} target="_blank" rel="noreferrer">View ↗</a>}
        <button className="btn btn-dark sm" onClick={() => { setEd(p); setV(Date.now()); setHist([]); setRows(null); setCode(false); }}>Open</button>
      </div>) : <p className="note">No pages yet.</p>}
    </div>
  </div>);
  return (<div>
    <div className="formcard" style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn sm" style={{ border: '1px solid #ddd' }} onClick={() => setEd(null)}>← All pages</button>
        <b style={{ flex: 1 }}>{ed.title} <span className={'pill ' + (ed.published ? 'approved' : 'pending')}>{ed.published ? 'Live' : 'Draft'}</span></b>
        {ed.published && <a className="btn sm" style={{ border: '1px solid #ddd' }} href={`/p/${ed.slug}`} target="_blank" rel="noreferrer">View live ↗</a>}
        <button className="btn btn-primary sm" disabled={!!busy} onClick={async () => { setBusy('pub'); try { await save({ ...ed, published: !ed.published }, ed.published ? '✓ Page unpublished.' : `✓ Page is live at sommyartacademy.site/p/${ed.slug}`); } catch (x) { setMsg('✗ ' + x.message); } setBusy(''); }}>{ed.published ? 'Unpublish' : '🚀 Publish'}</button>
      </div>
      <form onSubmit={change} style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        <input style={{ flex: '1 1 300px' }} placeholder='Ask the AI for a change, e.g. "make the button green and add an FAQ section"' value={ask} onChange={e => setAsk(e.target.value)} />
        <button className="btn btn-dark sm" disabled={busy === 'gen' || !ai}>{busy === 'gen' ? '✨ Updating…' : '✨ Apply change'}</button>
        {hist.length > 0 && <button type="button" className="btn sm" style={{ border: '1px solid #ddd' }} disabled={!!busy} onClick={async () => { const prev = hist[hist.length - 1]; setHist(h => h.slice(0, -1)); await save({ ...ed, html: prev }, '✓ Undone.'); }}>↶ Undo</button>}
      </form>
    </div>
    <div style={{ maxWidth: 1000, marginTop: 12, border: '1px solid #E6E4F5', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
      <div style={{ padding: '6px 12px', background: '#F4F2FF', fontSize: 12, color: '#5B5880' }}>Preview{ed.published ? '' : ' (draft: only you can see this)'}</div>
      <Frame key={v} slug={ed.slug} preview version={v} />
    </div>
    <form className="formcard" style={{ maxWidth: 1000, marginTop: 16 }} onSubmit={async e => { e.preventDefault(); setBusy('s'); try { await save(ed, '✓ Saved.'); } catch (x) { setMsg('✗ ' + x.message); } setBusy(''); }}>
      <b>Page settings</b>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 220px' }}><label>Title</label><input value={ed.title} onChange={e => setEd({ ...ed, title: e.target.value })} /></div>
        <div style={{ flex: '1 1 220px' }}><label>Web address: /p/</label><input value={ed.slug} onChange={e => setEd({ ...ed, slug: e.target.value })} /></div>
      </div>
      <label>Google description (one sentence, optional)</label><input value={ed.description || ''} onChange={e => setEd({ ...ed, description: e.target.value })} />
      <label style={{ fontWeight: 400, display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}><input type="checkbox" style={{ width: 18, height: 18 }} checked={!!ed.in_nav} onChange={e => setEd({ ...ed, in_nav: e.target.checked })} /> Show in the website menu (max 4 pages)</label>
      <button type="button" className="btn sm" style={{ border: '1px solid #ddd', marginTop: 8 }} onClick={() => setCode(!code)}>{code ? 'Hide HTML' : '</> Edit HTML by hand (advanced)'}</button>
      {code && <textarea rows={16} style={{ fontFamily: 'monospace', fontSize: 12, marginTop: 8 }} value={ed.html} onChange={e => setEd({ ...ed, html: e.target.value })} />}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button className="btn btn-primary sm" disabled={!!busy}>{busy === 's' ? 'Saving…' : 'Save settings'}</button>
        <button type="button" className="btn sm" style={{ border: '1px solid #f2b8b8', color: '#c0262d', marginLeft: 'auto' }} onClick={async () => { if (!confirm(`Delete "${ed.title}" and its form entries? This cannot be undone.`)) return; await api({ type: 'delete', id: ed.id, slug: ed.slug }); setEd(null); load(); setMsg('✓ Page deleted.'); }}>Delete page</button></div>
    </form>
    <div className="formcard" style={{ maxWidth: 1000, marginTop: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><b style={{ flex: 1 }}>📥 Form entries</b>
        <button className="btn sm" style={{ border: '1px solid #ddd' }} onClick={async () => setRows((await api({ type: 'entries', id: ed.id })).rows)}>{rows ? 'Refresh' : 'Show entries'}</button>
        {rows?.length > 0 && <a className="btn btn-dark sm" download={`${ed.slug}-entries.csv`} href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv(rows))}>⬇️ Download CSV</a>}</div>
      {rows && (rows.length ? rows.map((r, i) => <div key={i} style={{ borderTop: '1px solid #f0f0f0', padding: '8px 0', fontSize: 14 }}><small style={{ color: '#666' }}>{new Date(r.created_at).toLocaleString('en-NG')}</small><br />{Object.entries(r.data).map(([k, val]) => <span key={k} style={{ marginRight: 12 }}><b>{k}:</b> {val}</span>)}</div>) : <p className="note">No entries yet. Forms on this page save here once it's live.</p>)}
    </div>
  </div>);
}
