/* Loadplot service worker — minimal offline shell. */
const VERSION = "loadplot-v2";
const SHELL = ["/", "/icon.svg", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Network-first for the pack API with a short fallback to the last cached
  // response so the viewer still shows something offline.
  if (url.pathname.startsWith("/v1/pack")) {
    event.respondWith(
      fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => undefined);
          return r;
        })
        .catch(() => caches.match(req).then((r) => r ?? new Response("{}", { status: 503 }))),
    );
    return;
  }
  // Navigations: network-first so deploys don't serve stale HTML pointing
  // at missing hashed assets.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => undefined);
          return r;
        })
        .catch(() => caches.match(req).then((r) => r ?? Response.error())),
    );
    return;
  }
  // Stale-while-revalidate for static hashed GETs.
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => undefined);
          return r;
        })
        .catch(() => cached);
      return cached ?? networkFetch;
    }),
  );
});
