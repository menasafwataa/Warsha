import assert from 'node:assert/strict';
import { rangeReport, profitBreakdown } from '../reports.js';
// الفاتورة اللي عليها ضريبة: البيع في «لكل عميل» و«لكل صنف» لازم يكون قبل الضريبة،
// زي تقرير الفترة — وإلا مجموع الجدولين يزيد عن ربح التقرير بقيمة الضريبة.
const docs = {
  baseCurrency: 'EGP',
  invoices: [
    { id: 'i1', date: '2026-12-05', total: 500, taxAmount: 0, customerId: 'c1', customer: { id: 'c1', name: 'a' }, lines: [{ name: 'x', total: 500 }], orderId: 'o1' },
    { id: 'i2', date: '2026-12-06', total: 1140, taxAmount: 140, customerId: 'c2', customer: { id: 'c2', name: 'b' }, lines: [{ name: 'y', total: 1000 }], orderId: 'o2' }
  ],
  orders: [{ id: 'o1', costTotal: 300, costKnown: true }, { id: 'o2', costTotal: 600, costKnown: true }],
  payments: [], expenses: [], purchases: [], supplierMoves: [], returns: []
};
const R = { from: '2026-12-01', to: '2026-12-31' };
const rep = rangeReport(R, docs);
const byC = profitBreakdown(R, docs, 'customer');
const byI = profitBreakdown(R, docs, 'item');
const taxRow = byC.find((r) => r.name === 'b');
assert.equal(taxRow.sales, 1000, 'البيع قبل الضريبة مش ١٬١٤٠');
const sumS = Math.round(byC.reduce((a, r) => a + r.sales, 0) * 100) / 100;
assert.equal(sumS, rep.netSales, 'مجموع البيع = صافي مبيعات التقرير');
for (const rows of [byC, byI]) {
  const p = Math.round(rows.reduce((a, r) => a + r.profit, 0) * 100) / 100;
  assert.equal(p, rep.gross, 'مجموع الربح = ربح التقرير بالقرش');
}
console.log('ok');
