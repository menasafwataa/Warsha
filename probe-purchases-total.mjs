import { purchaseLedger } from '/workspace/Warsha/purchases.js';
import { rangeReport } from '/workspace/Warsha/reports.js';

const P = (id, a, d) => ({ id, supplierId: 's1', amount: a, date: d, currency: 'EGP', lines: [] });
const invoices = [P('p1', 0, '2026-12-01'), P('p2', 400, '2026-12-02'), P('p3', 600, '2026-12-03'), P('p4', 400, '2026-12-04'), P('p5', 200, '2026-12-05'), P('p6', 400, '2026-12-06')];
const moves = [
  { id: 'm1', supplierId: 's1', amount: 600, date: '2026-12-03', kind: 'purchase' },
  { id: 'm2', supplierId: 's1', amount: 400, date: '2026-12-02', kind: 'purchase' },
  { id: 'pay', supplierId: 's1', amount: 400, date: '2026-12-02', kind: 'payment' }
];
const docs = { baseCurrency: 'EGP', purchases: invoices, supplierMoves: moves, invoices: [], orders: [], payments: [], expenses: [], returns: [] };
const range = { from: '2026-12-01', to: '2026-12-31' };

const screen = purchaseLedger(invoices, moves, { fallbackCode: 'EGP' });
const report = rangeReport(range, docs);
const withNew = rangeReport(range, { ...docs, purchases: [...invoices, P('p7', 200, '2026-12-07')] });
const screenNew = purchaseLedger([...invoices, P('p7', 200, '2026-12-07')], moves, { fallbackCode: 'EGP' });

console.log(JSON.stringify({
  screen: { total: screen.total, orphans: screen.orphanCount, orphanTotal: screen.orphanTotal },
  report: { total: report.purchasesTotal, orphans: report.purchasesOrphans, orphanTotal: report.purchasesOrphanTotal },
  afterNewInvoice: { screen: screenNew.total, report: withNew.purchasesTotal },
  cashAndProfit: { collections: report.collections, net: report.net, cost: report.cost }
}, null, 1));
