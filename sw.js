/* Aktif hanya saat dibuka lewat http(s). Halaman dan data selalu diambil baru; gambar dan font dari cache. */
const CACHE = 'maze-v3-24';
/* Bila ada versi lama, halaman yang sedang terbuka dimuat ulang sekali supaya langsung memakai versi baru. */
let lama = false;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => { const old = keys.filter(k => k.startsWith('maze-v3-') && k !== CACHE); lama = old.length > 0; return Promise.all(old.map(k => caches.delete(k))); }).then(() => self.clients.claim()).then(() => lama && self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.navigate(c.url).catch(() => {}))))));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const keep = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; };
  if (/\/(media|photos|fonts)\//.test(url.pathname)) e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then(keep).catch(() => caches.match(e.request)));
});
