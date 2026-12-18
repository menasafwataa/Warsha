// ورقة عرض السعر: البنود بتقرا السعر المحفوظ، والإجمالي المطبوع = مجموع البنود بالظبط.
import { quoteSheet } from '../quote-sheet.js';
let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) أمر بأسعار محفوظة: المجموع = إجمالي الأمر
const priced = {
  units: [{ widthCm: 300, heightCm: 220, count: 1 }, { widthCm: 300, heightCm: 85, count: 1 }],
  lines: [
    { name: 'وحدة مطبخ', size: '300 × 220', count: 1, pricePerM2: 5500, total: 3630 },
    { name: 'وحدة مطبخ', size: '300 × 85', count: 1, pricePerM2: 5500, total: 1402.5 }
  ],
  total: 5032.5
};
const a = quoteSheet(priced);
ok(a.rows.length === 2, 'بندين في الورقة', String(a.rows.length));
ok(a.rows[0].total === 3630, 'سعر البند الأول مقروء', String(a.rows[0].total));
ok(a.total === 5032.5, 'الإجمالي المطبوع = مجموع البنود', String(a.total));
ok(a.total === a.sum, 'المطبوع = المجموع بالظبط');
ok(!a.unknown, 'مفيش بند مش متسجل');

// ٢) مجموع البنود مش مطابق لإجمالي الأمر → مفيش إجمالي مطبوع
const drift = { ...priced, total: 6000 };
const b2 = quoteSheet(drift);
ok(b2.total === null, 'إجمالي مختلف ما بيتطبعش', String(b2.total));
ok(b2.mismatch === true, 'الاختلاف بيبان كـmismatch');

// ٣) مفيش بنود محفوظة، بس سعر المتر على الوحدة → المساحة × سعر المتر
const unitPriced = { units: [{ widthCm: 300, heightCm: 220, count: 1, pricePerM2: 5500 }], total: 36300 };
const c = quoteSheet(unitPriced);
ok(c.rows[0].total === 36300, 'سعر البند = سعر المتر × المساحة (٦٫٦ م² × ٥٥٠٠)', String(c.rows[0].total));
ok(c.total === 36300, 'الإجمالي المطبوع من البند', String(c.total));

// ٤) أمر من غير أي سعر → مش متسجل ومفيش إجمالي
const bare = { units: [{ widthCm: 300, heightCm: 220, count: 1 }], total: 3630 };
const d = quoteSheet(bare);
ok(d.rows[0].total === null, 'بند من غير سعر = مش متسجل');
ok(d.unknown === true && d.total === null, 'مفيش إجمالي لما البند مش متسجل');

// ٥) بنود إضافية بتتطبع ومجموعها داخل الإجمالي
const withExtras = { units: [{ widthCm: 300, heightCm: 220, count: 1, pricePerM2: 5500 }], extraLines: [{ name: 'تركيب', qty: 1, amount: 500 }], total: 36800 };
const e = quoteSheet(withExtras);
ok(e.rows.length === 2, 'البند الإضافي في الورقة', String(e.rows.length));
ok(e.total === 36800, 'الإجمالي بيشمل الإضافي', String(e.total));

// ٦) مفيش إجمالي في الأمر خالص (مش متسعّر) → مفيش إجمالي مطبوع
const noTotal = { units: [{ widthCm: 300, heightCm: 220, count: 1, pricePerM2: 5500 }], total: null };
const f = quoteSheet(noTotal);
ok(f.total === null, 'أمر من غير إجمالي ما بيطبعش إجمالي');

// ٧) اسم البند لازم يظهر حتى لو الوحدة مفيهاش اسم — السعر هو اللي بيغيب
const noName = { units: [{ system: 'sliding', widthCm: 300, heightCm: 220, count: 1 }], total: null };
const g = quoteSheet(noName, { nameOf: (u) => u.name || (u.system === 'sliding' ? 'شباك سحّاب' : '') });
ok(g.rows[0].name === 'شباك سحّاب', 'اسم البند بيظهر لما الوحدة مفيهاش اسم', g.rows[0].name);
ok(g.rows[0].total === null, 'والسعر لسه مش متسجل');

// ٨) أمر عليه خصم: البنود − الخصم = الإجمالي المطبوع
const disc = { units: [{ widthCm: 300, heightCm: 220, count: 1, pricePerM2: 5500 }], discountAmount: 1000, total: 35300 };
const h = quoteSheet(disc);
ok(h.sum === 36300, 'مجموع البنود قبل الخصم', String(h.sum));
ok(h.total === 35300, 'الإجمالي المطبوع بعد الخصم', String(h.total));
ok(h.total === h.netSum, 'المطبوع = البنود − الخصم');
ok(quoteSheet({ ...disc, total: 36000 }).total === null, 'خصم مش مطابق ما بيطبعش إجمالي');

console.log(`\n${fails.length ? '✗' : '✓'} ${pass} اختبار ناجح${fails.length ? ` — ${fails.length} فشل` : ''} (ورقة السعر)`);
for (const x of fails) console.log('  - ' + x);
process.exit(fails.length ? 1 : 0);
