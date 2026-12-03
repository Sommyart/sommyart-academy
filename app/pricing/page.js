import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Chat from '@/components/Chat';
import Reveal from '@/components/Reveal';
import Pricing from '@/components/Pricing';
export const metadata = { title: 'AI Course Fees & Packages in Nigeria · Sommyart Academy', description: 'Compare Regular and VIP packages for Sommyart Academy AI courses in Nigeria: AI video creation, prompt engineering, vibe coding and digital marketing, with certificates.', alternates: { canonical: '/pricing' } };
export default function Page() {
  return (<><Nav /><Reveal /><div style={{ paddingTop: 10 }}><Pricing /></div><Footer /><Chat /></>);
}
