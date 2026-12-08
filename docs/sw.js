/* Offline support for the Tamil Jathagam app. Pages: network first, then cache.
 * Scripts, styles and images: cache first, refreshed in the background. MIT License. */
const VERSION = "tj-v1.3.2";
const CORE = [
  "./", "./index.html", "./jathagam/", "./porutham/", "./rasi-palan/", "./panchangam/", "./calendar/", "./manifest.webmanifest",
  "./assets/astronomy.browser.min.js", "./assets/jathagam.js", "./assets/predict.js", "./assets/forecast.js",
  "./assets/chat.js", "./assets/nav.css", "./privacy/", "./assets/calc.js", "./assets/rasipalan.js", "./assets/lang.js", "./assets/site.css",
  "./icons/icon-192.png", "./icons/icon-512.png",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => {
      if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
