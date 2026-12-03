'use client';
import { useEffect, useState } from 'react';
export default function RatingsTab({ setMsg }) {
  const [rows, setRows] = useState(null);
  const api = async (b) => (await fetch('/api/admin/reviews', { method: 'POST', body: JSON.stringify(b) })).json();
  const load = async () => setRows((await api({ type: 'list' })).reviews || []);
  useEffect(() => { load(); }, []);
  if (!rows) return <p>Loading reviews…</p>;
  const by = {}; rows.forEach(r => { (by[r.course] ||= []).push(r); });
  return (<div style={{ maxWidth: 900 }}>
    <p className="note">Students rate courses from the bottom of each course page in their portal. Hidden reviews don't count towards the public rating.</p>
    {!rows.length && <div className="formcard"><p className="note">No ratings yet.</p></div>}
    {Object.entries(by).map(([course, list]) => { const vis = list.filter(r => r.visible); const avg = vis.length ? (vis.reduce((a, r) => a + r.stars, 0) / vis.length).toFixed(1) : '–';
      return <div key={course} className="formcard" style={{ marginBottom: 16 }}><b>{course}</b> <span style={{ color: '#F5A623' }}>★ {avg}</span> <small style={{ color: '#666' }}>({vis.length} shown{list.length > vis.length ? `, ${list.length - vis.length} hidden` : ''})</small>
        {list.map(r => <div key={r.id} style={{ borderTop: '1px solid #f0f0f0', padding: '10px 0', display: 'flex', gap: 10, alignItems: 'flex-start', opacity: r.visible ? 1 : .5 }}>
          <div style={{ flex: 1 }}><span style={{ color: '#F5A623' }}>{'★'.repeat(r.stars)}<span style={{ color: '#ddd' }}>{'★'.repeat(5 - r.stars)}</span></span> <b>{r.name}</b> <small style={{ color: '#666' }}>{r.email} · {new Date(r.date).toLocaleDateString('en-NG')}</small>{r.review && <p style={{ margin: '4px 0 0' }}>{r.review}</p>}</div>
          <button className="btn sm" style={{ border: '1px solid #ddd' }} onClick={async () => { await api({ type: 'toggle', id: r.id, visible: !r.visible }); setMsg(r.visible ? '✓ Review hidden.' : '✓ Review shown.'); load(); }}>{r.visible ? 'Hide' : 'Show'}</button></div>)}</div>; })}
  </div>);
}
