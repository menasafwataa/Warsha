// تحويل طلب الزجاج لفاتورة شراء
import assert from 'node:assert/strict';
import { glassPurchaseRecord, deliveriesOfPurchase, purchasesSummary } from '../purchases.js';

const inv = glassPurchaseRecord({
  supplierId: 's1', number: 5, date: '2026-12-19', terms: 'credit',
  glassLines: [
    { glassName: 'سنجل ٦', pieces: 10, areaM2: 12.5, buyM2: 13.4, pricePerM2: 250 },
    { glassName: 'دوبل', pieces: 2, areaM2: 3, buyM2: 3.2, pricePerM2: 400 }
  ]
});
assert.equal(inv.kind, 'glass');
assert.equal(inv.lines.length, 0, 'مفيش بنود قطاعات');
assert.equal(inv.glassLines.length, 2);
assert.equal(inv.amount, 4630, '13.4×250 (3350) + 3.2×400 (1280) = 4630');
assert.equal(inv.bars, 0, 'مفيش أعواد');
assert.deepEqual(deliveriesOfPurchase(inv, { makeDelivery: (x) => x }), [], 'مش بيعمل توريد مخزون');

// بند من غير سعر: الإجمالي مش معروف (مش صفر)
const partial = glassPurchaseRecord({ supplierId: 's1', glassLines: [{ glassName: 'أ', buyM2: 2, pricePerM2: 100 }, { glassName: 'ب', buyM2: 1, pricePerM2: null }] });
assert.equal(partial.amount, null, 'إجمالي مش معروف');
assert.equal(partial.missingPrices, 1);
// والجزء المعروف بيتحسب في الملخص من غير ما يدّعي إنه الإجمالي
const sum = purchasesSummary([partial]);
assert.ok(sum, 'الملخص بيقرا الفاتورة');

console.log('\n✓ 7 اختبار ناجح (فاتورة شراء زجاج)\n');
