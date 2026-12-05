const CACHE_NAME = "dataleak-ng-v2";
const ASSETS = ["./", "./index.html", "./styles.css", "./app.js", "./tariffs.json", "./manifest.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request)));
});