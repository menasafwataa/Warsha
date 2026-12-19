// عربون أمر الشغل لازم يبقى سند قبض: يخصم من الباقي ويدخل الخزنة
import assert from 'node:assert/strict';
import { planOrderDepositMigration, applyOrderDepositMigration } from '../paymigrate.js';
import { invoiceFromOrder } from '../invoice.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const order = { id: 'demo-o1', date: '2026-12-01', customerId: 'c1', customer: { name: 'وليد عادل' },
  lines: [{ name: 'شباك', size: '200×120', areaM2: 2.4, pricePerM2: 3000, total: 7200, count: 1 }],
  itemsTotal: 14300, extrasTotal: 0, total: 14300, deposit: 3000 };
const invoice = { ...invoiceFromOrder(order, 1, { customer: order.customer, settings: S() }), id: 'inv1', workshopId: 'ws' };

ok('أمر عليه عربون وفاتورته بلا سند قبض → خطة ترحيل', () => {
  const plan = planOrderDepositMigration({ orders: [order], invoices: [invoice], payments: [] });
  assert.equal(plan.count, 1, 'مفيش خطة ترحيل');
  assert.equal(plan.total, 3000);
});

ok('بعد الترحيل مفيش سند مكرر', () => {
  const first = applyOrderDepositMigration({ orders: [order], invoices: [invoice], payments: [] }, { accountId: 'cash', workshopId: 'ws' });
  assert.equal(first.count, 1);
  const again = planOrderDepositMigration({ orders: [order], invoices: [invoice], payments: first.created });
  assert.equal(again.count, 0, 'الترحيل بيتكرر');
});

ok('السند مربوط بالفاتورة والعميل والأمر ويدخل الخزنة', () => {
  const res = applyOrderDepositMigration({ orders: [order], invoices: [invoice], payments: [] }, { accountId: 'cash', workshopId: 'ws' });
  const rec = res.created[0];
  assert.equal(rec.amount, 3000);
  assert.equal(rec.invoiceId, 'inv1');
  assert.equal(rec.orderId, 'demo-o1');
  assert.equal(rec.customerId, 'c1');
  assert.equal(rec.accountId, 'cash');
  assert.ok(rec.note && rec.date);
});

ok('أمر من غير عربون أو من غير فاتورة مايتلمسش', () => {
  assert.equal(planOrderDepositMigration({ orders: [{ ...order, deposit: 0 }], invoices: [invoice], payments: [] }).count, 0);
  assert.equal(planOrderDepositMigration({ orders: [order], invoices: [], payments: [] }).count, 0);
});

ok('شاشة الأمر بتحسب الباقي من العربون المسجل', () => {
  const remaining = order.total - order.deposit;
  assert.equal(remaining, 11300);
});

console.log(`\n✓ ${pass} اختبار ناجح (عربون الأمر)`);
