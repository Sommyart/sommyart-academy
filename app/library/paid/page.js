import Nav from '@/components/Nav';
import { libVerify, readerUrl } from '@/lib/library';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Payment · Sommyart Academy Library', robots: { index: false } };
export default async function Paid({ searchParams }) {
  const r = await libVerify(searchParams.reference || searchParams.trxref || '');
  return (<div className="page"><Nav /><main className="wrap lms-empty">
    {r.ok ? <><h1>Thank you! 🎉</h1><p>Your payment for <b>{r.book?.title}</b> is confirmed. We've also emailed your personal reading link to <b>{r.order.email}</b>.</p><a className="btn btn-primary" href={readerUrl(r.order.book_id, r.order.token)}>📖 Read my ebook now</a></>
      : <><h1>Payment not confirmed</h1><p>{r.reason}. If money left your account, please message us on WhatsApp (+234 913 455 9428) with your email and we'll sort it out.</p><a className="btn btn-primary" href="/library">Back to the library</a></>}
  </main></div>);
}
