// اختبارات أعمار الديون وربط الدفعات
import assert from 'node:assert/strict';
import { BUCKETS, daysBetween, bucketOf, invoiceRemaining, invoiceAging, agingReport, paymentsOf, openInvoices } from '../aging.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('فرق الأيام', () => {
  assert.equal(daysBetween('2026-12-01', '2026-12-31'), 30);
  assert.equal(daysBetween('2026-11-01', '2026-12-12'), 41);
  assert.equal(daysBetween('', '2026-12-12'), null);
});

t('تقسيم الأعمار', () => {
  assert.equal(bucketOf(0), 'd0');
  assert.equal(bucketOf(30), 'd0');
  assert.equal(bucketOf(31), 'd31');
  assert.equal(bucketOf(60), 'd31');
  assert.equal(bucketOf(61), 'd61');
  assert.equal(bucketOf(91), 'd90');
  assert.equal(BUCKETS.length, 4);
});

t('باقي الفاتورة', () => {
  assert.equal(invoiceRemaining({ total: 1000, paid: 400 }), 600);
  assert.equal(invoiceRemaining({ total: 1000, paid: 1000 }), 0);
  assert.equal(invoiceRemaining({ total: 1000, paid: 1200 }), 0);
});

const invoices = [
  { id: 'i1', date: '2026-11-20', customerId: 'c1', customer: { name: 'أحمد' }, total: 5000, paid: 2000 },
  { id: 'i2', date: '2026-10-01', customerId: 'c1', customer: { name: 'أحمد' }, total: 3000, paid: 0 },
  { id: 'i3', date: '2026-12-10', customerId: 'c2', customer: { name: 'سامي' }, total: 1000, paid: 1000 }
];

t('عمر كل فاتورة وباقيها', () => {
  const rows = invoiceAging(invoices, '2026-12-12');
  assert.equal(rows[0].remaining, 3000);
  assert.equal(rows[0].days, 22);
  assert.equal(rows[0].bucket, 'd0');
  assert.equal(rows[1].days, 72);
  assert.equal(rows[1].bucket, 'd61');
  assert.equal(rows[2].remaining, 0);
  assert.equal(rows[2].bucket, null);
});

t('الفاتورة المدفوعة ما بتظهرش في الأعمار', () => {
  const rep = agingReport(invoices, [], '2026-12-12');
  assert.equal(rep.customers.length, 1);
  assert.equal(rep.customers[0].customerId, 'c1');
});

t('تجميع العميل في الخانات', () => {
  const rep = agingReport(invoices, [], '2026-12-12');
  const c1 = rep.customers[0];
  assert.equal(c1.d0, 3000);
  assert.equal(c1.d61, 3000);
  assert.equal(c1.total, 6000);
  assert.equal(c1.invoices, 2);
  assert.equal(c1.oldestDays, 72);
});

t('الإجماليات بتجمع الخانات', () => {
  const rep = agingReport(invoices, [], '2026-12-12');
  assert.equal(rep.totals.d0, 3000);
  assert.equal(rep.totals.d61, 3000);
  assert.equal(rep.totals.total, 6000);
});

t('الدفعات المربوطة بتظهر لفاتورتها', () => {
  const pays = [
    { id: 'p1', invoiceId: 'i1', amount: 2000, date: '2026-11-25' },
    { id: 'p2', invoiceId: 'i1', amount: 500, date: '2026-11-30' },
    { id: 'p3', invoiceId: 'i2', amount: 100, date: '2026-10-05' }
  ];
  assert.deepEqual(paymentsOf('i1', pays).map((p) => p.id), ['p1', 'p2']);
});

t('دفعة من غير فاتورة بتظهر كغير مربوطة', () => {
  const pays = [{ id: 'p9', amount: 700, date: '2026-12-01', customerId: 'c2', method: 'cash' }];
  const rep = agingReport(invoices, pays, '2026-12-12');
  assert.equal(rep.unlinked.length, 1);
  assert.equal(rep.unlinkedTotal, 700);
});

t('دفعة مربوطة بفاتورة مش موجودة = غير مربوطة', () => {
  const pays = [{ id: 'p8', invoiceId: 'i-old', amount: 300, date: '2026-12-01' }];
  assert.equal(agingReport(invoices, pays, '2026-12-12').unlinked.length, 1);
});

t('الفواتير المفتوحة مرتبة بالأقدم', () => {
  const open = openInvoices(invoices, '2026-12-12');
  assert.deepEqual(open.map((r) => r.id), ['i2', 'i1']);
});

t('مفيش فواتير = أصفار', () => {
  const rep = agingReport([], [], '2026-12-12');
  assert.equal(rep.totals.total, 0);
  assert.equal(rep.customers.length, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (أعمار ديون)`);
