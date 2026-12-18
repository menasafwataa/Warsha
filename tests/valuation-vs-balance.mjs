// التقييم والسجل وجدول الأرصدة لازم يقولوا نفس الرقم. كانوا بيختلفوا:
// توريد 100 @300 + جرد 95 + جرد 100 → الجدول 100 والتقييم 95 (قيمة أقل 1,500 ج).
import { stockBalances } from '../stock.js';
import { stockValuation } from '../costing.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const K = { profileSystem: 'ref', role: 'frame', color: 'أبيض' };
const docs = {
  deliveries: [{ id: 'd1', date: '2026-12-10', ...K, bars: 100, pricePerBar: 300 }],
  issues: [], offcuts: [], returns: [], stockTransfers: [],
  adjustments: [
    { id: 'a1', countId: 'c1', date: '2026-12-13', ...K, bars: -5 },
    { id: 'a2', countId: 'c2', date: '2026-12-14', ...K, bars: 5 }
  ]
};

const bal = stockBalances(docs).reduce((a, r) => a + r.barsLeft, 0);
const val = stockValuation(docs, 'fifo');
ok(bal === 100, 'جدول الأرصدة 100', String(bal));
ok(val.totals.barsLeft === 100, 'التقييم 100 عود', String(val.totals.barsLeft));
ok(val.totals.barsLeft === bal, 'التقييم = الجدول', `${val.totals.barsLeft} vs ${bal}`);
ok(val.totals.remainingValue === 30000, 'القيمة 30,000 ج (100 × 300)', String(val.totals.remainingValue));

// وصرف كمان: الاتنين ينزلوا بنفس المقدار
const withIssue = { ...docs, issues: [{ id: 'i1', date: '2026-12-14', lines: [{ ...K, bars: 30 }] }] };
const bal2 = stockBalances(withIssue).reduce((a, r) => a + r.barsLeft, 0);
const val2 = stockValuation(withIssue, 'fifo');
ok(bal2 === 70 && val2.totals.barsLeft === 70, 'بعد صرف 30: الاتنين 70', `${bal2} / ${val2.totals.barsLeft}`);
ok(val2.totals.remainingValue === 21000, 'القيمة 21,000 ج', String(val2.totals.remainingValue));

// زيادة جرد من غير أي توريد: بتظهر في الاتنين، والتقييم بيقول سعرها مش متسجل مش صفر
const onlyAdj = { deliveries: [], issues: [], offcuts: [], returns: [], stockTransfers: [], adjustments: [{ id: 'a3', date: '2026-12-14', ...K, bars: 5 }] };
const bal3 = stockBalances(onlyAdj).reduce((a, r) => a + r.barsLeft, 0);
ok(bal3 === 5, 'زيادة بدون توريد: الجدول 5', String(bal3));
const val3 = stockValuation(onlyAdj, 'fifo');
ok(val3.totals.remainingValue === 0 && val3.totals.unknownRemaining === 5, 'بدون سعر: القيمة 0 والسعر مش متسجل لـ5', `${val3.totals.remainingValue} / ${val3.totals.unknownRemaining}`);

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (التقييم = رصيد المخزون)`);

// مرتجع بيع رجّع أعواد: كان الجدول بيزوّده والتقييم لأ (٦٠٠ ج مختفية)
const withSaleReturn = {
  ...withIssue,
  returns: [{ id: 'r1', kind: 'sale', date: '2026-12-15', restock: [{ ...K, bars: 2 }] }]
};
const bal4 = stockBalances(withSaleReturn).reduce((a, r) => a + r.barsLeft, 0);
const val4 = stockValuation(withSaleReturn, 'fifo');
ok(bal4 === 72, 'مرتجع بيع: الجدول 72', String(bal4));
ok(val4.totals.barsLeft === bal4, 'مرتجع بيع: التقييم = الجدول', `${val4.totals.barsLeft} vs ${bal4}`);
ok(val4.totals.remainingValue === 21600, 'مرتجع بيع: القيمة 21,600 ج (72 × 300)', String(val4.totals.remainingValue));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (التقييم = رصيد المخزون)`);
