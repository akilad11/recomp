const CACHE = "recomp-v1";
const ASSETS = ["./","./index.html","./manifest.json","./icon-180.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      try { var u = new URL(e.request.url);
        if (u.origin === location.origin || u.host.indexOf("gstatic") > -1 || u.host.indexOf("googleapis") > -1) {
          var copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
        }
      } catch (_) {}
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});