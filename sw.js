// service worker: التطبيق كله بيتحفظ على الجهاز، فبيفتح ويشتغل من غير نت.
const CACHE = 'sanaie-v25';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './manifest.webmanifest',
  './db.js', './model.js', './invoice.js',
  './scene3d.js', './share.js', './thermal.js', './video.js', './design.js', './view3d.js',
  './cost.js', './geometry.js', './nesting.js', './sheets.js', './settings.js',
  './workers.js', './attendance.js', './overheads.js', './materials.js', './miter.js', './payments.js',
  './profiles.js', './matreport.js', './xlsx.js', './room.js', './calibrate.js', './backup.js', './consumables.js', './deductions.js', './catalog.js',
  './icon-192.png', './icon-512.png',
  './icon-192-maskable.png', './icon-512-maskable.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
