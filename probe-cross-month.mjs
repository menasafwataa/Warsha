import { rangeReport } from '/workspace/Warsha/reports.js';

const order = { id: 'o1', date: '2026-12-20', costKnown: true, costTotal: 6079.83, total: 800 };
const inv = { id: 'i1', date: '2026-12-25', orderId: 'o1', total: 800, itemsTotal: 800, extrasTotal: 0, lines: [] };
const ret = { id: 'r1', kind: 'sale', invoiceId: 'i1', date: '2026-11-25', amount: 100, refund: 'account' };
const docs = { baseCurrency: 'EGP', invoices: [inv], orders: [order], payments: [], expenses: [], returns: [ret], purchases: [], supplierMoves: [] };
const dec = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs);
const nov = rangeReport({ from: '2026-11-01', to: '2026-11-30' }, docs);
const none = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, { ...docs, returns: [] });
console.log(JSON.stringify({
  dec: { sales: dec.sales, saleReturns: dec.saleReturns, netSales: dec.netSales, cost: dec.cost, returnedCost: dec.returnedCost, gross: dec.gross },
  decNoReturn: { cost: none.cost, gross: none.gross },
  nov: { sales: nov.sales, saleReturns: nov.saleReturns, netSales: nov.netSales, cost: nov.cost, returnedCost: nov.returnedCost, gross: nov.gross },
  sumCost: Math.round((dec.cost + nov.cost) * 100) / 100
}, null, 1));
