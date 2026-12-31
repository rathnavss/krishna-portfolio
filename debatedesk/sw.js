"use strict";

/* DebateDesk service worker: caches the whole app so it works offline.
   A failed install keeps the old worker and the old cache, so no one gets a blank screen. */
const CACHE_NAME = "debateDesk-v49";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./pdf.js",
  "./docx.js",
  "./plugins/core.js",
  "./plugins/sample-plugins.js",
  "./docs/plugins.html",
  "./vendor/jszip.min.js",
  "./manifest.webmanifest",
  "./icons/favicon.ico",
  "./icons/favicon.svg",
  "./icons/favicon-32.png",
  "./icons/icon.svg",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

function offlinePage() {
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>DebateDesk is offline</title>' +
    '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f4f0;color:#1c1e21;font-family:Georgia,serif}' +
    'main{max-width:420px;padding:24px;text-align:center}p{color:#666b73;font-family:system-ui,sans-serif;line-height:1.55}' +
    'a{display:inline-block;margin-top:8px;padding:10px 16px;border-radius:10px;background:#1c1e21;color:#fff;text-decoration:none;font-family:system-ui,sans-serif;font-size:14px}</style>' +
    '</head><body><main><h1>DebateDesk is offline</h1>' +
    '<p>This copy is not ready for offline use yet. Open DebateDesk once with internet, then try again. Your saved files are safe.</p>' +
    '<a href="./index.html">Try again</a></main></body></html>';
  return new Response(html, {
    status: 503,
    statusText: "Offline",
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function cachedShell(req) {
  return caches.match(req, { ignoreSearch: true })
    .then((cached) => cached || caches.match("./index.html"))
    .then((page) => page || offlinePage())
    .catch(() => offlinePage());
}

self.addEventListener("install", (event) => {
  // "cache: reload" makes the browser fetch fresh files from the network,
  // so a new version never gets old files from the browser cache.
  const requests = ASSETS.map((url) => new Request(url, { cache: "reload" }));
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(requests))
      .then(() => self.skipWaiting())
      .catch((err) => caches.delete(CACHE_NAME).then(() => { throw err; }))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: try the network first so a new version loads at once when online.
  // With no internet, or when the server sends an error, use the cached app shell.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          // The app shell is already cached at install. Skip query-string URLs such as ?action=new.
          if (!url.search) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        }
        return cachedShell(req);
      }).catch(() => cachedShell(req))
    );
    return;
  }

  // Files: use the cached copy first so every feature works offline.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => new Response("Offline", { status: 503, statusText: "Offline" }));
    })
  );
});
