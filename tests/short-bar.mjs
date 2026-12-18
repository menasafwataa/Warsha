// عود ٣ متر كخيار: المحرك بيجرّب الطولين وياخد أقل خامة مشتراة.
import { nest, nestMixed } from '../nesting.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const bar = { kerfMm: 3, endTrimMm: 10, minOffcutMm: 300 };
// الحالة اللي الهالك فيها عالي: قطع بين ٤٦٠ و١١٦٠
const pieces = [{ lengthMm: 1160, count: 4 }, { lengthMm: 960, count: 4 }, { lengthMm: 560, count: 4 }, { lengthMm: 460, count: 4 }];

const six = nest(pieces, { ...bar, lengthMm: 6000 }, { defaultAngle: 90 });
ok(six.barCount === 3, 'عود ٦ متر: ٣ أعواد');
ok(Math.round(six.wastePct) === 30, `هالك ٦ متر ${six.wastePct}٪`);

const mixed = nestMixed(pieces, bar, [6000, 3000], { defaultAngle: 90 });
ok(mixed.chosenBarMm === 3000, 'المحرك اختار ٣ متر (خامة أقل)');
ok(mixed.barCount * mixed.chosenBarMm < six.barCount * 6000, 'خامة أقل من ٦ متر (١٥ م بدل ١٨ م)');
ok(mixed.wastePct < six.wastePct, `الهالك نزل من ${six.wastePct}٪ لـ ${mixed.wastePct}٪`);

// قطعة أطول من ٣ متر: لازم يختار ٦ متر
const longPieces = [{ lengthMm: 4200, count: 2 }];
const longMix = nestMixed(longPieces, bar, [6000, 3000], { defaultAngle: 90 });
ok(longMix.chosenBarMm === 6000, 'قطعة ٤٢٠٠ مم مش بتدخل في عود ٣ متر — بيختار ٦');

// من غير طول إضافي: نفس نتيجة nest
const plain = nestMixed(pieces, { ...bar, lengthMm: 6000 }, [], { defaultAngle: 90 });
ok(plain.barCount === six.barCount && plain.mixed === false, 'من غير أطوال إضافية = نفس التوزيع العادي');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
