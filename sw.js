// service worker: التطبيق كله بيتحفظ على الجهاز، فبيفتح ويشتغل من غير نت.
const CACHE = 'sanaie-v98';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './manifest.webmanifest',
  './db.js', './model.js', './invoice.js', './media.js', './gallery.js', './prices.js', './accessories.js',
  './scene3d.js', './share.js', './thermal.js', './video.js', './design.js', './view3d.js',
  './cost.js', './geometry.js', './nesting.js', './sheets.js', './settings.js',
  './workers.js', './attendance.js', './overheads.js', './materials.js', './miter.js', './payments.js',
  './profiles.js', './matreport.js', './xlsx.js', './room.js', './calibrate.js', './backup.js', './consumables.js', './deductions.js', './catalog.js', './stock.js', './takeoff.js', './fittings.js', './returns.js', './purchases.js', './treasury.js', './inventory.js', './statement.js', './reports.js', './access.js', './payroll.js', './suppliersearch.js', './offcuts.js', './reservations.js', './purchaseorders.js', './colours.js', './labels.js', './aging.js', './install.js', './painting.js', './quotes.js', './glassorders.js', './dataadmin.js', './measurements.js', './export.js', './help.js', './newprofiles.js', './production.js', './bench.js', './remake.js', './reps.js', './alternatives.js', './importing.js', './dashboard.js', './arcs.js', './waste.js', './units.js', './branding.js', './kitchen3d.js', './layout.js', './wizard.js', './vendor/three.module.js', './vendor/RoomEnvironment.js', './tests/run.mjs', './tests/cutting.mjs',
  './icon-192.png', './icon-512.png',
  './icon-192-maskable.png', './icon-512-maskable.png'
];

self.addEventListener('install', (e) => {
  // بنجيب الملفات من الشبكة نفسها مش من كاش المتصفح: من غير كده نسخة جديدة ممكن تتحفظ
  // بملفات قديمة من كاش الـHTTP وتفضل على الموبايل أسبوع.
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => fetch(new Request(u, { cache: 'reload' }))
        .then((res) => { if (!res.ok) throw new Error(u); return c.put(new Request(u), res); }))))
      .then(() => self.skipWaiting())
  );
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
