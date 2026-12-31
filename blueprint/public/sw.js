/* Blueprint service worker.
   NOTE: './index.html' is NOT in this list on purpose. The live host redirects
   /index.html to / with a 307, and Safari/WebKit rejects a redirected response
   inside cache.addAll, which used to make the whole install fail on iPhone.
   Files are cached one by one, so a single missing file can never fail the install. */
const CACHE = 'blueprint-v14';
const OFFLINE_URL = './offline.html';
const ASSETS = [
  './', './offline.html', './styles.css', './app.js', './manifest.webmanifest',
  './icons/icon-96.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png',
  './data/events.js', './data/cards-core.js', './data/cards-marketing.js', './data/cards-finance.js', './data/cards-hospitality.js',
  './data/cards-entrepreneurship.js', './data/cards-bma.js', './data/cards-pfl.js',
  './data/exams-a.js', './data/exams-b.js', './data/roleplays.js', './data/projects.js', './data/tips.js', './data/judge-pool.js', './data/prep-sheets.js'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map(async u => {
      try {
        const res = await fetch(new Request(u, { cache: 'reload', redirect: 'follow' }));
        if (!res || !res.ok) return;
        let body = res;
        if (res.redirected) {
          // Safari cannot store a redirected response; store a clean copy instead.
          body = new Response(await res.blob(), { status: 200, statusText: 'OK', headers: res.headers });
        }
        await c.put(u, body);
      } catch (err) { /* keep going: one file must not fail the install */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && (k.indexOf('blueprint-') === 0 || k === 'diag-test' || k === 'diag-test2')).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'SKIP_WAITING') { self.skipWaiting(); return; }
  if (d.type === 'STATUS') {
    e.waitUntil((async () => {
      let have = 0; const missing = [];
      try {
        const c = await caches.open(CACHE);
        for (const u of ASSETS) { const hit = await c.match(u, { ignoreSearch: true }); if (hit) have++; else missing.push(u); }
      } catch (err) {}
      const msg = { type: 'STATUS', cache: CACHE, total: ASSETS.length, have, missing };
      if (e.ports && e.ports[0]) e.ports[0].postMessage(msg);
      else if (e.source) e.source.postMessage(msg);
    })());
  }
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Pages: cached app first, then the offline page. Never show a browser error page.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const hit = (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./'));
        if (hit) return hit;
        const res = await fetch(req);
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      } catch (err) {
        return (await caches.match('./')) || (await caches.match(OFFLINE_URL)) || new Response('<!doctype html><meta charset="utf-8"><title>Blueprint offline</title><h1>You are offline</h1><p>Open Blueprint once while online to save it for offline use.</p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  // Everything else: cache first, then network, then the offline page for page-like requests.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.ok && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(OFFLINE_URL));
    })
  );
});
