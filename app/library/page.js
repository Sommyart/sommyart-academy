import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Chat from '@/components/Chat';
import { libMe, libBooks } from '@/lib/libme';
import BookActions from './BookActions';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'AI Ebooks: Prompt Engineering & Vibe Coding · Sommyart Academy Library', description: 'Ebooks and guides on AI, prompt engineering, digital creativity, web development and digital marketing from Sommyart Academy.', alternates: { canonical: '/library' } };
const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
export default async function Library({ searchParams }) {
  const [books, me] = await Promise.all([libBooks(), libMe()]);
  const cats = [...new Set(books.map(b => b.category).filter(Boolean))]; const cur = searchParams.c; const mine = searchParams.v === 'mine';
  const list = books.filter(b => (!cur || b.category === cur) && (!mine || me?.owned?.includes(b.id)));
  return (<div className="page"><Nav />
    <header className="blog-hero"><div className="wrap center">
      <span className="eyebrow" style={{ color: '#ff8be0' }}>Sommyart Academy Library</span>
      <h1 className="h2" style={{ color: '#fff' }}>Ebooks to help you learn, create and earn with AI</h1>
      <p className="sub" style={{ color: 'rgba(255,255,255,.85)' }}>{me?.active ? 'As a student, every book here is free. Add any book to your library and read it anytime.' : 'Buy any book and read it instantly. Sommyart Academy students get every book free.'}</p>
    </div></header>
    <div className="wrap" style={{ padding: '32px 16px 80px' }}>
      <div className="tabs" style={{ justifyContent: 'center' }}>
        <a className={'tabbtn' + (!cur && !mine ? ' on' : '')} href="/library">All books</a>
        {me && <a className={'tabbtn' + (mine ? ' on' : '')} href="/library?v=mine">📚 My library ({me.owned?.length || 0})</a>}
        {cats.map(c => <a key={c} className={'tabbtn' + (cur === c ? ' on' : '')} href={`/library?c=${encodeURIComponent(c)}`}>{c}</a>)}
      </div>
      {list.length ? <div className="lib-grid">{list.map(b => <div key={b.id} className="lib-card">
        <a href={`/library/${b.slug}`} className="lib-cover">{b.cover_url ? <img src={b.cover_url} alt={b.title} loading="lazy" /> : <span>{b.title}</span>}</a>
        <div className="lib-body"><a href={`/library/${b.slug}`}><b>{b.title}</b></a>{b.author && <small>{b.author}</small>}
          <div className="lib-meta">{me?.active ? <span className="pill approved">Free for students</span> : b.price > 0 ? <b className="lib-price">{naira(b.price)}</b> : <span className="pill approved">Students only</span>}{b.pages ? <small>{b.pages} pages</small> : null}</div>
          <BookActions book={b} me={me} compact /></div>
      </div>)}</div> : <p className="center sub" style={{ margin: '40px auto' }}>{mine ? 'Your library is empty. Tap "Add to my library" on any book.' : 'New books are coming soon.'}</p>}
    </div><Footer /><Chat /></div>);
}
