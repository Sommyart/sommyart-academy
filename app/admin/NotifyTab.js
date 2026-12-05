'use client';
import { useEffect, useState } from 'react';
export default function NotifyTab({ setMsg }) {
  const [d, setD] = useState(null); const [f, setF] = useState({ title: '', body: '', url: '/learn', audience: 'students' }); const [busy, setBusy] = useState(false);
  const api = async (b) => (await fetch('/api/admin/notify', { method: 'POST', body: JSON.stringify(b) })).json();
  const load = async () => setD(await api({ action: 'list' }));
  useEffect(() => { load(); }, []);
  const send = async () => { if (!f.title.trim()) return setMsg('Add a title'); if (!confirm(`Send "${f.title}" to ${f.audience}?`)) return; setBusy(true); const r = await api({ action: 'send', ...f }); setBusy(false);
    if (r.error) return setMsg(r.error); setMsg(`Sent to ${r.sent} device(s)${r.ready === false ? ' — phone alerts are not switched on yet (VAPID keys missing); it still shows in the in-app bell' : ''}.`); setF({ ...f, title: '', body: '' }); load(); };
  if (!d) return <p>Loading…</p>;
  return (<div style={{ maxWidth: 760 }}>
    <p className="note">Students who allowed notifications get this on their phone (and the app icon badge). Everyone logged in also sees it in the 🔔 bell on the site. <b>{d.students_on || 0}</b> students have turned on phone alerts ({d.devices || 0} devices).</p>
    <div className="formcard">
      <label>Title<input maxLength={80} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="New lesson is live 🎬" /></label>
      <label>Message<textarea maxLength={300} rows={3} value={f.body} onChange={e => setF({ ...f, body: e.target.value })} placeholder="Lesson 4 of AI Video Creation is now in your portal." /></label>
      <label>Opens this page when tapped<input value={f.url} onChange={e => setF({ ...f, url: e.target.value })} placeholder="/learn" /></label>
      <label>Send to<select value={f.audience} onChange={e => setF({ ...f, audience: e.target.value })}><option value="students">All students</option><option value="vip">VIP students</option><option value="regular">Regular students</option><option value="all">Everyone who allowed alerts (incl. visitors)</option></select></label>
      <button className="btn btn-primary" disabled={busy} onClick={send}>{busy ? 'Sending…' : '🔔 Send notification'}</button>
    </div>
    <h3 style={{ marginTop: 24 }}>Sent</h3>
    {(d.items || []).map(n => <div key={n.id} className="formcard" style={{ marginBottom: 10 }}><b>{n.title}</b> <small style={{ color: '#888' }}>· {n.audience} · {n.sent} devices · {new Date(n.created_at).toLocaleString('en-NG')}</small>{n.body && <div style={{ color: '#555' }}>{n.body}</div>}</div>)}
  </div>);
}
