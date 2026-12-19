// التوريد لازم يبقى فاتورة شراء: اللي اتسجل من المخزون من غير فاتورة بيتعمل له فاتورة.
import assert from 'node:assert/strict';
import { planDeliveryPurchaseMigration, applyDeliveryPurchaseMigration, orphanDeliveries, purchaseInvoiceRecord } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const dlv = (id, amount, extra = {}) => ({ id, kind: 'delivery', date: '2026-12-10', supplierId: 's1', profileSystem: 'p', role: 'frame', color: 'أبيض', bars: 10, barLengthMm: 6000, totalKg: 60, pricePerKg: 100, pricePerBar: null, amount, terms: 'credit', ...extra });

ok('توريد بفلوس من غير فاتورة = محتاج فاتورة', () => {
  const plan = planDeliveryPurchaseMigration({ deliveries: [dlv('d1', 6000)], purchases: [] });
  assert.equal(plan.count, 1);
  assert.equal(plan.total, 6000);
  assert.equal(plan.bars, 10);
});

ok('الفاتورة المربوطة بتشيل التوريد من الخطة', () => {
  const inv = { ...purchaseInvoiceRecord({ supplierId: 's1', number: 1, date: '2026-12-10', lines: [] }), deliveryId: 'd1' };
  assert.equal(planDeliveryPurchaseMigration({ deliveries: [dlv('d1', 6000)], purchases: [inv] }).count, 0);
});

ok('توريد مربوط بمعرّف فاتورة مش موجود = محتاج فاتورة', () => {
  assert.equal(orphanDeliveries({ deliveries: [dlv('d1', 6000, { purchaseId: 'pinv-gone' })], purchases: [] }).length, 1);
});

ok('مرتجع الدهان والتوريد بلا فلوس مش فواتير شراء', () => {
  assert.equal(planDeliveryPurchaseMigration({ deliveries: [dlv('d1', 0), dlv('d2', 500, { source: 'painting' })], purchases: [] }).count, 0);
});

ok('الترحيل بيعمل فاتورة مربوطة بالتوريد بأرقام متسلسلة', () => {
  const res = applyDeliveryPurchaseMigration({ deliveries: [dlv('d1', 6000), dlv('d2', 1200)], purchases: [{ id: 'p0', number: 4 }] }, { workshopId: 'ws', currency: 'EGP' });
  assert.equal(res.count, 2);
  assert.equal(res.created[0].number, 5);
  assert.equal(res.created[1].number, 6);
  assert.equal(res.created[0].amount, 6000);
  assert.equal(res.created[0].deliveryId, 'd1');
  assert.equal(res.created[0].workshopId, 'ws');
  assert.equal(res.updated[0].purchaseId, res.created[0].id);
  // تشغيل تاني مايعملش فواتير مكررة
  const again = planDeliveryPurchaseMigration({ deliveries: res.updated, purchases: res.created });
  assert.equal(again.count, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (التوريد في فواتير الشراء)`);
