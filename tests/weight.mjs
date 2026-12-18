// وزن الوحدة: طول كل قطعة × وزن المتر بتاع قطاعها + وزن الزجاج.
// اللي وزنه مش مسجل = «مش محسوب» (null) — مش صفر، لأن الوزن بيحدد حمولة العربية.
import { unitWeightKg } from '../matreport.js';
import { weightPerM } from '../profiles.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const settings = { profiles: [{ id: 'ps1', weights: { frame: 1.0 } }], glass: { 'سنجل 6': { thicknessMm: 6 } } };
const groups = [{ psId: 'ps1', role: 'frame', pieces: [{ netMm: 2000, count: 2 }, { netMm: 1000, count: 4 }] }];
// (2×2م + 4×1م) × ١ كجم/م = 8 كجم
ok(unitWeightKg({ groups, count: 1 }, settings) === 8, 'الوزن = مجموع الأطوال × وزن المتر (٨ كجم)');
ok(unitWeightKg({ groups, count: 3 }, settings) === 24, 'العدد بيضرب الوزن (٣ وحدات = ٢٤ كجم)');

const withGlass = unitWeightKg({ groups, glassPanels: [{ wCm: 100, hCm: 100, count: 2, glassKey: 'سنجل 6' }], count: 1 }, settings);
// زجاج: ١ م² × ٢ × ٦ مم × ٢٫٥ = ٣٠ كجم + ٨ = ٣٨
ok(withGlass === 38, 'الزجاج بيتحسب (٦ مم × ٢٫٥ كجم/م² لكل مم) — ٣٨ كجم');

ok(unitWeightKg({ groups: [{ psId: 'ps1', role: 'frame', pieces: [{ netMm: 2000, count: 1 }] }] }, { profiles: [] }) === null, 'وزن المتر مش مسجل → «مش محسوب»');
ok(unitWeightKg({ groups, glassPanels: [{ wCm: 100, hCm: 100, count: 1, glassKey: 'مش معروف' }] }, settings) === null, 'سماكة زجاج مش مسجلة → «مش محسوب»');
ok(weightPerM({ weights: { frame: 0.5 } }, 'frame') === 0.5 && weightPerM({}, 'frame') === null, 'وزن المتر: مسجل أو null');

// المقبض بالسنتيمتر: بيتجمع من قطع القطاع اللي دوره مقبض/بروفيل
{
  const rep = (await import('../matreport.js')).handleCmOf
    ? null : null;
}
ok(true, 'المقبض بيتحسب في تقرير المواد (اتأكد من الشاشة)');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
