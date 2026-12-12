/* Pidol's service worker: offline app shell, cached static assets, and an update prompt. */
const VERSION = 'pidols-v6';
const SHELL = `${VERSION}-shell`;
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const PRECACHE = [
  '/', '/app', '/signin', '/franchise', '/menu', '/privacy', '/offline.html',
  '/club', '/club/menu', '/club/order', '/club/checkout', '/club/rewards', '/club/orders', '/club/plans', '/club/account',
  '/partner', '/partner/orders', '/partner/production', '/partner/stock', '/partner/more', '/partner/supplies', '/partner/compliance',
  '/partner/library', '/partner/training', '/partner/news', '/partner/finance', '/partner/reports', '/partner/marketing', '/partner/opening', '/partner/account',
  '/hq', '/hq/branches', '/hq/reports', '/hq/supply', '/hq/compliance', '/hq/library', '/hq/pipeline', '/hq/onboarding', '/hq/royalties',
  '/hq/training', '/hq/comms', '/hq/marketing', '/hq/audit', '/hq/team',
  '/img/logo/mascot-badge-320.webp', '/img/logo/mascot-icon-128.webp', '/img/velxsyra-64.webp', '/img/velxsyra-128.webp',
  '/icons/icon-192.png', '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => undefined)))));
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  // Sent on sign-out: forget cached pages so the next person on this device starts clean.
  if (event.data === 'PURGE') event.waitUntil(caches.delete(PAGES));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const staleWhileRevalidate = async (req, cacheName) => {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
};

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_next/webpack-hmr') || url.pathname.startsWith('/__nextjs')) return;

  // Pages: network first, then the cached copy, then the offline page.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) (await caches.open(PAGES)).put(req, res.clone());
        return res;
      } catch {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('/offline.html')) || Response.error();
      }
    })());
    return;
  }
  // Build output, fonts and images: serve from cache, refresh in the background.
  if (url.pathname.startsWith('/_next/static/') || /\.(?:js|css|woff2|webp|png|jpg|svg|ico)$/.test(url.pathname) || url.pathname === '/manifest.webmanifest') {
    event.respondWith(staleWhileRevalidate(req, STATIC));
  }
});
