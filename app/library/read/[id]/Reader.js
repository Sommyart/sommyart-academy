'use client';
import { useEffect, useRef, useState } from 'react';
// Renders the PDF page by page with pdf.js (served from /pdfjs), with no browser download button.
const loadPdfJs = () => new Promise((res, rej) => {
  if (window.pdfjsLib) return res(window.pdfjsLib);
  const s = document.createElement('script'); s.src = '/pdfjs/pdf.min.js';
  s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.js'; res(window.pdfjsLib); }; s.onerror = () => rej(new Error('Could not load the reader'));
  document.head.appendChild(s);
});
export default function Reader({ book, order }) {
  const [info, setInfo] = useState(null); const [err, setErr] = useState(''); const [pdf, setPdf] = useState(null); const [page, setPage] = useState(1); const [zoom, setZoom] = useState(1);
  const canvas = useRef(null); const wrap = useRef(null); const task = useRef(null);
  const key = `sa-lib-page-${book}`;
  useEffect(() => { (async () => {
    try {
      const r = await fetch(`/api/library/file?b=${book}${order ? `&o=${encodeURIComponent(order)}` : ''}`); const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Could not open the book'); setInfo(j);
      const lib = await loadPdfJs(); const doc = await lib.getDocument({ url: j.url, isEvalSupported: false }).promise; setPdf(doc);
      try { const p = Number(localStorage.getItem(key)); if (p > 0 && p <= doc.numPages) setPage(p); } catch {}
    } catch (e) { setErr(e.message); }
  })(); }, [book, order]);
  useEffect(() => { if (!pdf || !canvas.current) return; (async () => {
    const p = await pdf.getPage(page); const w = Math.min(wrap.current.clientWidth, 900);
    const base = p.getViewport({ scale: 1 }); const vp = p.getViewport({ scale: (w / base.width) * zoom * (window.devicePixelRatio || 1) });
    const c = canvas.current; c.width = vp.width; c.height = vp.height; c.style.width = (vp.width / (window.devicePixelRatio || 1)) + 'px';
    if (task.current) try { task.current.cancel(); } catch {}
    task.current = p.render({ canvasContext: c.getContext('2d'), viewport: vp }); try { await task.current.promise; } catch {}
    try { localStorage.setItem(key, String(page)); } catch {}
  })(); }, [pdf, page, zoom]);
  useEffect(() => { const h = (e) => { if (e.key === 'ArrowRight') setPage(p => Math.min(p + 1, pdf?.numPages || p)); if (e.key === 'ArrowLeft') setPage(p => Math.max(1, p - 1)); }; window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [pdf]);
  if (err) return <main className="wrap lms-empty"><h1>📚 Library</h1><p>{err}</p><a className="btn btn-primary" href="/library">Back to the library</a> <a className="btn" href="/student">Log in</a></main>;
  const n = pdf?.numPages || 0; const go = (p) => { setPage(Math.max(1, Math.min(n, p))); window.scrollTo({ top: 0 }); };
  return (<main className="lib-reader" onContextMenu={e => e.preventDefault()}>
    <div className="lib-bar">
      <a href="/library" className="lib-ghost btn sm">← Library</a>
      <b className="lib-title">{info?.title || 'Opening…'}</b>
      <span className="lib-ctrl">
        <button className="btn sm lib-ghost" onClick={() => setZoom(z => Math.max(0.6, z - 0.2))} aria-label="Zoom out">−</button>
        <button className="btn sm lib-ghost" onClick={() => setZoom(z => Math.min(2.6, z + 0.2))} aria-label="Zoom in">＋</button>
        {info?.allow_download && <a className="btn sm btn-primary" href={`/api/library/file?b=${book}${order ? `&o=${encodeURIComponent(order)}` : ''}&dl=1`}>⬇️ Download</a>}
      </span>
    </div>
    <div ref={wrap} className="lib-page" onClick={e => { const x = e.clientX / window.innerWidth; if (zoom <= 1) { if (x > 0.7) go(page + 1); else if (x < 0.3) go(page - 1); } }}>
      {!pdf && <p style={{ textAlign: 'center', padding: 40 }}>Loading your book…</p>}
      <canvas ref={canvas} style={{ display: pdf ? 'block' : 'none' }} />
    </div>
    {n > 0 && <div className="lib-nav">
      <button className="btn sm lib-ghost" disabled={page <= 1} onClick={() => go(page - 1)}>← Prev</button>
      <span>Page <input type="number" min={1} max={n} value={page} onChange={e => go(Number(e.target.value) || 1)} /> of {n}</span>
      <button className="btn sm btn-primary" disabled={page >= n} onClick={() => go(page + 1)}>Next →</button>
    </div>}
  </main>);
}
