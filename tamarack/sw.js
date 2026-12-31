/* Tamarack offline service worker.
   Cache version: bump this string whenever the precache list changes. */
const CACHE_PREFIX = "tamarack-";
const LEGACY_CACHE_PREFIXES = ["shamrock-", "decahosaprep-"];
const CACHE_NAME = `${CACHE_PREFIX}2026-12-31-v16`;

const APP_SHELL = [
  "./",
  "./offline",
  "./manifest.webmanifest",
  "./fonts.css",
  "./fonts/dm-serif-display-400.woff2",
  "./fonts/dm-serif-display-400-italic.woff2",
  "./fonts/manrope-400.woff2",
  "./base.css?v=16",
  "./views.css?v=16",
  "./tools.css?v=16",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./data.js",
  "./event-ma.js",
  "./event-biotechnology.js",
  "./event-medical-spelling.js",
  "./event-food-marketing.js",
  "./event-job-interview.js",
  "./roleplays.js",
  "./judge.js",
  "./interview-questions.js",
  "./cards-ma-1.js",
  "./cards-ma-2.js",
  "./cards-biotech-1.js",
  "./cards-biotech-2.js",
  "./cards-spelling-1.js",
  "./cards-spelling-2.js",
  "./cards-food-1.js",
  "./cards-food-2.js",
  "./cards-interview-1.js",
  "./cards-interview-2.js",
  "./exam-ma.js",
  "./exam-biotech.js",
  "./exam-spelling.js",
  "./exam-food.js",
  "./app.js?v=16"
];

function scopeUrl(path) {
  return new URL(path, self.registration.scope).href;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map((path) => new Request(scopeUrl(path), { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => (
            (key.startsWith(CACHE_PREFIX) || LEGACY_CACHE_PREFIXES.some((prefix) => key.startsWith(prefix))) &&
            key !== CACHE_NAME
          ))
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function offlineText(message) {
  return new Response(message, {
    status: 503,
    statusText: "Offline",
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Offline": "1"
    }
  });
}

async function offlinePage() {
  const cache = await caches.open(CACHE_NAME);
  const page = await cache.match(scopeUrl("./offline"));
  return page || new Response(
    "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>Offline · Tamarack</title><body style=\"margin:0;padding:32px;background:#1c312c;color:#f6f9f7;font:16px/1.6 system-ui,sans-serif\"><h1 style=\"font-family:Georgia,serif\">You are offline</h1><p>This page is not saved on this device yet. Go online once, then try again.</p><p><button onclick=\"location.reload()\" style=\"padding:12px 18px;border:0;border-radius:12px;background:#557b71;color:#ffffff;font:inherit;font-weight:700\">Try again</button></p></body>",
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  );
}

async function handleNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (response && response.ok) {
      cache.put(scopeUrl("./"), response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(scopeUrl("./"));
    if (cached) return cached;
    return offlinePage();
  }
}

async function handleAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    return offlineText("Offline. This file is not saved on this device.");
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(request).catch(() => offlineText("Offline. This external file is not saved on this device."))
    );
    return;
  }

  if (url.pathname === "/sw.js") return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  event.respondWith(handleAsset(request));
});
