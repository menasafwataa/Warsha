// خريطة نصوص الواجهة: مطابقة كاملة، وممنوع تلمس بيانات أو جداول أو خانات إدخال.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../ui-map.js', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

// الموديول بيستخدم DOM — بنختبر القواعد من المصدر + منطق المطابقة
ok(/export const UI_MAP/.test(src), 'فيه خريطة UI_MAP مصدّرة');
ok(/lang !== 'en'\) return 0/.test(src), 'مابيترجمش غير في وضع الإنجليزي');
ok(/node\.nodeValue \|\| ''/.test(src) && /\.trim\(\)/.test(src), 'المطابقة على النص بعد trim');
ok(/UI_MAP\[key\]/.test(src), 'مطابقة النص الكامل (مش داخل النص)');
ok(/el\.children && el\.children\.length/.test(src), 'بيتخطى العناصر اللي فيها أطفال');
ok(/el\.closest\(SKIP\)/.test(src), 'بيتخطى الجداول والقوايم وخانات الإدخال');
ok(/data-nodict/.test(src), 'فيه علامة data-nodict للاستثناء اليدوي');
ok(/MutationObserver/.test(src), 'بيراقب إعادة الرسم (MutationObserver)');
ok(/translateUi\(host, getLang\(\)\)/.test(readFileSync(new URL('../app.js', import.meta.url), 'utf8')), 'النداء موجود بعد كل رسم في الراوتر');

// الخريطة نفسها: مفيش قيمة عربية (يعني كلها مترجمة)
const map = await import('../ui-map.js');
const ar = Object.entries(map.UI_MAP).filter(([, v]) => /[\u0600-\u06FF]/.test(v));
ok(ar.length === 0, `كل القيم مترجمة — فيه ${ar.length} قيمة عربية`);
ok(Object.keys(map.UI_MAP).length >= 40, `الخريطة فيها ${Object.keys(map.UI_MAP).length} نص`);

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
