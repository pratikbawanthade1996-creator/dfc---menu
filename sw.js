const ROOT = self.registration.scope;
const CACHE = "dfc-menu-v1";
const CORE_ASSETS = [
  ROOT,
  new URL("index.html", ROOT).href,
  new URL("style.css", ROOT).href,
  new URL("manifest.json", ROOT).href,
  new URL("images/cover.webp", ROOT).href,
  new URL("images/chef-special.webp", ROOT).href,
  new URL("images/fried-chicken.webp", ROOT).href,
  new URL("images/combos.webp", ROOT).href,
  new URL("images/snacks.webp", ROOT).href,
  new URL("images/beverages.webp", ROOT).href,
  new URL("images/icon-192.png", ROOT).href,
  new URL("images/icon-512.png", ROOT).href
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(new URL("index.html", ROOT).href, copy));
          return response;
        })
        .catch(() => caches.match(new URL("index.html", ROOT).href))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (!response.ok) return response;
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      });
    })
  );
});
