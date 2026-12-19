// «اعمل الفواتير» في التصفير كان بيضاعف المشتريات: ١٢ فاتورة ١٠٨٫٨٠٠ ج بقت ٢٣ فاتورة
// ٢١٩٫٦٠٠ ج، والزر مكتوب عليه إنه بيصلّح. السبب: الفواتير القديمة مصدرها التوريد
// ومربوطة بـ deliveryId مش moveId، فالمطابقة كانت بتفشل والترحيل بيعمل نسخة تانية.
import assert from 'node:assert/strict';
import { planSupplierMoveMigration, applySupplierMoveMigration, moveCoveredByPurchase } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const move = (id, extra = {}) => ({ id, kind: 'purchase', supplierId: 's1', date: '2026-12-10', amount: 9000, currency: 'EGP', ...extra });
const deliveryInv = (id, extra = {}) => ({ id, supplierId: 's1', date: '2026-12-10', amount: 9000, currency: 'EGP', source: 'delivery', deliveryId: 'd1', ...extra });

ok('فاتورة التوريد بتغطي حركتها حتى من غير moveId', () => {
  assert.equal(moveCoveredByPurchase(move('m1'), [deliveryInv('p1')]), true);
});

ok('الخطة بعد فواتير التوريد = صفر', () => {
  const plan = planSupplierMoveMigration({ supplierMoves: [move('m1')], purchases: [deliveryInv('p1')] });
  assert.equal(plan.count, 0, 'لسه بيخطط يعمل فاتورة مكررة');
  assert.equal(plan.covered, 1);
  assert.equal(plan.totalMoves, 1);
});

ok('التشغيل التاني صفر فواتير والإجمالي ما بيتغيّرش', () => {
  const first = applySupplierMoveMigration({ supplierMoves: [move('m1'), move('m2', { amount: 1200, date: '2026-12-11' })], purchases: [] }, { workshopId: 'ws', currency: 'EGP' });
  assert.equal(first.created.length, 2);
  const purchases = [...first.created];
  const second = applySupplierMoveMigration({ supplierMoves: [move('m1'), move('m2', { amount: 1200, date: '2026-12-11' })], purchases }, { workshopId: 'ws', currency: 'EGP' });
  assert.equal(second.created.length, 0, 'الترحيل عمل فواتير تاني');
});

ok('مورد مختلف أو مبلغ مختلف أو تاريخ مختلف = حركة تانية فعلًا', () => {
  assert.equal(moveCoveredByPurchase(move('m1', { supplierId: 's2' }), [deliveryInv('p1')]), false);
  assert.equal(moveCoveredByPurchase(move('m1', { amount: 9100 }), [deliveryInv('p1')]), false);
  assert.equal(moveCoveredByPurchase(move('m1', { date: '2026-12-09' }), [deliveryInv('p1')]), false);
});

ok('الرسالة بتعدّ الحركات اللي عندها فاتورة أصلًا', () => {
  const plan = planSupplierMoveMigration({
    supplierMoves: [move('m1'), move('m2'), move('m3', { amount: 500 })],
    purchases: [deliveryInv('p1'), deliveryInv('p2')]
  });
  assert.equal(plan.totalMoves, 3);
  assert.equal(plan.covered, 2);
  assert.equal(plan.count, 1);
});

console.log(`\n✓ ${pass} اختبار ناجح (تكرار فواتير الشراء)`);
