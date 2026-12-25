/* Aktif hanya saat dibuka lewat http(s). Halaman dan data selalu diambil baru; gambar dan font dari cache. */
const CACHE = 'maze-v3-23';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const keep = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; };
  if (/\/(media|photos|fonts)\//.test(url.pathname)) e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' })).then(keep).catch(() => caches.match(e.request)));
});
