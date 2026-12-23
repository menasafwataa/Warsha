// مرتجع بيع بكاش: البضاعة رجعت (الفاتورة بتقل) والفلوس اللي اتردّت للعميل
// بقت عليه تاني. الفاتورة وكشف الحساب وأعمار الديون لازم يقولوا نفس الرقم.
import assert from 'node:assert/strict';
import { withDocumentedPaid } from '../invoice.js';
import { customerStatement } from '../statement.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const inv = { id: 'inv1', number: 1, date: '2026-12-01', total: 5400, customerId: 'c1', voided: false };
const payments = [{ id: 'p1', invoiceId: 'inv1', date: '2026-12-02', amount: 3000 }];
// مرتجعين على نفس الفاتورة: ١٠٠٠ على الحساب + ٤٠٠ كاش اتردّوا للعميل
const returns = [
  { id: 'r1', kind: 'sale', invoiceId: 'inv1', customerId: 'c1', date: '2026-12-03', amount: 1000, refund: 'credit', reason: 'عيب' },
  { id: 'r2', kind: 'sale', invoiceId: 'inv1', customerId: 'c1', date: '2026-12-04', amount: 400, refund: 'cash', reason: 'مقاس' }
];

ok('الباقي على الفاتورة = الصافي + الكاش اللي اترد − المدفوع', () => {
  const i = withDocumentedPaid(inv, payments, returns);
  // ٥٤٠٠ − ١٤٠٠ = ٤٠٠٠ · + ٤٠٠ كاش اترد = ٤٤٠٠ · − ٣٠٠٠ مدفوع = ١٤٠٠
  assert.equal(i.returned, 1400);
  assert.equal(i.net, 4400, 'الصافي = ٥٤٠٠ − ١٤٠٠ + ٤٠٠');
  assert.equal(i.remaining, 1400, 'الباقي على الفاتورة');
});

ok('كشف الحساب بيقول نفس الرقم', () => {
  // الشاشة بتبعت الفواتير بعد حساب المدفوع من المستندات (زي billingDocs)
  const st = customerStatement({ customer: { id: 'c1', name: 'وليد' }, invoices: [withDocumentedPaid(inv, payments, returns)], payments, returns, orders: [] });
  const refundRow = st.rows.find((r) => r.kind === 'refund');
  assert.ok(refundRow, 'مفيش سطر كاش اترد');
  assert.equal(refundRow.debit, 400);
  // ٥٤٠٠ − ١٤٠٠ (مرتجع) − ٣٠٠٠ (مدفوع) + ٤٠٠ (كاش) = ١٤٠٠
  const balance = st.rows.reduce((a, r) => a + r.debit - r.credit, 0);
  assert.equal(balance, 1400, 'رصيد الكشف');
});

ok('مرتجع على الحساب (مش كاش) مابيزوّدش حاجة', () => {
  const only = [{ ...returns[0], refund: 'credit' }];  // ١٠٠٠ على الحساب بس
  const i = withDocumentedPaid(inv, payments, only);
  assert.equal(i.remaining, 1400, '٥٤٠٠ − ١٠٠٠ − ٣٠٠٠');
});

console.log(`\n✓ ${pass} اختبار ناجح (كاش المرتجع)`);
