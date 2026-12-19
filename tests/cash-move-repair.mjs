// المستندات القديمة: فاتورة شراء نقدية اتعملت قبل إصلاح v593 مالهاش حركة دفع،
// فالخزنة ناقصة. التصحيح لازم يكون بزر بأرقامه قبل/بعد، والتشغيل التاني صفر.
import assert from 'node:assert/strict';
import { planCashMoveRepair, applyCashMoveRepair } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const cashInv = (id, extra = {}) => ({ id, number: 7, terms: 'cash', supplierId: '', date: '2026-12-10', amount: 6000, currency: 'USD', ...extra });
const pay = (extra = {}) => ({ id: 'mv1', kind: 'payment', supplierId: '', date: '2026-12-10', amount: 6000, currency: 'USD', ...extra });

ok('فاتورة نقدية من غير حركة دفع = ناقصة', () => {
  const plan = planCashMoveRepair({ purchases: [cashInv('p1')], supplierMoves: [] });
  assert.equal(plan.count, 1);
  assert.equal(plan.total, 6000);
});

ok('فاتورة ليها حركة دفع = مش ناقصة', () => {
  assert.equal(planCashMoveRepair({ purchases: [cashInv('p1')], supplierMoves: [pay({ sourcePurchaseId: 'p1' })] }).count, 0);
  assert.equal(planCashMoveRepair({ purchases: [cashInv('p1')], supplierMoves: [pay()] }).count, 0);
});

ok('الفاتورة الآجلة مش محتاجة خروج', () => {
  assert.equal(planCashMoveRepair({ purchases: [cashInv('p1', { terms: 'credit' })], supplierMoves: [] }).count, 0);
});

ok('التصحيح بيسجل حركة دفع مربوطة بالفاتورة، والتشغيل التاني صفر', () => {
  const docs = { purchases: [cashInv('p1')], supplierMoves: [] };
  const res = applyCashMoveRepair(docs, { workshopId: 'ws' });
  assert.equal(res.created.length, 1);
  const m = res.created[0];
  assert.equal(m.kind, 'payment');
  assert.equal(m.amount, 6000);
  assert.equal(m.currency, 'USD');
  assert.equal(m.sourcePurchaseId, 'p1');
  const again = applyCashMoveRepair({ purchases: docs.purchases, supplierMoves: [m] }, { workshopId: 'ws' });
  assert.equal(again.created.length, 0, 'التصحيح بيكرر نفسه');
});

ok('المبلغ بيفضل بعملة المستند', () => {
  const res = applyCashMoveRepair({ purchases: [cashInv('p1', { amount: 6000, amountIn: 295000 })], supplierMoves: [] }, { workshopId: 'ws' });
  assert.equal(res.created[0].amount, 295000, 'الخزنة لازم تاخد المعادل بالعملة الأساسية');
});

console.log(`\n✓ ${pass} اختبار ناجح (تصحيح خروج الخزنة الناقص)`);
