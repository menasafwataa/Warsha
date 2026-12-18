// تصدير الفواتير: الباقي والصافي من نفس دالة الشاشة (بعد المرتجعات) + عمودين يفسّروا الفرق
import assert from 'node:assert/strict';
import { datasets } from '../export.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const state = {
  invoices: [{ id: 'inv1', date: '2026-12-01', number: 1, total: 17670.25, customer: { name: 'عميل' } }],
  payments: [{ id: 'p1', invoiceId: 'inv1', amount: 5000, date: '2026-12-05' }],
  returns: [{ id: 'r1', kind: 'sale', invoiceId: 'inv1', customerId: 'c1', amount: 1000, date: '2026-12-06' }]
};
const ds = datasets(state, {});
const inv = ds.find((d) => d.key === 'invoices');
const row = inv.rows[0];

t('عمود المرتجع موجود', () => {
  assert.ok(inv.columns.some((c) => c.key === 'returned'), 'مفيش عمود مرتجع');
  assert.equal(row.returned, 1000);
});

t('الصافي = الإجمالي − المرتجع', () => {
  assert.equal(row.net, 16670.25);
});

t('الباقي = الصافي − المدفوع (مش الإجمالي − المدفوع)', () => {
  assert.equal(row.paid, 5000);
  assert.equal(row.remaining, 11670.25, 'المفروض ١١٬٦٧٠٫٢٥ مش ١٢٬٦٧٠٫٢٥');
});

t('فاتورة من غير مستندات: بترجع للرقم المخزّن', () => {
  const ds2 = datasets({ invoices: [{ id: 'old', date: '2026-01-01', total: 5000, paid: 2000, customer: { name: 'ق' } }] }, {});
  const r2 = ds2.find((d) => d.key === 'invoices').rows[0];
  assert.equal(r2.paid, 2000);
  assert.equal(r2.remaining, 3000);
  assert.equal(r2.returned, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (تصدير الفواتير بالمرتجعات)`);
