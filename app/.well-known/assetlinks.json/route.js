// Digital Asset Links for the Play Store app (Trusted Web Activity).
// Set ANDROID_PACKAGE (e.g. site.sommyartacademy.twa) and ANDROID_SHA256 (comma-separated signing fingerprints) in Vercel.
export const dynamic = 'force-dynamic';
export function GET() {
  const pkg = process.env.ANDROID_PACKAGE; const fps = (process.env.ANDROID_SHA256 || '').split(',').map(s => s.trim()).filter(Boolean);
  const body = pkg && fps.length ? [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: pkg, sha256_cert_fingerprints: fps } }] : [];
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' } });
}
