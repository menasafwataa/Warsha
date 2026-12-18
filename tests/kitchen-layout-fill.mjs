// خلوص الحشو وزاوية الركنة داخلين في الحساب، مش في الشاشة بس.
import { fillRun, layoutKitchen, cornerInfo } from '../kitchenlayout.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

// ١) خلوص الحشو: الباقي الصغير بيتحوّل لحشو بالخلوص، وآخر وحدة بتتقصّر
const plain = fillRun(302);
ok(plain.remainderCm === 2 && plain.fillerCm === 2, 'من غير خلوص: الباقي ٢ سم وبيبقى حشو ٢ سم');
const withGap = fillRun(302, undefined, 4);
ok(withGap.fillerCm === 4, 'بخلوص ٤ سم: الحشو بيطلع ٤ سم');
ok(withGap.lastTrimCm === 2, 'آخر وحدة بتتقصّر ٢ سم عشان الحشو يبقى ٤');
ok(withGap.widths.reduce((a, w) => a + w, 0) + withGap.fillerCm === 302, 'مجموع الوحدات + الحشو = الطول بالظبط');
ok(withGap.remainderCm === 0, 'لما الحشو يغطي الباقي مفيش فراغ مفتوح');

// ٢) الباقي الكبير: حشو بعرضه من غير تقصير
const big = fillRun(307, undefined, 4);
ok(big.fillerCm === 7 && big.lastTrimCm === 0, 'باقي ٧ سم أكبر من الخلوص: حشو ٧ سم من غير تقصير');

// ٣) التخطيط بيستقبل الخلوص ويطلعه في الإجماليات
const lay = layoutKitchen({ shape: 'line', lengthCm: 302, fillerGapCm: 4 });
ok(lay.runs[0].fillerCm === 4, 'التخطيط بيمرّر خلوص الحشو');
ok(lay.totals.fillerCm === 4 && lay.totals.fillerCount === 1, 'الإجماليات فيها الحشو وعدده');

// ٤) الركنة: المساحة والتراكب بيتغيروا مع زاوية الحائط
const c90 = cornerInfo('l', [{}, {}], { lengthCm: 60, widthCm: 60, wallAngleDeg: 90 }, 60);
const c135 = cornerInfo('l', [{}, {}], { lengthCm: 60, widthCm: 60, wallAngleDeg: 135 }, 60);
const c45 = cornerInfo('l', [{}, {}], { lengthCm: 60, widthCm: 60, wallAngleDeg: 45 }, 60);
ok(c90.overlapCm === 60 && c90.areaCm2 === 3600, 'زاوية ٩٠°: تراكب ٦٠ سم ومساحة ٣٦٠٠ سم²');
ok(c135.overlapCm > c90.overlapCm, 'زاوية أوسع = تراكب أكبر');
ok(c45.overlapCm < c90.overlapCm, 'زاوية أضيق = تراكب أصغر');
ok(c90.marbleAdjustCm === -60, 'التراكب بيتشال من الرخامة (مايتحسبش مرتين)');

// ٥) خط واحد = مفيش ركنة
ok(layoutKitchen({ shape: 'line', lengthCm: 300 }).corner === null, 'خط واحد: مفيش ركنة');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
