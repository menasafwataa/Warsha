// اختبارات تجميع طلب الزجاج
import assert from 'node:assert/strict';
import { glassOfOrder, aggregateGlass, glassPurchaseList, glassOrderFor } from '../glassorders.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const settings = { glass: { double: { name: 'دوبل ٦مم', pricePerM2: 450 } }, glassWastePct: 10 };

const report1 = { glass: [
  { key: 'double', name: 'دوبل ٦مم', wCm: 100, hCm: 150, qty: 2, areaM2: 3 },
  { key: 'double', name: 'دوبل ٦مم', wCm: 60, hCm: 120, qty: 1, areaM2: 0.72 }
] };
const report2 = { glass: [
  { key: 'double', name: 'دوبل ٦مم', wCm: 100, hCm: 150, qty: 3, areaM2: 4.5 }
] };

t('بنود الزجاج من تقرير الأمر', () => {
  const rows = glassOfOrder({ id: 'o1' }, report1, settings);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].glassName, 'دوبل ٦مم');
  assert.equal(rows[0].qty, 2);
  assert.equal(rows[0].areaM2, 3); // ١ × ١٫٥ × ٢
});

t('المساحة بتحسب بالمتر المربع', () => {
  const rows = glassOfOrder({ id: 'o1' }, report1, settings);
  assert.equal(rows[1].areaM2, 0.72); // ٠٫٦ × ١٫٢
});

t('التجميع بيلف نفس المقاس في سطر واحد', () => {
  const rows = [...glassOfOrder({ id: 'o1' }, report1, settings), ...glassOfOrder({ id: 'o2' }, report2, settings)];
  const agg = aggregateGlass(rows);
  const line = agg.lines.find((l) => l.wCm === 100 && l.hCm === 150);
  assert.equal(line.qty, 5); // ٢ + ٣
  assert.equal(line.areaM2, 7.5);
  assert.equal(line.orderCount, 2);
});

t('الإجماليات', () => {
  const rows = [...glassOfOrder({ id: 'o1' }, report1, settings), ...glassOfOrder({ id: 'o2' }, report2, settings)];
  const agg = aggregateGlass(rows);
  assert.equal(agg.totals.pieces, 6);
  assert.equal(agg.totals.areaM2, 8.22);
  assert.equal(agg.totals.byType.length, 1);
  assert.equal(agg.totals.byType[0].areaM2, 8.22);
});

t('قايمة الشراء بتزود الهالك', () => {
  const rows = glassOfOrder({ id: 'o1' }, report1, settings);
  const agg = aggregateGlass(rows);
  const buy = glassPurchaseList(agg, settings);
  assert.equal(buy.wastePct, 10);
  assert.equal(buy.totalArea, 3.72);
  assert.equal(buy.totalBuy, 4.09);
});

t('المبلغ بالمساحة + الهالك × سعر المتر', () => {
  const rows = glassOfOrder({ id: 'o1' }, report1, settings);
  const buy = glassPurchaseList(aggregateGlass(rows), settings);
  // ٤.٠٩ م² (المساحة اللي بتتشرى، مقرّبة مرة واحدة) × ٤٥٠ — نفس الرقم اللي الفاتورة بتتسجل بيه.
  // قبل كده كان ٤.٠٩٢ × ٤٥٠ = ١٨٤١.٤ والشاشة والفاتورة يختلفوا.
  assert.equal(buy.totalAmount, 1840.5);
});

t('سعر مش متسجل بيتقال مش بيتخترع', () => {
  const rows = glassOfOrder({ id: 'o1' }, report1, { glass: {} });
  const buy = glassPurchaseList(aggregateGlass(rows), {});
  assert.equal(buy.totalAmount, null);
  assert.equal(buy.missingPrice, 1);
});

t('تجميع كل الأوامر المفتوحة', () => {
  const orders = [{ id: 'o1' }, { id: 'o2' }, { id: 'o3' }];
  const repOf = (o) => (o.id === 'o3' ? null : o.id === 'o1' ? report1 : report2);
  const g = glassOrderFor(orders, repOf, settings);
  assert.equal(g.orders, 3);
  assert.equal(g.purchase.totalArea, 8.22);
  assert.equal(g.lines.length, 2);
});

t('أمر من غير زجاج مايزودش سطور', () => {
  const rows = glassOfOrder({ id: 'o9' }, { glass: [] }, settings);
  assert.equal(rows.length, 0);
});

t('مفيش زجاج = أصفار', () => {
  const agg = aggregateGlass([]);
  assert.equal(agg.lines.length, 0);
  assert.equal(agg.totals.areaM2, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (تجميع الزجاج)`);
