// VITALIS service worker
// Caches only the static app shell (HTML/CSS/JS/icons) so the app opens
// instantly and works offline. API calls (/api/...) always go to the
// network — caching login state, symptom matches, or hospital distances
// would be actively wrong to serve stale.

const CACHE_NAME = "vitalis-shell-v1";
const SHELL_FILES = [
  "/login.html",
  "/app.html",
  "/css/style.css",
  "/js/config.js",
  "/js/auth.js",
  "/js/app.js",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never cache API calls — always hit the network so login state,
  // symptom matches, and hospital distances stay live. The backend now
  // lives on a different origin (Render), so this also skips anything
  // that isn't same-origin as the frontend.
  if (url.pathname.startsWith("/api/") || url.origin !== self.location.origin) {
    return; // let the browser handle it normally
  }

  // Cache-first for the static shell; fall back to network for anything else.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request).catch(() => {
          // Offline and not cached — for navigations, fall back to app shell.
          if (event.request.mode === "navigate") {
            return caches.match("/app.html");
          }
        })
      );
    })
  );
});
