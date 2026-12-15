/* TEACH-IN PRO · service worker pemasang
   Menyimpan halaman pemasang supaya ikon aplikasi boleh dibuka walaupun
   talian perlahan. Data sistem sebenar tetap datang dari Google Apps Script. */
const CACHE = 'tip-pemasang-v1';
const FAIL = ['./', './index.html', './config.js', './manifest.webmanifest',
  './ikon/ikon-192.png', './ikon/ikon-512.png', './ikon/favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FAIL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Rangkaian dahulu (supaya config.js terkini digunakan), cache jika luar talian. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      const salin = res.clone();
      caches.open(CACHE).then((c) => c.put(req, salin));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
