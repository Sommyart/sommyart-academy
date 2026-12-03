'use client';
import { useEffect, useRef, useState } from 'react';
// Shows an AI-built page in a locked-down sandbox and saves its form submissions.
export default function Frame({ slug, preview, version }) {
  const ref = useRef(null); const [h, setH] = useState(900);
  useEffect(() => {
    const on = (e) => {
      if (!ref.current || e.source !== ref.current.contentWindow) return; const m = e.data || {};
      if (m.type === 'sa-height' && m.h > 100) setH(Math.min(m.h + 8, 40000));
      if (m.type === 'sa-form' && m.data && !preview) fetch('/api/pages/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, data: m.data }) }).catch(() => {});
    };
    window.addEventListener('message', on); return () => window.removeEventListener('message', on);
  }, [slug, preview]);
  return <iframe ref={ref} title={slug} src={`/pagebox/${slug}${preview ? `?preview=1&v=${version || Date.now()}` : ''}`} sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" style={{ width: '100%', height: h, border: 0, display: 'block' }} />;
}
