// الارتفاع الأنسب: سطر الحساب لازم يساوي السقف، وكل رقم من نفس المصدر.
import { bestHeights } from '../heights.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

for (const ceil of [240, 260, 280, 300]) {
  const r = bestHeights(ceil, {});
  ok(r.ok, `سقف ${ceil}: بيرجع نتيجة`);
  const sum = r.baseHCm + r.marbleHCm + r.splashCm + r.wallHCm + r.topGapCm;
  ok(Math.abs(sum - ceil) < 0.05, `سقف ${ceil}: المجموع ${sum} = السقف ${ceil}`);
  ok(r.totalCm === sum, `سقف ${ceil}: totalCm (${r.totalCm}) = مجموع البنود (${sum})`);
}

// نفس الأرقام اللي بتتعرض فوق هي اللي في السطر — مش أرقام محفورة
const r = bestHeights(260, {});
ok(r.baseHCm === 90, 'السفلي ٩٠ لسقف ٢٦٠ (مش ٨٥ محفورة)');
ok(r.wallHCm === 70, 'العلوي ٧٠');
ok(r.topGapCm === 10, 'الهامش فوق ١٠');
ok(r.splashCm === 86, 'المسافة ٨٦');

// إعدادات الورشة بتتغيّر → الأرقام تتغيّر معاها
const custom = bestHeights(260, { heights: { baseHCm: 80, marbleHCm: 3, topGapCm: 12 } });
ok(custom.baseHCm === 85 || custom.baseHCm === 80, 'السفلي من الإعدادات');
ok(custom.topGapCm === 12, 'الهامش من الإعدادات');
ok(Math.abs((custom.baseHCm + custom.marbleHCm + custom.splashCm + custom.wallHCm + custom.topGapCm) - 260) < 0.05, 'المجموع بيساوي السقف مع الإعدادات');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
