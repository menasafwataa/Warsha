// تكلفة الأمر بالاستهلاك الفعلي: الفلوس اللي اتدفعت في البضاعة اللي خرجت،
// مش سعر الكيلو التقديري. واللي مالهوش فاتورة شراء بيتحسب تقديري — مش صفر.
import assert from 'node:assert/strict';
import { orderConsumptionCost } from '../costing.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const del = (id, date, bars, pricePerBar, extra = {}) => ({
  id, kind: 'delivery', date, bars, pricePerBar, profileSystem: 'mac70', role: 'frame', color: 'أبيض', ...extra
});
const issue = (id, orderId, lines) => ({ id, orderId, lines });

ok('استهلاك فعلي FIFO من فاتورتين بسعرين مختلفين', () => {
  const deliveries = [del('d1', '2026-11-01', 10, 100), del('d2', '2026-11-10', 10, 150)];
  const issues = [issue('i1', 'o1', [{ profileSystem: 'mac70', role: 'frame', color: 'أبيض', bars: 12 }])];
  const r = orderConsumptionCost({ orderId: 'o1', issues, deliveries, returns: [], method: 'fifo' });
  // ١٠ × ١٠٠ + ٢ × ١٥٠ = ١٣٠٠
  assert.equal(r.actualCost, 1300);
  assert.equal(r.bars, 12);
  assert.equal(r.unknownBars, 0);
  assert.equal(r.complete, true);
});

ok('نفس الصرف بطريقة LIFO بيدي رقم مختلف (الأحدث الأول)', () => {
  const deliveries = [del('d1', '2026-11-01', 10, 100), del('d2', '2026-11-10', 10, 150)];
  const issues = [issue('i1', 'o1', [{ profileSystem: 'mac70', role: 'frame', color: 'أبيض', bars: 12 }])];
  const r = orderConsumptionCost({ orderId: 'o1', issues, deliveries, returns: [], method: 'lifo' });
  // ١٠ × ١٥٠ + ٢ × ١٠٠ = ١٧٠٠
  assert.equal(r.actualCost, 1700);
});

ok('صنف اتحرك من غير فاتورة شراء = تقديري، مش صفر ومش مشال', () => {
  const issues = [issue('i1', 'o1', [{ profileSystem: 'glass70', role: 'glass', color: '', bars: 4 }])];
  const r = orderConsumptionCost({ orderId: 'o1', issues, deliveries: [], returns: [], estimatePerBar: 50 });
  assert.equal(r.actualCost, 0);
  assert.equal(r.unknownBars, 4);
  assert.equal(r.estimatedCost, 200);
  assert.equal(r.complete, false);
  assert.equal(r.groups[0].reason, 'no-purchase');
});

ok('صرف أكتر من المتورّد: الفرق تقديري (مش صفر)', () => {
  const deliveries = [del('d1', '2026-11-01', 5, 100)];
  const issues = [issue('i1', 'o1', [{ profileSystem: 'mac70', role: 'frame', color: 'أبيض', bars: 8 }])];
  const r = orderConsumptionCost({ orderId: 'o1', issues, deliveries, returns: [], estimatePerBar: 80 });
  assert.equal(r.actualCost, 500);
  assert.equal(r.unknownBars, 3);
  assert.equal(r.estimatedCost, 240);
});

ok('امر مالوش صرف مسجل = مفيش استهلاك (الشاشة بتستخدم تكلفة الأمر التقديرية)', () => {
  const r = orderConsumptionCost({ orderId: 'o1', issues: [], deliveries: [del('d1', '2026-11-01', 5, 100)], returns: [] });
  assert.equal(r.hasIssues, false);
  assert.equal(r.bars, 0);
});

ok('الصرف لأمر تاني مش بيتحسب على الأمر ده', () => {
  const deliveries = [del('d1', '2026-11-01', 10, 100)];
  const issues = [
    issue('i1', 'o1', [{ profileSystem: 'mac70', role: 'frame', color: 'أبيض', bars: 2 }]),
    issue('i2', 'o2', [{ profileSystem: 'mac70', role: 'frame', color: 'أبيض', bars: 7 }])
  ];
  const r = orderConsumptionCost({ orderId: 'o1', issues, deliveries, returns: [] });
  assert.equal(r.bars, 2);
  assert.equal(r.actualCost, 200);
});

console.log(`\n✓ ${pass} اختبار ناجح (تكلفة الاستهلاك الفعلي)`);
