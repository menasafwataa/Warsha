// حاسبات الزوايا: المعادلات الصح، والأرقام اللي الفني بيقص عليها.
import { arcFromChord, cutAnglesForArc } from '../arcs.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

// مثال: وتر ٦٠ سم (٦٠٠ مم) وارتفاع ٨ سم (٨٠ مم)
const r = arcFromChord(600, 80);
const R = (600 * 600 / 4 + 80 * 80) / (2 * 80);   // = (c²+4h²)/(8h) = 602.5 مم
ok(r.ok, 'القوس بيتحسب');
ok(Math.abs(r.radiusMm - R) < 0.01, `نصف القطر = (c²+4h²)/(8h) = ${R.toFixed(1)} مم`);
ok(Math.abs(r.angleDeg - (2 * Math.asin(600 / (2 * R)) * 180 / Math.PI)) < 0.05, 'زاوية القوس = 2·arcsin(c/2R)');
ok(Math.abs(r.arcLengthMm - R * (r.angleDeg * Math.PI / 180)) < 0.1, 'طول القوس = R × الزاوية بالراديان');

// الوتر = قطر الدايرة → نص دايرة: الزاوية ١٨٠
const half = arcFromChord(1000, 500);
ok(Math.abs(half.angleDeg - 180) < 0.5, 'وتر = قطر الدايرة → زاوية القوس ١٨٠°');

// ارتفاع أكبر من نص الوتر مش قوس صالح (نص دايرة أقصى)
const weird = arcFromChord(100, 90);
ok(weird.ok === false || weird.angleDeg <= 180.5, 'الارتفاع مش بيرجّع زاوية أكبر من ١٨٠°');

// زوايا القص: القوس على قطعتين → كل طرف نص نصيبه
const cut = cutAnglesForArc(180, 2);
ok(cut.anglePerPieceDeg === 90 && cut.cutEachEndDeg === 45, 'قوس ١٨٠ على قطعتين: ٩٠ لكل قطعة و٤٥ على كل طرف');
ok(cutAnglesForArc(90, 1).cutEachEndDeg === 45, 'قوس ٩٠ قطعة واحدة: قص ٤٥ على كل طرف');

ok(arcFromChord(0, 10).ok === false && arcFromChord(10, 0).ok === false, 'مدخل صفر = مفيش حساب');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
