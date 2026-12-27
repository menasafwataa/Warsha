// «فواتير تحت التكلفة» لازم تطلع من نفس أساس «الربح الإجمالي» بالحرف.
// العيب اللي التست بيمنعه: مرتجع بيع 920 خلّى الربح −4,135.16 والسطر تحته يقول 7,939.5
// (لأنه كان بيحسب على سعر الأمر قبل المرتجع). رقمين لنفس الحاجة = شاشة مالهاش ثقة.
import assert from 'node:assert/strict';
import { belowCostInvoices, profitBreakdown, invoiceCostOf } from '../reports.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const order = { id: 'o1', date: '2026-12-27', total: 1920, costTotal: 9859.5, costKnown: true };
const invoice = { id: 'inv1', orderId: 'o1', date: '2026-12-28', total: 1920, taxAmount: 0, customerId: 'c1', customer: { name: 'عميل' } };
const saleReturn = { id: 'r1', kind: 'sale', invoiceId: 'inv1', date: '2026-12-28', amount: 920, taxAmount: 0 };
const docs = { invoices: [invoice], orders: [order], returns: [] };
const docsRet = { invoices: [invoice], orders: [order], returns: [saleReturn] };
const period = { from: '2026-12-01', to: '2026-12-31' };

ok('من غير مرتجع: الفرق = التكلفة − البيع', () => {
  const bc = belowCostInvoices(period, docs);
  assert.equal(bc.count, 1);
  assert.equal(bc.loss, 7939.5);
});

ok('بعد مرتجع 920: الفرق بيتحسب على البيع الصافي والتكلفة بعد نصيب المرتجع', () => {
  const ic = invoiceCostOf({ invoice, order, returns: [saleReturn] });
  assert.equal(ic.cost, 5135.16);
  const bc = belowCostInvoices(period, docsRet);
  assert.equal(bc.loss, 4135.16);
});

ok('السطر = مجموع خسائر الفواتير في تقرير الربح (نفس الأساس)', () => {
  const bc = belowCostInvoices(period, docsRet);
  const rows = profitBreakdown(period, docsRet, 'customer');
  const lossFromProfit = Math.round(-rows.filter((r) => r.profit < 0).reduce((a, r) => a + r.profit, 0) * 100) / 100;
  assert.equal(bc.loss, lossFromProfit);
});

ok('فاتورة فوق التكلفة ما تدخلش في العد', () => {
  const good = { ...invoice, id: 'inv2', total: 20000 };
  const bc = belowCostInvoices(period, { ...docsRet, invoices: [good] });
  assert.equal(bc.count, 0);
});

console.log(`\n${pass} اختبار ناجح (فواتير تحت التكلفة — نفس أساس الربح)`);
