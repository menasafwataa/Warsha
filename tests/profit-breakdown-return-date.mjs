import assert from 'node:assert/strict';
import { rangeReport, profitBreakdown } from '../reports.js';
const docs = {
  baseCurrency: 'EGP',
  invoices: [{ id: 'i1', date: '2026-11-20', total: 1000, taxAmount: 0, customerId: 'c1', customer: { id: 'c1', name: 'a' }, lines: [{ name: 'x', total: 1000 }], orderId: 'o1' }],
  orders: [{ id: 'o1', costTotal: 600, costKnown: true }],
  returns: [{ id: 'r1', kind: 'sale', date: '2026-11-28', amount: 200, taxAmount: 0, invoiceId: 'i1' }],
  payments: [], expenses: [], purchases: [], supplierMoves: []
};
const R = { from: '2026-12-01', to: '2026-12-31' };
const rep = rangeReport(R, docs);
const rows = profitBreakdown(R, docs, 'customer');
assert.equal(rep.netSales, 0, 'no December sales');
assert.equal(rows.length, 0, 'November return must not enter the December table');
const nov = { from: '2026-11-01', to: '2026-11-30' };
const repNov = rangeReport(nov, docs);
const rowsNov = profitBreakdown(nov, docs, 'customer');
assert.equal(rowsNov[0].sales, 800, 'November: 1000 - 200');
const sumP = Math.round(rowsNov.reduce((a, r) => a + r.profit, 0) * 100) / 100;
assert.equal(sumP, repNov.gross, 'table profit sum equals report gross in November');
console.log('ok');
