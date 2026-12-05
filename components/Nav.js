import Link from 'next/link';
import StudentLink from './StudentLink';
import NotifBell from './NotifBell';
import NavLinks from './NavLinks';
import { unstable_cache } from 'next/cache';
import { supabase } from '@/lib/supabase';
const navPages = unstable_cache(async () => { try { const { data } = await supabase.rpc('sp_public', { p_slug: null }); return (data || []).filter(p => p.in_nav).slice(0, 4).map(p => ({ slug: p.slug, title: p.title })); } catch { return []; } }, ['nav-pages'], { revalidate: 300, tags: ['site-pages'] });
export default async function Nav() {
  const extra = await navPages();
  return (<><a className="refbar" href="/refer" aria-label="Refer and earn 10 percent"><div className="refbar-track" aria-hidden="true"><div className="refbar-set"><span>🎁 Refer &amp; Earn <b>10%</b></span><span className="dot">✦</span><span>Share Sommyart Academy with friends</span><span className="dot">✦</span><span>Join the referral programme free →</span><span className="dot">✦</span><span>🎁 Refer &amp; Earn <b>10%</b></span><span className="dot">✦</span><span>Share Sommyart Academy with friends</span><span className="dot">✦</span><span>Join the referral programme free →</span><span className="dot">✦</span><span>🎁 Refer &amp; Earn <b>10%</b></span><span className="dot">✦</span><span>Share Sommyart Academy with friends</span><span className="dot">✦</span><span>Join the referral programme free →</span><span className="dot">✦</span></div><div className="refbar-set"><span>🎁 Refer &amp; Earn <b>10%</b></span><span className="dot">✦</span><span>Share Sommyart Academy with friends</span><span className="dot">✦</span><span>Join the referral programme free →</span><span className="dot">✦</span><span>🎁 Refer &amp; Earn <b>10%</b></span><span className="dot">✦</span><span>Share Sommyart Academy with friends</span><span className="dot">✦</span><span>Join the referral programme free →</span><span className="dot">✦</span><span>🎁 Refer &amp; Earn <b>10%</b></span><span className="dot">✦</span><span>Share Sommyart Academy with friends</span><span className="dot">✦</span><span>Join the referral programme free →</span><span className="dot">✦</span></div></div></a><nav className="top"><div className="wrap">
    <Link href="/"><img src="/logo.webp" alt="Sommyart Academy" /></Link>
    <NavLinks extra={extra} />
    <span style={{display:'flex',gap:8,alignItems:'center'}}><NotifBell /><StudentLink /></span>
  </div></nav></>);
}
