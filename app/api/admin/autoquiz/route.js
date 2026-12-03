import { NextResponse } from 'next/server';
import { isAdmin, ADMIN_KEY } from '@/lib/admin';
import { supabase } from '@/lib/supabase';
import { presignGet, LMS_BUCKET } from '@/lib/r2';
import { geminiReady, startUpload, sendChunk, fileState, generate, deleteFile, CHUNK } from '@/lib/gemini';
import { cleanQuiz, QUIZ_SCHEMA, quizPrompt } from '@/lib/quiz';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const MIME = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', pdf: 'application/pdf' };
const BUDGET = 40000; // ms of upload work per call, so each call ends well inside the time limit

// POST { action: 'start' | 'step' | 'list', lesson, force }
// The admin page calls 'start' once, then 'step' every few seconds until status is done or error.
export async function POST(req) {
  if (!isAdmin()) return bad('Not logged in', 401);
  const b = await req.json().catch(() => ({})); const k = ADMIN_KEY();
  const set = async (p) => (await supabase.rpc('aq_set', { k, p_lesson: b.lesson, p })).data;
  if (b.action === 'list') return NextResponse.json({ jobs: (await supabase.rpc('aq_list', { k })).data || [] });
  if (!/^[0-9a-f-]{36}$/.test(b.lesson || '')) return bad('Bad lesson');
  if (!geminiReady()) return bad('Add GEMINI_API_KEY in Vercel to turn on AI quizzes', 503);
  const { data: all } = await supabase.rpc('lms_admin_get', { k });
  const lesson = (all?.lessons || []).find(l => l.id === b.lesson); if (!lesson) return bad('Lesson not found', 404);
  const course = (all?.courses || []).find(c => c.id === lesson.course_id);
  try {
    if (b.action === 'start') {
      if (lesson.quiz?.length && !b.force) return NextResponse.json({ status: 'skipped', reason: 'Lesson already has a quiz' });
      const src = lesson.video_key || lesson.pdf_key; if (!src) return bad('Upload a video or PDF for this lesson first');
      const mime = MIME[src.split('.').pop().toLowerCase()] || 'video/mp4';
      const head = await fetch(await presignGet(src, 600, LMS_BUCKET()), { headers: { Range: 'bytes=0-0' } });
      const size = Number((head.headers.get('content-range') || '').split('/')[1] || head.headers.get('content-length'));
      if (!head.ok || !(size > 0)) throw new Error('Could not read the lesson file from storage');
      if (size > 2 * 1024 ** 3) throw new Error('File is over 2GB, too big for the AI');
      const url = await startUpload(size, mime, `${course?.title || ''} - ${lesson.title}`);
      return NextResponse.json(await set({ status: 'uploading', src_key: src, src_mime: mime, size, offset_bytes: 0, upload_url: url, file_uri: null, file_name: null, error: null }));
    }
    if (b.action !== 'step') return bad('Unknown action');
    let job = (await supabase.rpc('aq_get', { k, p_lesson: b.lesson })).data;
    if (!job?.lesson_id) return bad('No job for this lesson');
    if (job.status === 'done' || job.status === 'error') return NextResponse.json(job);
    if (job.status === 'uploading') {
      const t0 = Date.now(); const src = await presignGet(job.src_key, 3600, LMS_BUCKET()); let off = Number(job.offset_bytes) || 0; const size = Number(job.size);
      while (off < size && Date.now() - t0 < BUDGET) {
        const end = Math.min(off + CHUNK, size) - 1;
        const r = await fetch(src, { headers: { Range: `bytes=${off}-${end}` } }); if (!r.ok) throw new Error(`Storage read failed (${r.status})`);
        const buf = Buffer.from(await r.arrayBuffer()); const last = end + 1 >= size;
        const f = await sendChunk(job.upload_url, buf, off, last); off = end + 1;
        if (last) return NextResponse.json(await set({ status: 'processing', offset_bytes: off, file_name: f.name, file_uri: f.uri, upload_url: null }));
      }
      return NextResponse.json(await set({ offset_bytes: off }));
    }
    if (job.status === 'processing') {
      const f = await fileState(job.file_name);
      if (f.state === 'FAILED') throw new Error('Google could not process this file');
      if (f.state !== 'ACTIVE') return NextResponse.json(await set({}));
      job = await set({ status: 'generating' });
    }
    if (job.status === 'generating') {
      const isVideo = job.src_mime.startsWith('video');
      const out = await generate([{ fileData: { mimeType: job.src_mime, fileUri: job.file_uri } }, { text: quizPrompt(course?.title || '', lesson.title, isVideo) }], { json: true, schema: QUIZ_SCHEMA, lowMedia: isVideo, temperature: 0.5 });
      const qs = cleanQuiz((out.questions || []).slice(0, 7));
      if (qs.length < 3) throw new Error('AI returned too few questions');
      const { error } = await supabase.rpc('lms_quiz_save', { k, p_lesson: b.lesson, p_questions: qs }); if (error) throw new Error('Could not save the quiz');
      deleteFile(job.file_name);
      return NextResponse.json(await set({ status: 'done', error: null }));
    }
    return NextResponse.json(job);
  } catch (e) {
    return NextResponse.json(await set({ status: 'error', error: String(e.message || e).slice(0, 300) }) || { status: 'error', error: e.message });
  }
}
