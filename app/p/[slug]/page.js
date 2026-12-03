import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Chat from '@/components/Chat';
import { supabase } from '@/lib/supabase';
import Frame from './Frame';
export const revalidate = 60;
const get = async (slug) => { const { data } = await supabase.rpc('sp_public', { p_slug: slug }); return data?.[0]; };
export async function generateMetadata({ params }) {
  const p = await get(params.slug); if (!p) return { title: 'Page not found' };
  return { title: `${p.title} · Sommyart Academy`, description: p.description || undefined, alternates: { canonical: `/p/${p.slug}` } };
}
export default async function Page({ params }) {
  const p = await get(params.slug); if (!p) notFound();
  return (<div className="page"><Nav /><main><h1 className="sr-only">{p.title}</h1><Frame slug={p.slug} /></main><Footer /><Chat /></div>);
}
