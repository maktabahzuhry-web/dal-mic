/* ============================================================================
 * DAL Ceria — Service Worker (simpan sebagai sw.js di root Cloudflare/GitHub Pages)
 * ============================================================================ */
const DAL_SW_CACHE = "dal-ceria-pwa-v1";
const DAL_STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(DAL_SW_CACHE).then(function (cache) {
      return cache.addAll(DAL_STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== DAL_SW_CACHE; })
            .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = req.url || "";
  if (url.indexOf("script.google.com") !== -1 || url.indexOf("script.googleusercontent.com") !== -1) {
    return;
  }
  event.respondWith(
    caches.match(req).then(function (cached) {
      const netFetch = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(DAL_SW_CACHE).then(function (c) { c.put(req, clone); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || netFetch;
    })
  );
});
