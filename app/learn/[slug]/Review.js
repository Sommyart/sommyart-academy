'use client';
import { useEffect, useState } from 'react';
// Lets a student rate the course (1-5 stars) and leave a review. They can edit it any time.
export default function Review({ course, title }) {
  const [stars, setStars] = useState(0); const [hover, setHover] = useState(0); const [text, setText] = useState(''); const [saved, setSaved] = useState(false); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [open, setOpen] = useState(false);
  useEffect(() => { fetch(`/api/lms/review?c=${course}`).then(r => r.json()).then(j => { if (j.mine) { setStars(j.mine.stars); setText(j.mine.review || ''); setSaved(true); } }).catch(() => {}); }, [course]);
  const label = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][hover || stars];
  async function save(e) {
    e.preventDefault(); if (!stars) return setMsg('Tap a star to rate the course.'); setBusy(true); setMsg('');
    const r = await fetch('/api/lms/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ course, stars, review: text }) }); const j = await r.json().catch(() => ({}));
    setBusy(false); if (!r.ok) return setMsg(j.error || 'Could not save'); setSaved(true); setOpen(false); setMsg('✓ Thank you for your review!');
  }
  return (<section className="rv-box">
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <b style={{ flex: 1 }}>⭐ {saved ? 'Your rating' : 'Rate this course'}</b>
      {saved && !open && <button className="btn sm" style={{ border: '1px solid #ddd' }} onClick={() => setOpen(true)}>Edit my review</button>}
    </div>
    {saved && !open ? <div style={{ marginTop: 6 }}><span className="rv-pick static">{[1, 2, 3, 4, 5].map(i => <span key={i} className={i <= stars ? 'on' : ''}>★</span>)}</span>{text && <p style={{ margin: '6px 0 0', color: '#444' }}>"{text}"</p>}{msg && <p className="note" style={{ color: '#11834a' }}>{msg}</p>}</div>
      : <form onSubmit={save} style={{ marginTop: 8 }}>
        <div className="rv-pick" onMouseLeave={() => setHover(0)}>{[1, 2, 3, 4, 5].map(i => <button type="button" key={i} aria-label={`${i} star${i > 1 ? 's' : ''}`} className={i <= (hover || stars) ? 'on' : ''} onMouseEnter={() => setHover(i)} onClick={() => setStars(i)}>★</button>)}<span className="rv-label">{label}</span></div>
        <textarea rows={3} placeholder={`What did you like about ${title}? What could be better? (optional)`} value={text} maxLength={1500} onChange={e => setText(e.target.value)} style={{ marginTop: 8 }} />
        <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}><button className="btn btn-primary sm" disabled={busy}>{busy ? 'Saving…' : saved ? 'Update review' : 'Submit review'}</button>{open && <button type="button" className="btn sm" style={{ border: '1px solid #ddd' }} onClick={() => setOpen(false)}>Cancel</button>}{msg && <small style={{ color: msg.startsWith('✓') ? '#11834a' : '#c0262d' }}>{msg}</small>}</div>
        <p className="note">Your first name and last initial show next to your review on the course page.</p>
      </form>}
  </section>);
}
