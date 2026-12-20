'use client';
import { useEffect, useState } from 'react';
const TRACK = { payment: 'Abandoned payment', form: 'Unfinished form', nurture: 'New subscriber' };
const LIMIT = { payment: 3, form: 2, nurture: 3 };
export default function FollowupTab({ setMsg }) {
  const [d, setD] = useState(null); const [busy, setBusy] = useState('');
  const api = async (b) => (await fetch('/api/admin/followups', { method: 'POST', body: JSON.stringify(b) })).json();
  const load = async () => setD(await api({ action: 'list' }));
  useEffect(() => { load(); }, []);
  if (!d) return <p>Loading…</p>;
  if (d.error) return <p className="err">{d.error}</p>;
  const n = (t, s) => (d.counts || []).filter(c => c.track === t && (!s || c.status === s)).reduce((a, c) => a + Number(c.n), 0);
  const toggle = async () => { await api({ action: 'toggle', enabled: !d.enabled }); setMsg(d.enabled ? 'Follow-up emails paused.' : 'Follow-up emails are on.'); load(); };
  const preview = async () => { if (!confirm('Send one copy of every follow-up email to your own inbox so you can read them?')) return; setBusy('p'); const r = await api({ action: 'preview' }); setBusy(''); setMsg(r.error || `Sent ${r.sent} preview emails to ${r.to}.`); };
  const when = (x) => x ? new Date(x).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  return (<div style={{ maxWidth: 900 }}>
    <p className="note">Automatic reminder emails. They go out between 8am and 9pm Nigerian time, at most one email per person every 20 hours, and stop the moment someone enrolls, becomes a student or unsubscribes. Only people who started after <b>{when(d.since)}</b> are included.</p>
    <div className="formcard" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <b>{d.enabled ? '🟢 Follow-up emails are ON' : '⏸ Follow-up emails are PAUSED'}</b>
      <button className="btn btn-dark" onClick={toggle}>{d.enabled ? 'Pause' : 'Turn on'}</button>
      <button className="btn btn-primary" disabled={busy} onClick={preview}>{busy ? 'Sending…' : '👀 Email me a preview of every message'}</button>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12, margin: '16px 0' }}>
      {Object.keys(TRACK).map(t => <div key={t} className="formcard"><b>{TRACK[t]}</b><div style={{ fontSize: 13, color: '#666', marginTop: 6 }}>{n(t, 'active')} in progress · {n(t, 'recovered')} enrolled after · {n(t, 'done')} finished · {n(t, 'stopped')} stopped</div></div>)}
      <div className="formcard"><b>Emails sent (7 days)</b><div style={{ fontSize: 26, fontWeight: 700 }}>{d.sent7}</div></div>
    </div>
    <h3>People in the system</h3>
    {(d.leads || []).length === 0 && <p className="note">Nobody yet. People appear here when they leave a payment unfinished, start the enrolment form, or join the newsletter.</p>}
    <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}><tbody>
      {(d.leads || []).map((l, i) => <tr key={i} style={{ borderTop: '1px solid #eee' }}><td style={{ padding: 6 }}>{l.email}{l.first_name ? ` (${l.first_name})` : ''}</td><td>{TRACK[l.track]}</td><td>{l.status === 'active' ? `email ${l.step}/${LIMIT[l.track]}` : l.status}{l.stop_reason ? ` · ${l.stop_reason}` : ''}</td><td style={{ color: '#888' }}>{l.status === 'active' ? `next: ${when(l.next_due_at)}` : ''}</td></tr>)}
    </tbody></table></div>
    {(d.log || []).length > 0 && <><h3 style={{ marginTop: 24 }}>Recently sent</h3>{d.log.map((g, i) => <div key={i} style={{ fontSize: 13, padding: '4px 0', borderTop: '1px solid #f0f0f0' }}>{when(g.sent_at)} · {g.email} · {g.subject}</div>)}</>}
  </div>);
}
