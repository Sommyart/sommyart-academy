import Stars from './Stars';
import { supabase } from '@/lib/supabase';
// Public ratings summary + reviews for an LMS course. Returns null when there are no ratings yet.
export async function getReviews(lmsSlug) { if (!lmsSlug) return null; const { data } = await supabase.rpc('rv_public', { p_slug: lmsSlug }); return data && data.count > 0 ? data : null; }
export default function CourseReviews({ r }) {
  if (!r) return null;
  return (<div className="formcard rv-public" style={{ maxWidth: 720, margin: '28px auto 0' }}>
    <div className="rv-head"><div className="rv-avg"><b>{Number(r.avg).toFixed(1)}</b><Stars value={Number(r.avg)} size={20} /><small>{r.count} student rating{r.count > 1 ? 's' : ''}</small></div>
      <div className="rv-dist">{[5, 4, 3, 2, 1].map(s => <div key={s}><span>{s}★</span><i><em style={{ width: `${r.count ? (r.dist[s] / r.count) * 100 : 0}%` }} /></i><span>{r.dist[s]}</span></div>)}</div></div>
    {r.reviews.slice(0, 12).map((x, i) => <div key={i} className="rv-item"><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{x.photo ? <img src={x.photo} alt="" /> : <span className="rv-av">{x.name[0]}</span>}<b>{x.name}</b><Stars value={x.stars} size={13} /></div><p>{x.review}</p></div>)}
  </div>);
}
