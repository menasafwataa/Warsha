import { rangeReport, profitBreakdown } from '/workspace/Warsha/reports.js';
const docs = {
  baseCurrency: 'EGP',
  invoices: [
    { id: 'i1', date: '2026-12-05', total: 500, taxAmount: 0, customerId: 'c1', customer: { id: 'c1', name: 'cash customer' }, lines: [{ name: 'win', total: 500 }], orderId: 'o1' },
    { id: 'i2', date: '2026-12-06', total: 1140, taxAmount: 140, customerId: 'c2', customer: { id: 'c2', name: 'tax customer' }, lines: [{ name: 'sliding', total: 1000 }], orderId: 'o2' }
  ],
  orders: [{ id: 'o1', costTotal: 3799.89, costKnown: true }, { id: 'o2', costTotal: 6079.83, costKnown: true }],
  payments: [], expenses: [], purchases: [], supplierMoves: [],
  returns: [{ id: 'r1', kind: 'sale', date: '2026-12-07', amount: 300, taxAmount: 0, invoiceId: 'i1' }]
};
const R = { from: '2026-12-01', to: '2026-12-31' };
const rep = rangeReport(R, docs);
const byC = profitBreakdown(R, docs, 'customer');
const byI = profitBreakdown(R, docs, 'item');
const sum = (a) => Math.round(a.reduce((x, r) => x + r.sales, 0) * 100) / 100;
const sumP = (a) => Math.round(a.reduce((x, r) => x + r.profit, 0) * 100) / 100;
console.log(JSON.stringify({
  report: { sales: rep.sales, returns: rep.saleReturns, netSales: rep.netSales, cost: rep.cost, gross: rep.gross },
  byCustomer: byC.map((r) => ({ name: r.name, sales: r.sales, cost: r.cost, profit: r.profit })),
  byItem: byI.map((r) => ({ name: r.name, sales: r.sales, cost: r.cost, profit: r.profit })),
  sumSalesCustomer: sum(byC), sumSalesItem: sum(byI), sumProfitCustomer: sumP(byC), sumProfitItem: sumP(byI),
  diffCustomer: Math.round((rep.gross - sumP(byC)) * 100) / 100,
  diffItem: Math.round((rep.gross - sumP(byI)) * 100) / 100
}, null, 1));
