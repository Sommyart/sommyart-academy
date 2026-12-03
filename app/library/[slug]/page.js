import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Chat from '@/components/Chat';
import { libMe, libBooks } from '@/lib/libme';
import BookActions from '../BookActions';
export const dynamic = 'force-dynamic';
const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
export async function generateMetadata({ params }) {
  const [b] = await libBooks(params.slug); if (!b) return { title: 'Book not found' };
  return { title: `${b.title} · Sommyart Academy Library`, description: (b.description || '').slice(0, 160), alternates: { canonical: `/library/${b.slug}` }, openGraph: { title: b.title, description: (b.description || '').slice(0, 160), images: b.cover_url ? [b.cover_url] : [] } };
}
export default async function Book({ params }) {
  const [[b], me] = await Promise.all([libBooks(params.slug), libMe()]); if (!b) notFound();
  return (<div className="page"><Nav />
    <main className="wrap lib-book">
      <a href="/library" className="lms-back">← Library</a>
      <div className="lib-book-grid">
        <div className="lib-cover lg">{b.cover_url ? <img src={b.cover_url} alt={b.title} /> : <span>{b.title}</span>}</div>
        <div>
          {b.category && <span className="eyebrow">{b.category}</span>}
          <h1 className="h2" style={{ textAlign: 'left', margin: '6px 0' }}>{b.title}</h1>
          {b.author && <p className="lib-by">by {b.author}</p>}
          <div className="lib-meta">{me?.active ? <span className="pill approved">Free for students</span> : b.price > 0 ? <b className="lib-price" style={{ fontSize: 26 }}>{naira(b.price)}</b> : <span className="pill approved">Students only</span>}{b.pages ? <small>{b.pages} pages</small> : null}<small>{b.allow_download ? '⬇️ PDF download included' : '📖 Read online, anytime'}</small></div>
          <BookActions book={b} me={me} />
          {b.description && <div className="lib-desc">{b.description.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>}
        </div>
      </div>
    </main><Footer /><Chat /></div>);
}
