/* Pulse service worker.
   Files are cached one at a time. A missing or redirected file never fails the
   whole install, and redirected responses are rebuilt before they are stored.
   Safari/iOS rejects redirected responses from the Cache API. */
const CACHE = 'pulse-__VERSION__';
const PRECACHE = __ASSETS__;
const OFFLINE_URL = './offline.html';
const APP_SHELL = './';

function cleanHeaders(headers, dropLocation) {
  const h = new Headers(headers);
  h.delete('content-encoding');
  h.delete('content-length');
  h.delete('transfer-encoding');
  h.delete('vary');
  if (dropLocation) h.delete('location');
  return h;
}

async function cleanCopy(res) {
  if (!res || !res.ok) return null;
  const headers = cleanHeaders(res.headers, res.redirected);
  if (!res.redirected) {
    try { await res.clone().arrayBuffer(); } catch (e) { /* ignore */ }
    return new Response(await res.clone().blob(), { status: res.status, statusText: 'OK', headers });
  }
  const blob = await res.blob();
  return new Response(blob, { status: 200, statusText: 'OK', headers });
}

async function cacheOne(cache, url, opts) {
  try {
    const res = await fetch(new Request(url, Object.assign({ cache: 'reload', redirect: 'follow', credentials: 'same-origin' }, opts || {})));
    if (!res || !res.ok || (res.type && res.type !== 'basic')) return false;
    const copy = await cleanCopy(res);
    if (!copy) return false;
    await cache.put(url, copy);
    return true;
  } catch (e) {
    return false;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    let cache;
    try { cache = await caches.open(CACHE); } catch (e) { return; }
    const results = await Promise.all(PRECACHE.map((url) => cacheOne(cache, url)));
    const have = results.filter(Boolean).length;
    console.log('[Pulse SW] precached ' + have + ' of ' + PRECACHE.length + ' files');
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.indexOf('pulse-') === 0 && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function statusFor(cache) {
  let have = 0;
  const missing = [];
  for (const url of PRECACHE) {
    try {
      const hit = await cache.match(url, { ignoreSearch: true, ignoreVary: true });
      if (hit) have++; else missing.push(url);
    } catch (e) { missing.push(url); }
  }
  return { type: 'STATUS', cache: CACHE, version: '__VERSION__', total: PRECACHE.length, have, missing };
}

self.addEventListener('message', (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];
  if (data.type === 'SKIP_WAITING') { self.skipWaiting(); return; }
  if (data.type === 'STATUS') {
    event.waitUntil((async () => {
      let msg;
      try { msg = await statusFor(await caches.open(CACHE)); }
      catch (e) { msg = { type: 'STATUS', cache: CACHE, version: '__VERSION__', total: PRECACHE.length, have: 0, missing: PRECACHE, error: String(e) }; }
      if (port) port.postMessage(msg); else if (event.source) event.source.postMessage(msg);
    })());
    return;
  }
  if (data.type === 'REFRESH') {
    event.waitUntil((async () => {
      let msg;
      try {
        const cache = await caches.open(CACHE);
        const before = await statusFor(cache);
        for (const url of before.missing) await cacheOne(cache, url);
        msg = await statusFor(cache);
      } catch (e) {
        msg = { type: 'STATUS', cache: CACHE, version: '__VERSION__', total: PRECACHE.length, have: 0, missing: PRECACHE, error: String(e) };
      }
      if (port) port.postMessage(msg); else if (event.source) event.source.postMessage(msg);
    })());
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  // Pages: try the network first (so updates arrive), then the saved app shell, then offline.html.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          const copy = await cleanCopy(res.clone());
          if (copy) {
            const cache = await caches.open(CACHE);
            try { await cache.put(APP_SHELL, copy); } catch (e) { /* ignore quota */ }
          }
        }
        return res;
      } catch (e) {
        try {
          const cache = await caches.open(CACHE);
          const shell = await cache.match(APP_SHELL, { ignoreSearch: true, ignoreVary: true });
          if (shell) return shell;
          const offline = await cache.match(OFFLINE_URL, { ignoreSearch: true, ignoreVary: true });
          if (offline) return offline;
        } catch (err) { /* ignore */ }
        return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pulse offline</title><body style="font-family:system-ui;background:#e9efeb;color:#1c312c;padding:2rem"><h1>Pulse is offline</h1><p>Open Pulse once while online to save it for offline use.</p><a href="./#/today">Try again</a></body>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  // Everything else: saved copy first, then network and save a clean copy.
  event.respondWith((async () => {
    let cache;
    try { cache = await caches.open(CACHE); } catch (e) { cache = null; }
    if (cache) {
      const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
      if (hit) return hit;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok && (!res.type || res.type === 'basic') && cache) {
        try {
          const copy = await cleanCopy(res.clone());
          if (copy) await cache.put(req, copy);
        } catch (e) { /* ignore */ }
      }
      return res;
    } catch (e) {
      return new Response('Offline', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
