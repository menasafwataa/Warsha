// طلب الزجاج: الرقم اللي الشاشة بتقوله لازم يكون نفس الرقم اللي الفاتورة بتتسجل بيه.
// العيب: 3.17 م² + ١٠٪ هالك → الشاشة ٣.٤٨٧×٣٧٥ = 1,307.63 والفاتورة ٣.٤٩×٣٧٥ = 1,308.75.
import assert from 'node:assert/strict';
import { glassPurchaseList } from '../glassorders.js';
import { glassPurchaseRecord } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const settings = { glassWastePct: 10 };
const agg = (areaM2, price) => ({ totals: { byType: [{ glassKey: 'g1', glassName: 'سيكوريت ٦', pieces: 3, areaM2, pricePerM2: price }] } });

ok('كسر تالت (3.17 م²) — الشاشة والفاتورة نفس الرقم', () => {
  const buy = glassPurchaseList(agg(3.17, 375), settings);
  const inv = glassPurchaseRecord({ glassLines: buy.rows.map((r) => ({ ...r, pricePerM2: r.pricePerM2 })) });
  assert.equal(buy.rows[0].buyM2, 3.49, 'المساحة اللي بتتشرى');
  assert.equal(buy.totalAmount, 1308.75, 'إجمالي الشاشة');
  assert.equal(inv.amount, 1308.75, 'إجمالي الفاتورة');
  assert.equal(buy.totalAmount, inv.amount, 'الرقمين مختلفين');
});

ok('مساحة عشرية نظيفة (4.4 م²) — نفس الرقم', () => {
  const buy = glassPurchaseList(agg(4.4, 300), settings);
  const inv = glassPurchaseRecord({ glassLines: buy.rows.map((r) => ({ ...r })) });
  assert.equal(buy.rows[0].buyM2, 4.84);
  assert.equal(buy.totalAmount, 1452);
  assert.equal(buy.totalAmount, inv.amount);
});

ok('بدون سعر — مفيش رقم مخترع', () => {
  const buy = glassPurchaseList(agg(3.17, null), settings);
  assert.equal(buy.totalAmount, null);
  assert.equal(buy.rows[0].amount, null);
});

console.log(`\n✓ ${pass} اختبار ناجح (تقريب الزجاج)`);
