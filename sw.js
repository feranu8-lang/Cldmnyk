// Main yuk: menyimpan aplikasi supaya bisa dibuka tanpa internet.
const CACHE = 'main-yuk-v5';
const FILES = ['./', './index.html', './suara.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('main-yuk-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Halaman: ambil versi terbaru dulu, pakai simpanan kalau offline.
// Gambar, huruf dan rekaman suara: pakai simpanan dulu.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const save = res => {
    if (res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.mode === 'navigate' ? './index.html' : e.request, copy))); }
    return res;
  };
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(save).catch(() => caches.match('./index.html')));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(save)));
  }
});
