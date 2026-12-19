// حركات الموردين القديمة (مشتريات) من غير فاتورة شراء: كشف الحساب بيوري ٢٦٩٠٠ مشتريات
// وشاشة فواتير الشراء فاضية. الترحيل بيعمل فاتورة لكل حركة، والتشغيل التاني مايكرر.
import assert from 'node:assert/strict';
import { planSupplierMoveMigration, applySupplierMoveMigration, orphanSupplierPurchases } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const mv = (id, amount, extra = {}) => ({ id, kind: 'purchase', supplierId: 's1', date: '2026-12-10', amount, note: 'توريد', ...extra });

ok('حركة مشتريات من غير purchaseId = محتاجة فاتورة', () => {
  const plan = planSupplierMoveMigration({ supplierMoves: [mv('m1', 6000)], purchases: [] });
  assert.equal(plan.count, 1);
  assert.equal(plan.total, 6000);
});

ok('الحركة المربوطة بفاتورة موجودة بتتشال من الخطة', () => {
  const plan = planSupplierMoveMigration({ supplierMoves: [mv('m1', 6000, { purchaseId: 'p1' })], purchases: [{ id: 'p1', amount: 6000 }] });
  assert.equal(plan.count, 0);
});

ok('حركة بتشاور على فاتورة مش موجودة = محتاجة فاتورة', () => {
  const rows = orphanSupplierPurchases({ supplierMoves: [mv('m1', 6000, { purchaseId: 'p-gone' })], purchases: [] });
  assert.equal(rows.length, 1);
});

ok('حركات الدفع والحركات بلا مبلغ مش فواتير شراء', () => {
  const plan = planSupplierMoveMigration({
    supplierMoves: [mv('pay', 500, { kind: 'payment' }), mv('zero', 0), mv('m1', 900)],
    purchases: []
  });
  assert.equal(plan.count, 1);
  assert.equal(plan.total, 900);
});

ok('الترحيل بيعمل فاتورة مربوطة بالحركة بأرقام متسلسلة ومن غير سطور مخزون', () => {
  const res = applySupplierMoveMigration(
    { supplierMoves: [mv('m1', 6000), mv('m2', 1200, { terms: 'cash' })], purchases: [{ id: 'p0', number: 4 }] },
    { workshopId: 'ws', currency: 'EGP' }
  );
  assert.equal(res.count, 2);
  assert.equal(res.created[0].number, 5);
  assert.equal(res.created[1].number, 6);
  // المبلغ هو المستند: ما نستوردش أعواد ما حدش سجّلها
  assert.equal(res.created[0].amount, 6000);
  assert.deepEqual(res.created[0].lines, []);
  assert.equal(res.created[0].bars, 0);
  assert.equal(res.created[0].moveId, 'm1');
  assert.equal(res.created[0].source, 'supplier-move');
  assert.equal(res.created[0].workshopId, 'ws');
  assert.equal(res.created[1].terms, 'cash');
  assert.equal(res.updated[0].purchaseId, res.created[0].id);
  // التشغيل التاني مايكرر
  const again = planSupplierMoveMigration({ supplierMoves: res.updated, purchases: res.created });
  assert.equal(again.count, 0);
});

ok('فاتورة موجودة بتشاور على الحركة (تشغيل سابق من غير ربط) بتمنع التكرار', () => {
  const plan = planSupplierMoveMigration({ supplierMoves: [mv('m1', 6000)], purchases: [{ id: 'p9', amount: 6000, moveId: 'm1' }] });
  assert.equal(plan.count, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (ترحيل حركات الموردين)`);
