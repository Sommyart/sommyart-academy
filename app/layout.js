import './globals.css';
import RefCapture from '@/components/RefCapture';
import { Analytics } from '@vercel/analytics/react';
import PwaInstall from '@/components/PwaInstall';
import ExitLead from '@/components/ExitLead';
import NewYear from '@/components/NewYear';
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'https://www.sommyartacademy.site'),
  title: 'Sommyart Academy | AI Courses & Digital Skills Training in Nigeria',
  description: 'Learn AI online in Nigeria: AI video creation, prompt engineering, vibe coding, websites with AI and digital marketing. Beginner-friendly courses with a certificate.',
  keywords: ['AI course in Nigeria', 'AI training in Nigeria', 'AI academy Nigeria', 'prompt engineering course', 'AI video creation course', 'vibe coding course', 'digital marketing course in Nigeria', 'digital skills to learn in Nigeria', 'AI course for beginners', 'Sommyart Academy'],
  openGraph: { title: 'Sommyart Academy | Unlock Your Future with AI & Digital Skills', description: 'Practical AI training that turns skills into income.', url: '/', siteName: 'Sommyart Academy', images: [{ url: '/og-academy.jpg', width: 1200, height: 630 }], type: 'website' },
  twitter: { card: 'summary_large_image', images: ['/og-academy.jpg'] },
  appleWebApp: { capable: true, title: 'Sommyart', statusBarStyle: 'default' },
};
export const viewport = { themeColor: '#3B2B9B' };
export default function RootLayout({ children }) {
  return (<html lang="en"><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  </head><body style={{fontFamily:'Poppins, system-ui, sans-serif'}}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: `{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"Sommyart Academy","alternateName":["Sommyart","Sommyart Academy Nigeria"],"url":"https://www.sommyartacademy.site/"},{"@type":"EducationalOrganization","name":"Sommyart Academy","url":"https://www.sommyartacademy.site/","logo":"https://www.sommyartacademy.site/icon.png","email":"sommyartacademy@gmail.com","telephone":"+2349134559428","slogan":"Learn. Create. Innovate. Earn.","sameAs":["https://www.tiktok.com/@sommyart.academy","https://www.youtube.com/channel/UCSUKIOVs15OyX7wXIyNx7Yw"]}]}` }} /><RefCapture />{children}<PwaInstall /><ExitLead /><NewYear /><Analytics /></body></html>);
}
