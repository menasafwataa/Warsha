// مراجعة ٢ — فحص حسابي مباشر على دوال البرنامج نفسها (مش على الشاشة).
import assert from 'node:assert/strict';
import { invoiceFromOrder, withDocumentedPaid, paidFromDocs, invoiceStatus, nextInvoiceNumber } from '/workspace/Warsha/invoice.js';
import { computeTax, returnTax, taxReport } from '/workspace/Warsha/tax.js';
import { instalmentPlan, planTotal } from '/workspace/Warsha/instalments.js';
import { supplierTotals, supplierStatement } from '/workspace/Warsha/payments.js';
import { purchaseLedger } from '/workspace/Warsha/purchases.js';

let pass = 0; const fails = [];
const ok = (n, f) => { try { f(); pass++; } catch (e) { fails.push(n + ' → ' + e.message); } };

const order = { id: 'o1', date: '2026-12-01', total: 14300, itemsTotal: 13800, extrasTotal: 500, customer: { name: 'x' }, lines: [], units: [] };

ok('فاتورة = إجمالي الأمر', () => {
  const inv = invoiceFromOrder(order, 1, { settings: {}, customer: {} });
  assert.equal(inv.total, 14300);
});
ok('ضريبة 14% تُضاف فوق الإجمالي', () => {
  const settings = { tax: { rate: 14, number: '123' } };
  const inv = invoiceFromOrder(order, 2, { settings, customer: { taxRegistered: true } });
  assert.equal(inv.taxBase, 14300);
  assert.equal(inv.taxAmount, 2002);
  assert.equal(inv.total, 16302);
});
ok('الباقي = الصافي − المدفوع', () => {
  const inv = { id: 'i1', total: 14300 };
  const w = withDocumentedPaid(inv, [{ invoiceId: 'i1', amount: 3000 }], []);
  assert.equal(w.paid, 3000);
  assert.equal(w.remaining, 11300);
});
ok('زيادة الدفع تفضل سالبة (رصيد للعميل)', () => {
  const inv = { id: 'i2', total: 1000 };
  const w = withDocumentedPaid(inv, [{ invoiceId: 'i2', amount: 1500 }], []);
  assert.equal(w.remaining, -500);
});
ok('شيك معلّق مش مدفوع', () => {
  const inv = { id: 'i3', total: 1000 };
  const w = withDocumentedPaid(inv, [{ invoiceId: 'i3', amount: 1000, method: 'cheque', chequeStatus: 'pending' }], []);
  assert.equal(w.paid, 0);
  assert.equal(w.remaining, 1000);
});
ok('مرتجع كاش يرجّع الفلوس على العميل', () => {
  const inv = { id: 'i4', total: 1400 };
  const w = withDocumentedPaid(inv, [{ invoiceId: 'i4', amount: 400 }], [{ kind: 'sale', invoiceId: 'i4', amount: 400, refund: 'cash' }]);
  assert.equal(w.net, 1400);
  assert.equal(w.remaining, 1000);
});
ok('ضريبة المرتجع بنسبة المرتجع', () => {
  const inv = { total: 1140, taxAmount: 140, taxRate: 14 };
  const r = returnTax(inv, 500);
  assert.equal(r.amount, 70);
});
ok('تقرير الضريبة = مجموع ضريبة الفواتير', () => {
  const rep = taxReport([{ total: 1140, taxAmount: 140 }, { total: 2280, taxAmount: 280 }]);
  assert.equal(rep.taxTotal, 420);
  assert.equal(rep.taxableBase, 3000);
});
ok('الأقساط بتجمع على الإجمالي بالظبط', () => {
  const plan = instalmentPlan({ total: 10000, count: 3, firstDate: '2026-12-01', deposit: 1000 });
  assert.equal(planTotal(plan), 10000);
});
ok('رصيد المورد = افتتاحي + مشتريات − مدفوع', () => {
  const t = supplierTotals({ openingBalance: 500 }, [{ kind: 'purchase', amount: 2500 }, { kind: 'payment', amount: 1000 }]);
  assert.equal(t.balance, 2000);
});
ok('كشف المورد والملخص نفس الرقم', () => {
  const s = { openingBalance: 0 };
  const moves = [{ kind: 'purchase', amount: 2500, date: '2026-12-02' }, { kind: 'payment', amount: 1000, date: '2026-12-03' }];
  assert.equal(supplierStatement(s, moves).balance, supplierTotals(s, moves).balance);
});
ok('المشتريات = فواتير + حركات بلا فاتورة', () => {
  const l = purchaseLedger([{ id: 'p1', amount: 700, date: '2026-12-01' }], [{ kind: 'purchase', amount: 2500, date: '2026-12-02' }]);
  assert.equal(l.total, 3200);
  assert.equal(l.orphanCount, 1);
});
ok('حركة مربوطة بفاتورة ما تتعدش مرتين', () => {
  const l = purchaseLedger([{ id: 'p1', amount: 700, date: '2026-12-01' }], [{ kind: 'purchase', amount: 700, purchaseId: 'p1', date: '2026-12-01' }]);
  assert.equal(l.total, 700);
  assert.equal(l.orphanCount, 0);
});
ok('ترقيم الفواتير ما يتكررش', () => {
  assert.equal(nextInvoiceNumber([{ number: 5 }, { number: 9 }], 9), 10);
});
ok('فاتورة بدون بنود مش «مدفوعة»', () => {
  assert.equal(invoiceStatus({ total: 0, paid: 0 }), 'empty');
});

console.log(fails.length ? '✗ ' + fails.length + ' فشل:\n' + fails.join('\n') : '✓ ' + pass + ' فحص ناجح');
process.exit(fails.length ? 1 : 0);
