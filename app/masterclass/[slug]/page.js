import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Chat from '@/components/Chat';
import { supabase } from '@/lib/supabase';
import BuyForm from './BuyForm';
export const revalidate = 60;
const IMAGES = { 'ai-creative-builder': ['/masterclass/motion-graphics.jpg', '/masterclass/websites.jpg'] };
const N = (n) => '₦' + Number(n).toLocaleString('en-NG');
const mins = (s) => s ? `${Math.max(1, Math.round(s / 60))} min` : '';
const get = async (slug) => (await supabase.rpc('mcp_public', { p_slug: slug })).data;
export async function generateMetadata({ params }) {
  const p = await get(params.slug); if (!p) return { title: 'Not found' };
  const d = `${p.blurb || p.title} ${N(p.price)}. Certificate included.`.slice(0, 160);
  return { title: `${p.title} · Sommyart Academy`, description: d, alternates: { canonical: `/masterclass/${p.slug}` }, openGraph: { title: p.title, description: d, images: IMAGES[p.slug] ? [IMAGES[p.slug][0]] : ['/og-academy.jpg'] } };
}
export default async function Page({ params }) {
  const p = await get(params.slug); if (!p) notFound();
  const price = p.current_price || p.price; const rec = p.kind === 'recorded'; const c = p.course; const lessons = c?.lessons || [];
  const total = lessons.reduce((a, l) => a + Number(l.duration || 0), 0);
  return (<div className="page"><Nav />
    <header className="hero v2" style={{ paddingBottom: 44 }}><div className="wrap" style={{ display: 'block', textAlign: 'center', maxWidth: 820 }}>
      <span className="label">{rec ? 'ON-DEMAND COURSE · WATCH ANYTIME' : 'LIVE MASTERCLASS'}</span>
      <h1>{p.title}</h1>
      <p className="lead" style={{ margin: '14px auto 0' }}>{p.blurb || c?.description}</p>
      {!rec && p.date_text && <p style={{ marginTop: 16, fontWeight: 600, color: '#fff' }}>📅 {p.date_text}</p>}
    </div></header>
    <section style={{ paddingTop: 36 }}><div className="wrap" style={{ maxWidth: 980 }}>
      {IMAGES[p.slug] && <div className="mc-parts">{IMAGES[p.slug].map(src => <div key={src} className="mc-part"><img src={src} alt="" loading="lazy" /></div>)}</div>}
      <div className="lp-facts" style={{ marginTop: 24 }}><div><b>{N(price)}</b><span>One-time payment</span></div><div><b>{rec ? (lessons.length ? `${lessons.length} lessons` : 'On demand') : 'Live'}</b><span>{rec ? `${total ? `About ${Math.round(total / 60)} minutes of video · ` : ''}learn at your own pace` : 'On Google Meet, with hands-on projects'}</span></div><div><b>🎓</b><span>Certificate when you finish</span></div></div>
      {rec && lessons.length > 0 && <div className="formcard" style={{ maxWidth: 720, margin: '28px auto 0' }}><b>What's inside</b><ol style={{ margin: '10px 0 0', paddingLeft: 22, lineHeight: 1.9 }}>{lessons.map((l, i) => <li key={i}>{l.title} <small style={{ color: '#6b6890' }}>{[mins(l.duration), l.quiz && 'quiz'].filter(Boolean).join(' · ')}</small></li>)}</ol>{c.project && <p className="note" style={{ marginTop: 10 }}>🚀 Includes a hands-on project you submit for review.</p>}</div>}
      <h2 className="h2" style={{ marginTop: 40 }} id="register">{rec ? 'Get instant access' : 'Register now'}</h2>
      <p className="sub">{rec ? 'After payment, create your free student account (or log in) with the same email, and the course appears in My courses straight away.' : "After payment, we'll email you the class WhatsApp group link, where the Google Meet link and reminders are shared."}</p>
      {p.active ? <BuyForm price={price} slug={p.slug} /> : <div className="formcard" style={{ textAlign: 'center' }}><p>This course is not open right now. Follow @sommyartacademy for updates.</p></div>}
      <p className="note" style={{ textAlign: 'center', marginTop: 14 }}>Already a Sommyart Academy student? Log in to your <a href="/learn">student portal</a>: this course may already be included in your package.</p>
    </div></section>
    <Footer /><Chat /></div>);
}
