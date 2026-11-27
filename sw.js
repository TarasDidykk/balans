// Кеш застосунку, щоб він відкривався без інтернету.
const CACHE = 'balans-v9';
const SHELL = ['./', 'index.html', 'manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const ok = url.origin === location.origin || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!ok) return; // Google-скрипт завжди напряму
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }
      // сайт недоступний (помилка хостингу) — відкриваємо збережену копію застосунку
      return caches.match(req).then(r => r || caches.match('index.html')).then(r => r || res);
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
