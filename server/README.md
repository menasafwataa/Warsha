# الباك-إند (Cloudflare Workers + D1 + R2)

التطبيق نفسه بيفضل ملفات ثابتة على GitHub Pages وشغال **أوف لاين بالكامل**. الفولدر ده
هو الـAPI اللي بيشتغل لما النت موجود بس: حسابات، صلاحيات، مزامنة، ونسخ سحابية مشفّرة.

## الملفات
- `schema.sql` — جداول D1 (ورش، مستخدمين، عضويات، مستندات، سجل تغييرات، تعارضات، نسخ، تدقيق).
- `core.js` — المنطق النقي: قرار العملية، التوكن، تشفير النسخة، الصلاحيات. **متختبر محليًا** في `tests/servercore.mjs`.
- `worker.js` — المسارات: `/api/auth/request-code`, `/api/auth/verify`, `/api/workshops`, `/api/sync/push`, `/api/sync/pull`, `/api/snapshots`, `/api/conflicts`.
- `wrangler.toml` — إعداد النشر.

## اللي محتاج حساب مينا (مش بعمله أنا)
1. حساب Cloudflare (الخطة المجانية، مش محتاجة كارت).
2. `wrangler d1 create sanaie` → يحط `database_id` في `wrangler.toml`.
3. `wrangler r2 bucket create sanaie-backups`.
4. `wrangler d1 execute sanaie --file=server/schema.sql`.
5. `wrangler secret put SESSION_SECRET` (نص طويل عشوائي).
6. `wrangler deploy`.
7. مزوّد بريد لإرسال كود الدخول (أي خدمة SMTP/API) — لحد ما يتحدد، الكود بيرجع في الرد
   للتجربة المحلية بس، ومش بيتستخدم في التشغيل الحقيقي.

## الحدود المجانية (من صفحات الأسعار الرسمية)
- Workers: 100,000 طلب/يوم.
- D1: 5 جيجا، 5 مليون صف مقروء/يوم، 100,000 صف مكتوب/يوم.
- R2: 10 جيجا/شهر، مليون كتابة، 10 مليون قراءة، تحميل مجاني.
