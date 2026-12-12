// اختبارات الحذف والتصفير
import assert from 'node:assert/strict';
import { customerCascade, cascadeSummary, confirmWord, resetPlan, safetyBackupName, RESET_WORD, CUSTOMER_DELETE_WORD, RESET_STORES } from '../dataadmin.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const data = {
  customers: [{ id: 'c1', name: 'أحمد' }, { id: 'c2', name: 'سامي' }],
  orders: [{ id: 'o1', customerId: 'c1' }, { id: 'o2', customerId: 'c2' }],
  invoices: [{ id: 'i1', customerId: 'c1', orderId: 'o1' }, { id: 'i2', customerId: 'c2', orderId: 'o2' }],
  payments: [{ id: 'p1', invoiceId: 'i1' }, { id: 'p2', customerId: 'c2' }, { id: 'p3', invoiceId: 'i2' }],
  returns: [{ id: 'r1', orderId: 'o1' }, { id: 'r2', orderId: 'o2' }],
  quotes: [{ id: 'q1', orderId: 'o1' }, { id: 'q2', orderId: 'o2' }],
  issues: [{ id: 's1', orderId: 'o1' }],
  offcuts: [{ id: 'f1', orderId: 'o1' }, { id: 'f2', orderId: 'o1', usedBy: 'o9' }, { id: 'f3', orderId: 'o2' }]
};

t('حذف عميل بيشيل مستنداته بس', () => {
  const c = customerCascade('c1', data);
  assert.equal(c.customer.name, 'أحمد');
  assert.deepEqual(c.ids.orders, ['o1']);
  assert.deepEqual(c.ids.invoices, ['i1']);
  assert.deepEqual(c.ids.payments, ['p1']);
  assert.deepEqual(c.ids.returns, ['r1']);
  assert.deepEqual(c.ids.quotes, ['q1']);
  assert.deepEqual(c.ids.issues, ['s1']);
});

t('باقة اتستخدمت في أمر تاني ما تتشالش', () => {
  const c = customerCascade('c1', data);
  assert.deepEqual(c.ids.offcuts, ['f1']); // f2 مستخدمة بره
});

t('عميل تاني ما بيتلمسش', () => {
  const c = customerCascade('c1', data);
  assert.equal(c.ids.orders.includes('o2'), false);
  assert.equal(c.ids.payments.includes('p2'), false);
});

t('عميل من غير مستندات', () => {
  const c = customerCascade('c-none', data);
  assert.equal(c.counts.orders, 0);
  assert.equal(cascadeSummary(c), 'مفيش مستندات مرتبطة');
});

t('ملخص اللي هيتشال', () => {
  const s = cascadeSummary(customerCascade('c1', data));
  assert.match(s, /1 أمر شغل/);
  assert.match(s, /1 فاتورة/);
});

t('كلمة التأكيد', () => {
  assert.equal(confirmWord(CUSTOMER_DELETE_WORD, CUSTOMER_DELETE_WORD), true);
  assert.equal(confirmWord(' احذف ', CUSTOMER_DELETE_WORD), true);
  assert.equal(confirmWord('حذف', CUSTOMER_DELETE_WORD), false);
  assert.equal(confirmWord('', CUSTOMER_DELETE_WORD), false);
});

t('خطة التصفير بتحسب كل متجر', () => {
  const p = resetPlan(data);
  assert.equal(p.rows.find((r) => r.store === 'orders').count, 2);
  assert.equal(p.rows.find((r) => r.store === 'customers').count, 2);
  assert.equal(p.total > 0, true);
});

t('الإعدادات مش في المتاجر اللي بتتفضّى', () => {
  assert.equal(RESET_STORES.includes('settings'), false);
  assert.equal(RESET_STORES.includes('media'), false);
  const p = resetPlan(data);
  assert.ok(p.kept.includes('الإعدادات'));
});

t('اسم ملف النسخة الاحتياطية', () => {
  const n = safetyBackupName('ورشة مينا', '2026-12-12T10:00:00Z');
  assert.match(n, /2026-12-12/);
  assert.match(n, /\.json$/);
  assert.equal(safetyBackupName('a/b:c', '2026-12-12').includes('/'), false);
});

t('كلمة المسح ثابتة', () => {
  assert.equal(RESET_WORD, 'امسح');
});

console.log(`\n✓ ${pass} اختبار ناجح (حذف وتصفير)`);
