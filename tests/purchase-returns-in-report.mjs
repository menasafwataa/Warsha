import assert from 'node:assert/strict';
import { rangeReport } from '../reports.js';
const docs = {
  baseCurrency: 'EGP', invoices: [], payments: [], expenses: [], orders: [], supplierMoves: [],
  purchases: [{ id: 'p1', date: '2026-12-02', total: 1000, amount: 1000 }],
  returns: [{ id: 'r1', kind: 'purchase', date: '2026-12-10', amount: 400 }]
};
const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs);
assert.equal(r.purchasesTotal, 1000, 'purchase invoices 1000');
assert.equal(r.purchaseReturns, 400, 'purchase returns 400');
assert.equal(r.purchasesNet, 600, 'net purchases 600');
console.log('ok');
