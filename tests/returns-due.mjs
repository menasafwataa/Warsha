// الباقي في كل مكان = الصافي − المدفوع. المرتجع مستند تاني، والإجمالي بيفضل رقم الفاتورة.
// قبل الإصلاح: الباقي المخزّن على الفاتورة كان بيتجاهل المرتجعات، فكان بيطلع ١٦٠٠٧ بدل ٩٠٠٧
// على الإيصال الحراري وصورة المشاركة وأعمار الديون وزرار الدفع.
import assert from 'node:assert/strict';
import { invoiceFromOrder, withDocumentedPaid, invoiceStatus } from '../invoice.js';
import { saleReturnRecord } from '../returns.js';
import { invoiceRemaining, invoiceAging, agingReport, openInvoices } from '../aging.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const order = { id: 'o1', customerId: 'c1', total: 16006.95, deposit: 0, date: '2026-12-14', customer: { name: 'عميل' }, units: [] };
const inv = { ...invoiceFromOrder(order, 1), id: 'inv1' };
const pay = (amount) => ({ id: 'p1', date: '2026-12-14', amount, invoiceId: 'inv1', customerId: 'c1' });
const ret = (amount) => saleReturnRecord({ invoiceId: 'inv1', customerId: 'c1', date: '2026-12-14', lines: [{ name: 'مرتجع فاتورة 1', qty: 1, amount }] });

t('بلا مرتجعات ولا دفعات: الباقي = الإجمالي', () => {
  const v = withDocumentedPaid(inv, [], []);
  assert.equal(v.returned, 0);
  assert.equal(v.net, 16006.95);
  assert.equal(v.remaining, 16006.95);
  assert.equal(v.status, 'unpaid');
});

t('مرتجع ٢٠٠٠ ودفعة ٥٠٠٠: الباقي ٩٠٠٦.٩٥ والصافي ١٤٠٠٦.٩٥', () => {
  const v = withDocumentedPaid(inv, [pay(5000)], [ret(2000)]);
  assert.equal(v.total, 16006.95, 'الإجمالي بيفضل رقم المستند');
  assert.equal(v.returned, 2000);
  assert.equal(v.net, 14006.95);
  assert.equal(v.paid, 5000);
  assert.equal(v.remaining, 9006.95, 'الباقي كان ١١٠٠٦.٩٥ قبل الإصلاح');
  assert.equal(v.status, 'partial');
});

t('مرتجع ٢٠٠٠ بلا دفعة: الباقي ١٤٠٠٦.٩٥', () => {
  const v = withDocumentedPaid(inv, [], [ret(2000)]);
  assert.equal(v.remaining, 14006.95);
  assert.equal(v.status, 'unpaid');
});

t('مرتجع بيسدّ الفاتورة كلها: مرتجعة بالكامل', () => {
  const v = withDocumentedPaid(inv, [], [ret(16006.95)]);
  assert.equal(v.net, 0);
  assert.equal(v.remaining, 0);
  assert.equal(v.status, 'returned');
});

t('مرتجع فاتورة تانية ما بيلمسش الفاتورة دي', () => {
  const other = saleReturnRecord({ invoiceId: 'inv2', customerId: 'c1', lines: [{ name: 'x', qty: 1, amount: 500 }] });
  const v = withDocumentedPaid(inv, [], [other]);
  assert.equal(v.returned, 0);
  assert.equal(v.remaining, 16006.95);
});

t('دفعة أكبر من الصافي: الباقي بيبان سالب (رصيد للعميل) مش بيتصفّر', () => {
  const v = withDocumentedPaid(inv, [pay(15000)], [ret(2000)]);
  assert.equal(v.remaining, -993.05);
  assert.equal(v.status, 'overpaid');
});

t('أعمار الديون بتقرا المرتجعات', () => {
  const returns = [ret(2000)];
  assert.equal(invoiceRemaining(inv, returns), 14006.95);
  const rows = invoiceAging([inv], '2026-12-14', returns);
  assert.equal(rows[0].remaining, 14006.95);
  assert.equal(rows[0].returned, 2000);
  const rep = agingReport([inv], [], '2026-12-14', returns);
  assert.equal(rep.totals.total, 14006.95);
  assert.equal(openInvoices([inv], '2026-12-14', returns).length, 1);
});

t('الفاتورة اللي اتسددت بمرتجع كامل مش في قايمة المفتوح', () => {
  const full = [ret(16006.95)];
  assert.equal(openInvoices([inv], '2026-12-14', full).length, 0);
});

t('الحالة بتتحسب على الصافي مش على الإجمالي', () => {
  assert.equal(invoiceStatus({ total: 14006.95, paid: 14006.95 }), 'paid');
});

console.log(`\n✓ ${pass} اختبار ناجح (الباقي = الصافي − المدفوع)`);
