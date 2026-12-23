// service worker: التطبيق كله بيتحفظ على الجهاز، فبيفتح ويشتغل من غير نت.
//
// قاعدة الجلب (مهمة): ملفات الكود **شبكة الأول** — index.html وapp.js وكل الـmodules
// والـCSS. السبب إن cache-first على الكود معناها إن أي رفعة جديدة توصل لـsw.js بس،
// والمستخدم يفضل شايف النسخة القديمة أسبوع. الصور والخطوط والأيقونات بس هي اللي
// cache-first، لأنها نادرًا ما تتغير وأول تحميل لها هو اللي بيهم.
//
// ولما الشبكة تفشل (ورشة من غير نت)، بنرجع للكاش — فالتطبيق يفضل شغال أوف لاين زي الأول.
const CACHE = 'sanaie-v767';
const CODE_RE = /\.(?:js|mjs|css|html|webmanifest|json)$/i;
// ملفات الأوف لاين: الحزمة الواحدة + الصفحة والستايل والأيقونات والخطوط.
// قبل كده كانت القايمة فيها ~١٣٠ موديول، فالتركيب الأول كان بينزّل البرنامج مرتين
// (الحزمة + كل الموديولات) — على موبايل في مصر ده كان بيمنع البرنامج إنه يفتح أصلاً.
const ASSETS = [
  './', './index.html', './styles.css', './app.bundle.de1ba3a5.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './icon-192-maskable.png', './icon-512-maskable.png',
  './fonts/cairo-arabic.woff2', './fonts/cairo-latin.woff2',
  // خط طبقة النص في الـPDF: بيتضمّن في الملف عشان النص يتحدد ويتنسخ (مش للعرض)
  './fonts/DejaVuSans.ttf'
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

// الصفحة بتطلب من النسخة الجديدة تاخد المكان فورًا (بدل ما تفضل مستنية)
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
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
