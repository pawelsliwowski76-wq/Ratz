// RATZ Shooting Center — service worker.
// Zasada: dane użytkownika (HTML, RSC, akcje) zawsze idą z sieci i NIE są cache'owane,
// żeby na wspólnym telefonie nikt nie zobaczył cudzych wyników. Cache'ujemy tylko
// niezmienne pliki statyczne i stronę "brak połączenia".
const VERSION = "ratz-v2"; // podbij przy zmianie ikon/logo — stary cache zostanie usunięty
const STATIC_CACHE = `${VERSION}-static`;
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/logo.png", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((c) => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return; // akcje serwera, logowanie — bez ingerencji
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pełne przejście na stronę: sieć, a gdy jej brak — strona offline.
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  // Pliki z hashem w nazwie (JS, CSS, fonty) i ikony nigdy się nie zmieniają — cache-first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname === "/logo.png") {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
  // Wszystko inne (RSC, API, manifest) — zwykła sieć.
});
