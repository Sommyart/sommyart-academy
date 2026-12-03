import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Chat from '@/components/Chat';
import Reveal from '@/components/Reveal';
export const metadata = { alternates: { canonical: '/' } };
import Newsletter from '@/components/Newsletter';
import Icon from '@/components/Icon';
import { supabase } from '@/lib/supabase';
import Reviews from '@/components/Reviews';
import HeroVideo from '@/components/HeroVideo';
import Pricing from '@/components/Pricing';
import Countdown from '@/components/Countdown';
export const revalidate = 60;

const POPULAR = [
  ['Clapperboard', 'AI video and animation', 'Create videos brands pay for.', 'ai-video-creation'],
  ['Workflow', 'AI automation', 'Build workflows that save hours.', 'ai-automation'],
  ['MonitorSmartphone', 'Web design with AI', 'Ship sites without writing code.', 'web-development-and-design-with-ai'],
];
const WHO = [
  ['Beginners', 'Start from zero with clear, step-by-step lessons.'],
  ['Creatives', 'Add AI to your craft and take on bigger projects.'],
  ['Business owners', 'Save time and grow your brand with AI tools.'],
];
const HOW = [
  ['Choose a package', 'Pick Regular or VIP.'],
  ['Pay securely', 'Pay by card or bank transfer. We confirm it fast.'],
  ['Start learning', 'Your Google Classroom access arrives by email.'],
];

export default async function Home() {
  const { data: mcp } = await supabase.rpc('mcp_public', { p_slug: 'ai-creative-builder' });
  const mcFull = mcp?.price || 25000, mcNow = mcp?.current_price || mcFull, mcEarly = mcNow < mcFull && mcp?.early_until;
  const { data: reviews } = await supabase.from('testimonials_public').select('*').order('created_at', { ascending: false }).limit(6);
  return (<>
    <Nav /><Reveal />
    <header className="hero v2">
      <div className="wrap">
        <div>
          <span className="label">AI COURSES &amp; DIGITAL SKILLS TRAINING IN NIGERIA</span>
          <h1>From AI creator to AI entrepreneur.</h1>
          <p className="lead">Practical AI training in Nigeria that pays for itself: AI video, prompt engineering, vibe coding and digital marketing. Real projects, step-by-step classes you take at your own pace, and a certificate on completion.</p>
          <div className="ctas"><Link prefetch className="btn btn-primary" href="/#pricing">Enroll now</Link><Link className="btn btn-outline-light" href="/courses">View courses</Link></div>
        </div>
        <div><HeroVideo /></div>
      </div>
    </header>

    <section className="mc-promo"><div className="wrap"><a href="/masterclass/ai-creative-builder" className="mc-promo-card">
      <img src="/masterclass/motion-graphics.jpg" alt="" /><img src="/masterclass/websites.jpg" alt="" />
      <div><span className="label" style={{ color: '#D63AAF' }}>ON-DEMAND · WATCH ANYTIME</span><h2>AI Creative Builder Masterclass</h2><p>Motion graphics + professional websites, all with AI. Full recorded masterclass with quizzes, a project and a certificate.</p>{mcEarly && <Countdown until={mcp.early_until} label="Early bird ends in" compact />}<span className="btn btn-primary sm">{mcEarly ? <>Early bird · ₦{mcNow.toLocaleString('en-NG')} <s style={{ opacity: .7, marginLeft: 6 }}>₦{mcFull.toLocaleString('en-NG')}</s></> : `Get instant access · ₦${mcFull.toLocaleString('en-NG')}`} →</span></div>
    </a>
      <a href="/masterclass/ai-video-creation" className="mc-promo-card" style={{ marginTop: 16 }}><div style={{ gridColumn: '1 / -1' }}><span className="label" style={{ color: '#D63AAF' }}>NEW COURSE · ON DEMAND</span><h2>AI Video Creation &amp; Prompt Engineering</h2><p>Create stunning AI videos and write prompts that get exactly what you want. Learn at your own pace, certificate included.</p><span className="btn btn-primary sm">Get instant access · ₦25,000 →</span></div></a></div></section>

    <section id="courses"><div className="wrap center">
      <h2 className="h2" data-reveal>Popular courses</h2>
      <p className="sub" data-reveal="80">Start with the skills people are paying for.</p>
      <div className="cards3">{POPULAR.map(([ic, t, d, slug], i) => <Link key={t} href={`/courses/${slug}`} className="tcard tcard-link" data-reveal={i * 80}><div className="ic"><Icon name={ic} size={22} /></div><h3>{t}</h3><p>{d}</p><span className="tgo">See what you'll learn <Icon name="ArrowRight" size={16} /></span></Link>)}</div>
      <Link className="tlink" href="/courses">View all courses →</Link>
    </div></section>

    <section className="tint"><div className="wrap center">
      <h2 className="h2" data-reveal>Who it's for</h2>
      <div className="who">{WHO.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}</div>
    </div></section>

    <Reviews items={reviews} />

    <section id="how"><div className="wrap center">
      <h2 className="h2" data-reveal>How it works</h2>
      <div className="how3">{HOW.map(([t, d], i) => <div key={t}><i>{i + 1}</i><b>{t}</b><span>{d}</span></div>)}</div>
    </div></section>

    <Pricing />

    <section className="final"><div className="wrap">
      <h2>Your next skill could be your next income. Start today.</h2>
      <Link prefetch className="btn btn-primary" href="/#pricing">Enroll now <Icon name="ArrowRight" size={18} /></Link>
    </div></section>

    <section id="newsletter" style={{ paddingTop: 72, paddingBottom: 72 }}><div className="wrap nl-mini">
      <h2 className="h2" style={{ fontSize: 26 }}>Free AI tips in your inbox</h2>
      <p className="sub" style={{ marginBottom: 18 }}>Tutorials, prompts and new course launches. No spam.</p>
      <Newsletter source="homepage" />
    </div></section>
    <Footer /><Chat />
  </>);
}
