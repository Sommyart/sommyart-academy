import Reader from './Reader';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Reading · Sommyart Academy Library', robots: { index: false } };
export default function Read({ params, searchParams }) { return <Reader book={params.id} order={String(searchParams.o || '')} />; }
