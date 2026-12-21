// P0: ترحيل حركات الموردين ضاعف فواتير الشراء — ١٢ فاتورة بقت ٢٣، والإجمالي
// ١٠٨٬٨٠٠ بقى ٢١٩٬٦٠٠. السبب: الفاتورة القديمة مالهاش حقل `currency` والحركة مكتوب
// عليها «EGP»، والمقارنة الحرفية كانت بتقول «مش نفس المستند» فتعمل فاتورة تانية.
import assert from 'node:assert/strict';
import {
  planSupplierMoveMigration, applySupplierMoveMigration, duplicatePurchaseRepairPlan, orphanDeliveries
} from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

// ١٢ فاتورة شراء قديمة اتعملت بالإيد: من غير حقل currency، وتاريخها معاه وقت
const oldInvoices = Array.from({ length: 12 }, (_, i) => ({
  id: 'pinv' + i, supplierId: 's' + (i % 3), number: i + 1,
  date: `2026-11-${String(i + 1).padStart(2, '0')}T00:00:00.000Z`,
  amount: 10000 - i * 100, lines: [], bars: 0
}));
// ١١ حركة موردين لنفس المشتريات، مكتوب عليها العملة
const moves = oldInvoices.slice(0, 11).map((p, i) => ({
  id: 'm' + i, kind: 'purchase', supplierId: p.supplierId,
  date: p.date.slice(0, 10), amount: p.amount, currency: 'EGP'
}));

ok('الترحيل مبيعملش فاتورة لحركة ليها فاتورة قديمة (العملة ناقصة من ناحية)', () => {
  const plan = planSupplierMoveMigration({ supplierMoves: moves, purchases: oldInvoices });
  assert.equal(plan.count, 0, 'اتعمل ' + plan.count + ' فاتورة مكررة');
  assert.equal(plan.total, 0);
  assert.equal(plan.covered, 11);
  assert.equal(plan.totalMoves, 11);
});

ok('نفس اليوم بتاريخ فيه وقت بيتطابق', () => {
  const plan = planSupplierMoveMigration({
    supplierMoves: [{ id: 'm1', kind: 'purchase', supplierId: 's1', date: '2026-11-05', amount: 6000 }],
    purchases: [{ id: 'p1', supplierId: 's1', date: '2026-11-05T09:30:00.000Z', amount: 6000, currency: 'EGP' }]
  });
  assert.equal(plan.count, 0);
});

ok('التشغيل الفعلي مبيزيدش الفواتير — ١٢ بتفضل ١٢', () => {
  const res = applySupplierMoveMigration({ supplierMoves: moves, purchases: oldInvoices }, { workshopId: 'ws', currency: 'EGP' });
  assert.equal(res.count, 0);
  assert.equal(oldInvoices.length + res.created.length, 12);
});

ok('إصلاح المضاعفة بيلاقي النسخ اللي اتولدت قبل كده ويشيلها', () => {
  // الحالة بعد الغلط: ١٢ أصلية + ١١ نسخة ترحيل = ٢٣
  const dupes = moves.map((m, i) => ({
    id: 'dupe' + i, supplierId: m.supplierId, date: m.date, amount: m.amount,
    currency: 'EGP', source: 'supplier-move', moveId: m.id, lines: [], bars: 0
  }));
  const plan = duplicatePurchaseRepairPlan({ purchases: [...oldInvoices, ...dupes] });
  assert.equal(plan.count, 11);
  assert.equal(plan.total, dupes.reduce((a, d) => a + d.amount, 0));
  assert.ok(plan.rows.every((r) => r.remove.source === 'supplier-move'), 'بيشيل الأصلية');
});

ok('حركة ليها فاتورة برقم مورد مختلف = مستندين فعلًا، متتشالش', () => {
  const plan = planSupplierMoveMigration({
    supplierMoves: [{ id: 'm1', kind: 'purchase', supplierId: 's1', date: '2026-11-05', amount: 6000, invoiceNo: 'A-1' }],
    purchases: [{ id: 'p1', supplierId: 's1', date: '2026-11-05', amount: 6000, supplierInvoiceNo: 'B-2' }]
  });
  assert.equal(plan.count, 1);
});

ok('التوريد: فاتورة قديمة بالإيد بنفس المورد واليوم والمبلغ بتمنع فاتورة تانية', () => {
  const deliveries = [{ id: 'd1', supplierId: 's1', date: '2026-11-05', amount: 4000, bars: 10 }];
  const purchases = [{ id: 'p1', supplierId: 's1', date: '2026-11-05T00:00:00.000Z', amount: 4000 }];
  assert.equal(orphanDeliveries({ deliveries, purchases }).length, 0);
});

ok('التوريد من غير أي فاتورة لسه بيتحسب ناقص', () => {
  const deliveries = [{ id: 'd1', supplierId: 's1', date: '2026-11-05', amount: 4000, bars: 10 }];
  assert.equal(orphanDeliveries({ deliveries, purchases: [] }).length, 1);
});

console.log(`\n✓ ${pass} اختبار ناجح (P0 — مضاعفة المشتريات)`);
