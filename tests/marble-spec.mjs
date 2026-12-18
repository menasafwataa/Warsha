// الرخامة: السمك والحرف والظهر وفتحات الحوض والبوتاجاز بتتحسب في الحصر.
import { marbleSpec, marbleTakeoff, marbleCutouts, MARBLE_EDGES } from '../marble.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const units = [
  { system: 'kitchen', tier: 'base', widthCm: 60, count: 2, kind: 'door' },
  { system: 'kitchen', tier: 'base', widthCm: 80, count: 1, kind: 'sink' },
  { system: 'kitchen', tier: 'base', widthCm: 60, count: 1, kind: 'hob' },
  { system: 'kitchen', tier: 'wall_low', widthCm: 60, count: 3 }
];

ok(marbleSpec({}).thicknessCm === 4, 'السمك الافتراضي ٤ سم');
ok(marbleSpec({ marbleSpec: { edge: 'bevel' } }).edge === 'bevel', 'الحرف من الإعدادات');
ok(MARBLE_EDGES.length === 3, 'تلات حروف: مستقيم ومشطوف ومدوّر');

const noSplash = marbleTakeoff(units, {});
ok(noSplash.topM === 2.6, 'السطح = مجموع عرض الوحدات الأرضية (٢٫٦ م)');
ok(noSplash.splashM === 0, 'من غير ظهر = صفر');
ok(noSplash.cutoutCount === 2, 'فتحتين: حوض وبوتاجاز');
ok(noSplash.cutouts.some((c) => c.type === 'sink') && noSplash.cutouts.some((c) => c.type === 'hob'), 'نوع الفتحتين متسجل');

const withSplash = marbleTakeoff(units, { marbleSpec: { backsplashCm: 10 } });
// الظهر = طول الوحدات × عمق الظهر (٥ سم افتراضي)، مش نفس الطول تاني
ok(withSplash.splashM === 0.05, 'ظهر = طول ٢٫٦ م × عمق ٢ سم = ٠٫٠٥ م', String(withSplash.splashM));
ok(withSplash.totalM === 2.65, 'الإجمالي = سطح + ظهر (٢٫٦٥ م)', String(withSplash.totalM));
ok(withSplash.splashM2 === 0.26, 'مساحة الظهر ٢٫٦ × ٠٫١٠ = ٠٫٢٦ م²', String(withSplash.splashM2));
ok(withSplash.totalM < 2.6 + 2.6, 'الطول مش بيتعدّ مرتين', String(withSplash.totalM));

const noSink = marbleCutouts([{ system: 'kitchen', tier: 'base', widthCm: 60, kind: 'door' }]);
ok(noSink.length === 0, 'وحدة عادية مفيش فتحة');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
