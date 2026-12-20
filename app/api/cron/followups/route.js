import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { runFollowups } from '@/lib/followups';
export const dynamic = 'force-dynamic'; export const maxDuration = 60;
async function handle(req) {
  const s = req.headers.get('x-cron-secret') || '';
  if (!s) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { data: ok } = await supabase.rpc('followup_cron_ok', { p_secret: s });
  if (!ok) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const dry = new URL(req.url).searchParams.get('dry') === '1';
  return NextResponse.json(await runFollowups({ dry }));
}
export const POST = handle;
export const GET = handle;
