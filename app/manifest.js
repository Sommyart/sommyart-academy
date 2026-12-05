export default function manifest() {
  return {
    id: '/', name: 'Sommyart Academy', short_name: 'Sommyart',
    description: 'Learn AI, prompt engineering, AI video, vibe coding and digital marketing. Your courses, library and certificates in one app.',
    start_url: '/learn?source=app', scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#ffffff', theme_color: '#3B2B9B', categories: ['education', 'productivity'], lang: 'en-NG',
    icons: [
      { src: '/app-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/app-icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/app-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'My courses', url: '/learn', icons: [{ src: '/app-icon-192.png', sizes: '192x192' }] },
      { name: 'Library', url: '/library', icons: [{ src: '/app-icon-192.png', sizes: '192x192' }] },
      { name: 'Student portal', url: '/student', icons: [{ src: '/app-icon-192.png', sizes: '192x192' }] },
    ],
  };
}
