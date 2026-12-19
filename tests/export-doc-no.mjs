// أعمدة الأرقام في تصدير Excel: رقم المستند اللي على الورق، مش المعرّف الداخلي.
import assert from 'node:assert/strict';
import { datasets, docNo } from '../export.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const state = {
  orders: [{ id: 'demo-o1', date: '2026-12-01', customer: { name: 'وليد' }, total: 100, areaM2: 1 }],
  invoices: [{ id: 'demo-inv1', number: 7, date: '2026-12-02', customer: { name: 'وليد' }, total: 100 }],
  payments: [{ id: 'pay-abc123', date: '2026-12-03', amount: 50, invoiceId: 'demo-inv1' }]
};
const ds = datasets(state);
const rows = (k) => (ds.find((d) => d.key === k) || {}).rows || [];

ok('رقم الأمر = الكود اللي على الشاشة', () => {
  assert.equal(rows('orders')[0].id, 'o1');
});

ok('رقم الفاتورة = رقم المستند', () => {
  assert.equal(rows('invoices')[0].id, 7);
});

ok('رقم الدفعة والفاتورة المربوطة بأرقام المستندات', () => {
  assert.equal(rows('payments')[0].id, 'abc123');
  assert.equal(rows('payments')[0].invoiceId, 7);
});

ok('مستند برقم صريح بياخد رقمه', () => {
  assert.equal(docNo({ id: 'x-1', number: 12 }), 12);
  assert.equal(docNo({ id: 'x-1' }), '1');
});

console.log(`\n✓ ${pass} اختبار ناجح (أرقام التصدير)`);
