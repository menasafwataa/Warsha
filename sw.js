// service worker: التطبيق كله بيتحفظ على الجهاز، فبيفتح ويشتغل من غير نت.
//
// قاعدة الجلب (مهمة): ملفات الكود **شبكة الأول** — index.html وapp.js وكل الـmodules
// والـCSS. السبب إن cache-first على الكود معناها إن أي رفعة جديدة توصل لـsw.js بس،
// والمستخدم يفضل شايف النسخة القديمة أسبوع. الصور والخطوط والأيقونات بس هي اللي
// cache-first، لأنها نادرًا ما تتغير وأول تحميل لها هو اللي بيهم.
//
// ولما الشبكة تفشل (ورشة من غير نت)، بنرجع للكاش — فالتطبيق يفضل شغال أوف لاين زي الأول.
const CACHE = 'sanaie-v559';
const CODE_RE = /\.(?:js|mjs|css|html|webmanifest|json)$/i;
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './app.bundle.js', './manifest.webmanifest',
  './catalogpick.js', './costsettings.js', './equations.js', './laser.js', './market-catalog.js', './profilemerge.js',
  './db.js', './model.js', './invoice.js', './media.js', './gallery.js', './prices.js', './accessories.js',
  './video-timeline.js', './scene3d.js', './share.js', './thermal.js', './video.js', './design.js', './view3d.js',
  './cost.js', './designparts.js', './design-catalogue.js', './finishes.js', './geometry.js', './nesting.js', './sheets.js', './settings.js',
  './workers.js', './attendance.js', './overheads.js', './materials.js', './miter.js', './payments.js',
  './profiles.js', './matreport.js', './xlsx.js', './room.js', './calibrate.js', './backup.js', './consumables.js', './deductions.js', './catalog.js', './stock.js', './takeoff.js', './fittings.js', './returns.js', './purchases.js', './treasury.js', './inventory.js', './statement.js', './reports.js', './access.js', './payroll.js', './suppliersearch.js', './offcuts.js', './reservations.js', './purchaseorders.js', './colours.js', './labels.js', './aging.js', './install.js', './painting.js', './quotes.js', './glassorders.js', './dataadmin.js', './measurements.js', './export.js', './help.js', './newprofiles.js', './production.js', './bench.js', './remake.js', './reps.js', './alternatives.js', './importing.js', './dashboard.js', './arcs.js', './waste.js', './units.js', './shapeadjust.js', './hlc.js', './sync.js', './synclocal.js', './offline-mode.js', './snapshots.js', './i18n.js', './openingphotos.js', './designlog.js', './branding.js', './kitchen3d.js', './layout.js', './wizard.js', './vendor/three.module.js', './vendor/RoomEnvironment.js',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png', './stageguide.js', './pipeline.js',
  './icon-192-maskable.png', './icon-512-maskable.png', './field.js', './paymigrate.js', './divisions.js', './costing.js', './instalments.js', './warehouses.js', './currencies.js', './assistant.js', './workshop-prices.js', './digits.js', './tax.js',
  './fonts/cairo-arabic.woff2', './fonts/cairo-latin.woff2',
  './colour-catalogue.js', './shapes-icons.js', './glass-catalogue.js', './accessories-catalogue.js',
  './design-alts.js',
  './design-print.js',
  './designs.js',
  './en-extra.js',
  './geo.js',
  './governorates.js',
  './heights.js',
  './homesvg.js',
  './kings.js',
  './kitchenlayout.js',
  './kitchens.js',
  './license.js',
  './marble.js',
  './orderdisplay.js',
  './orderprofit.js',
  './pricemeta.js',
  './quickkitchen.js',
  './quote-sheet.js',
  './readiness.js',
  './rooms.js',
  './shading.js',
  './shapes.js',
  './shutter.js',
  './steps.js',
  './store.js',
  './supplierxlsx.js',
  './syncconflicts.js',
  './today.js',
  './ui-map.js',
];

self.addEventListener('install', (e) => {
  // بنجيب الملفات من الشبكة نفسها مش من كاش المتصفح: من غير كده نسخة جديدة ممكن تتحفظ
  // بملفات قديمة من كاش الـHTTP وتفضل على الموبايل أسبوع.
  e.waitUntil(
    caches.open(CACHE)
      // كل ملف لوحده: ملف واحد فشل (صورة ناقصة مثلًا) مايوقفش تركيب النسخة كلها،
      // والتركيب بيكمّل باللي نجح — والباقي بيتجاب أول ما الشبكة ترجع.
      .then((c) => Promise.allSettled(ASSETS.map((u) => fetch(new Request(u, { cache: 'reload' }))
        .then((res) => { if (!res.ok) throw new Error(u); return c.put(new Request(u), res); }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  // الكاشات القديمة بتتمسح، والصفحة المفتوحة بتاخد النسخة الجديدة على طول.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/** شبكة الأول، وكاش لو الشبكة وقعت. */
async function networkFirst(req, fallbackUrl) {
  try {
    const res = await fetch(req, { cache: 'no-store' });
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }
    throw new Error('bad status ' + (res && res.status));
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (fallbackUrl) {
      const fb = await caches.match(fallbackUrl);
      if (fb) return fb;
    }
    if (req.mode === 'navigate') {
      const idx = await caches.match('./index.html');
      if (idx) return idx;
    }
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

/** كاش الأول (للصور والخطوط). */
async function cacheFirst(req) {
  const hit = await caches.match(req, { ignoreSearch: true });
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
    }
    return res;
  } catch (err) {
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // sw.js نفسه مايتكاشش أبدًا — لازم المتصفح يشوف النسخة الجديدة
  if (url.pathname.endsWith('/sw.js')) return;
  if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req, './index.html'));
    return;
  }
  if (CODE_RE.test(url.pathname)) {
    e.respondWith(networkFirst(req));
    return;
  }
  e.respondWith(cacheFirst(req));
});
