// Google Gemini helpers: resumable file upload (video / PDF), and JSON or text generation.
const KEY = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
export const geminiReady = () => !!KEY();
const API = 'https://generativelanguage.googleapis.com';
export const MODELS = () => [process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-flash-lite-latest'].filter(Boolean);
export const CHUNK = 16 * 1024 * 1024; // multiple of 8 MiB, as resumable uploads require

export async function startUpload(size, mime, name) {
  const r = await fetch(`${API}/upload/v1beta/files?key=${KEY()}`, {
    method: 'POST',
    headers: { 'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start', 'X-Goog-Upload-Header-Content-Length': String(size), 'X-Goog-Upload-Header-Content-Type': mime, 'Content-Type': 'application/json' },
    body: JSON.stringify({ file: { display_name: String(name || 'lesson').slice(0, 100) } }),
  });
  const url = r.headers.get('x-goog-upload-url');
  if (!r.ok || !url) throw new Error(`Gemini upload start failed (${r.status}): ${(await r.text()).slice(0, 200)}`);
  return url;
}
// Sends one chunk. Returns the file object when this was the final chunk.
export async function sendChunk(url, buf, offset, last) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Length': String(buf.length), 'X-Goog-Upload-Offset': String(offset), 'X-Goog-Upload-Command': last ? 'upload, finalize' : 'upload' }, body: buf });
  if (!r.ok) throw new Error(`Gemini upload failed (${r.status}): ${(await r.text()).slice(0, 200)}`);
  return last ? (await r.json()).file : null;
}
export async function fileState(name) {
  const r = await fetch(`${API}/v1beta/${name}?key=${KEY()}`, { cache: 'no-store' });
  const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || 'Could not check the file');
  return j; // { state: PROCESSING | ACTIVE | FAILED, uri, mimeType }
}
export async function deleteFile(name) { try { await fetch(`${API}/v1beta/${name}?key=${KEY()}`, { method: 'DELETE' }); } catch {} }

// parts: array of Gemini parts. Tries each model until one answers.
export async function generate(parts, { json = false, schema, system, temperature = 0.4, maxTokens = 8192, lowMedia = false } = {}) {
  let last = '';
  for (const model of MODELS()) {
    const generationConfig = { temperature, maxOutputTokens: maxTokens, ...(json ? { responseMimeType: 'application/json' } : {}), ...(schema ? { responseSchema: schema } : {}), ...(lowMedia ? { mediaResolution: 'MEDIA_RESOLUTION_LOW' } : {}) };
    const body = { contents: [{ role: 'user', parts }], generationConfig, ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}) };
    try {
      const r = await fetch(`${API}/v1beta/models/${model}:generateContent?key=${KEY()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { last = `${model}: ${j.error?.message || r.status}`; continue; }
      const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      if (!text) { last = `${model}: empty answer (${j.candidates?.[0]?.finishReason || 'no reason'})`; continue; }
      return json ? JSON.parse(text.replace(/^```(json)?|```$/g, '').trim()) : text;
    } catch (e) { last = `${model}: ${e.message}`; }
  }
  throw new Error('AI could not answer. ' + last);
}
