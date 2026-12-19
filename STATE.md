# حالة بناء الورشة — ملاحظة للجلسة الجاية

آخر تحديث: 2026-12-19 ~20:23 (Africa/Cairo)

## الوضع الحالي (منشور)
- الحي: **v573** · `main` = آخر كوميت "v573: adding a unit to a legacy order…" · gh-pages = `v573` · الكاش `sanaie-v573` · `version.json 573` · `APP_VERSION 'v573 · 2026-12-19'`.
- الموقع: https://menasafwataa.github.io/Warsha/
- الاختبارات: **376، صفر فشل** (`for f in tests/*.mjs; do node "$f"; done`).

## طريقة النشر (متأكدة)
```
cd /workspace/Warsha && node tools/build-bundle.mjs   # محتاج esbuild: npm install --no-save esbuild مرة واحدة
git add -A && git commit -m "..." && git -c credential.helper='!/tmp/gitcred.sh' push -q origin main
rsync -a --exclude .git --exclude node_modules --exclude tests --exclude '*.md' --exclude tools --exclude apk ./ /workspace/ghw/
cd /workspace/ghw && cp /workspace/Warsha/sw.js /workspace/Warsha/index.html /workspace/Warsha/version.json /workspace/Warsha/app.bundle.js .
git add -A -- . ':(exclude)apk' && git commit -m "vNNN" && git -c credential.helper='!/tmp/gitcred.sh' push -q origin gh-pages
```
- `apk/` في gh-pages: ١٠٩ ملف (~937 ميجا) **متلمسش** ومستثنى من `git add`.
- التوكن: `tools vault write-file --key password --name "GitHub token - invoice-paper-plane" --return-channel app_chat` → `/home/sandbox/.vault/github-token-invoice-paper-plane-912d16/password`؛ واعمل `/tmp/gitcred.sh` من جديد كل جلسة.
- رفع النسخة: `sw.js` (CACHE) · `index.html` (`?v=` و`const V`) · `version.json` · `APP_VERSION` في `app.js`، وبعدين rebuild.
- Pages: ~٤–٥ دقايق لحد ما `version.json` يتغيّر.

## اللي خلص (v566 → v573)
- v566: لقطة العرض (مدة/ضريبة) · حارس الحقول اللي بتحفظ نفسها · لقطة طريقة القياس · رقم الأمر على الحرارة · «مفيش وحدة» · الطابعة مع مخارج المستند · mm/م² · رسالة العملة · حدود ٧ خانات.
- v567–v568: إنجليزي — الملغاة/الحالات/تسجيل دفعة/رجوع/ورقة التعليمات/الورشة الهَب (٢٩→٠)/الإعدادات/أنواع الشغل، والخريطة بقت تترجم `option` و`label` اللي بيلف `input`.
- v569: **P0** — السجلات القديمة بتفتح (normalize + ترحيل + كل `.map` متحقق + رسالة مفهومة) · تحذير اختلاف مدة العرض المعتمد عن الأمر · شاشة الخطأ ما بقتش تقفل التنقل.
- v570: تاريخ واحد (arDate) في سجل المراحل، المخزن، سجل الترحيل، الدفعات، المتابعات.
- v571: أمر عليه فاتورة سارية ما يتحفظش برقم مختلف + كارت اختلاف على الشاشة · إنجليزي للتوستات والتلميحات.
- v572: **تاريخ الفاتورة من تاريخ الأمر + خانة تعديل** · **تاريخ الدفعة** · منع المستقبل · **قفل العملة بالسبب** لما فيه سجلات مالية · سماحية القص بترفض فوق ٥ مم · شارة «ملغاة» واحدة · «No estimate yet» بدل «Unknown:» + أسماء البنود المترجمة.
- v573: «+ إضافة وحدة» على أمر قديم بيشتغل (وكان بيفشل في السكوت) · الفاتورة الملغاة بقت من غير «عليها باقي» في القايمة.

## اللي جاي بالترتيب
1. **تحقق لايف لتاريخ الفاتورة**: أمر بتاريخ 2026-11-05 ← «تحويل لفاتورة» ← تاريخ الفاتورة لازم 2026-11-05، وخانة التاريخ على الفاتورة بتعدّله، والتقارير بتجمّع بالتاريخ.
2. **أداء شاشة الإعدادات (~٤٠ ثانية على الموبايل)** — قِسه الأول (`performance.now` حول route إلى `#/settings`، وشوف أي جزء: `marketEstimates`؟ `brandingCard`؟ `currenciesCard`؟)، بعدين قلّل.
3. **باقي الإنجليزي**: شاشات أمر الشغل («مفيش أدراج مسجلة على الوحدات (بتتسجل من إكسسوارات الوحدة).» و«مفيش وحدات مطبخ أرضية — الرخامة صفر.») + ~٦٠ نص قصير (شوف `python3 tools/missing-ar.py 200` وقايمة `/tmp/missing-ar.json`).
4. **مصفوفة الشاشات/الأزرار/الحفظ/الأوفلاين** — أكبر بند فاضل.
5. **جولة الأسعار البصرية.**

## حقائق متأكدة من اللايف
- الإلغاء: فاتورة نضيفة بتتلغى وتخرج من الحساب والأمر بيتفتح؛ اللي عليها دفعات بتتمنع برسالة بتفصل الدفعة والشيك.
- المرتجع الكاش: ٧٠٠ − ٢٠٠ = ٥٠٠ على الشاشة وفي صفحة العميل. مش عيب.
- السجلات القديمة: `#/order/o-egp` · `#/order/o-egp/edit` · `#/invoice/inv-egp` · `o-usd` · `o1` · `o2` · `o3` — كلها بتفتح على v569 بدون شاشة خطأ.
- بيانات تجربة في المتصفح السحابي: فواتير ١، ٢، ١١، ١٢، ٢١، ٢٢، 9001، 9002، 9003 وعميل «عميل مرتجع كاش». اللغة مضبوطة على إنجليزي في إعدادات الورشة.

## أدوات مساعدة كتبتها
- `tools/missing-ar.py` — بيسرد النصوص العربية في `app.js` اللي مش في أي خريطة/قاموس.
- `tools/en-pass-*.py` · `tools/p0-legacy.py` · `tools/doc-dates.py` · `tools/currency-lock.py` — سكربتات التعديلات (مرجع للطريقة).
