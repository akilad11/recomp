const CACHE = "recomp-v3";
const ASSETS = ["index.html","manifest.json","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  var req = e.request;
  var isNav = req.mode === "navigate" || req.destination === "document";
  if (isNav) {
    // network-first for the page, so a new version shows as soon as you're online
    e.respondWith(
      fetch(req).then(res => { var copy = res.clone(); caches.open(CACHE).then(c => c.put("index.html", copy)); return res; })
        .catch(() => caches.match("index.html"))
    );
    return;
  }
  // cache-first for static assets (icons, fonts), with runtime caching
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      try { var u = new URL(req.url);
        if (u.origin === location.origin || u.host.indexOf("gstatic") > -1 || u.host.indexOf("googleapis") > -1) {
          var copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy));
        }
      } catch (_) {}
      return res;
    }).catch(() => undefined))
  );
});
