// Помощник для значка OXY на экране телефона: держит копию страницы-приложения, чтобы она открывалась
// и без интернета (связь с роботом идёт по Bluetooth, интернет для неё не нужен).
// Всегда сначала берёт свежую версию с сайта — так обновления приходят сами; копия — только если сети нет.
const CACHE = 'oxy-app-v1';
const FILES = ['app.html', 'logo.svg', 'places.js', 'manifest.webmanifest',
               'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // шрифты и прочее — как обычно
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
