const CACHE_NAME = "techassure-v3";
const PRECACHE = ["/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Only this site's own files: extension (chrome-extension://) and third-party
  // requests can't be stored in the Cache API, so leave them to the browser.
  if (url.origin !== self.location.origin) return;

  // Let Next.js / HMR / RSC traffic pass through untouched
  if (
    url.pathname.startsWith("/_next/") ||
    url.pathname.includes("hot-update") ||
    url.pathname.startsWith("/__next")
  ) {
    return;
  }

  // Network first so pages and updated images are always fresh; the cache is
  // only the offline fallback.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (request.mode !== "navigate" && response.ok && response.type === "basic") {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") return (await caches.match("/")) ?? Response.error();
        return Response.error();
      }),
  );
});
