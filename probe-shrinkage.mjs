import { rangeReport } from '/workspace/Warsha/reports.js';

const inv = { id: 'i1', date: '2026-12-05', total: 1000, itemsTotal: 1000, extrasTotal: 0, lines: [], currency: 'EGP' };
const docs = {
  baseCurrency: 'EGP', invoices: [inv], orders: [], payments: [], expenses: [], returns: [], purchases: [], supplierMoves: [],
  deliveries: [{ id: 'd1', date: '2026-12-01', profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض', bars: 10, pricePerBar: 40 }],
  issues: [],
  adjustments: [{ id: 'a1', date: '2026-12-10', profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض', bars: -2 }]
};
const R = { from: '2026-12-01', to: '2026-12-31' };
const before = rangeReport(R, { ...docs, adjustments: [] });
const after = rangeReport(R, docs);
const up = rangeReport(R, { ...docs, adjustments: [{ id: 'a2', date: '2026-12-10', profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض', bars: 3 }] });
const noPrice = rangeReport(R, { ...docs, deliveries: [{ ...docs.deliveries[0], pricePerBar: null }] });
console.log(JSON.stringify({
  before: { sales: before.sales, cost: before.cost, shrinkage: before.shrinkage, gross: before.gross },
  after: { sales: after.sales, cost: after.cost, shrinkage: after.shrinkage, gross: after.gross },
  increase: { cost: up.cost, shrinkage: up.shrinkage, ups: up.shrinkageUps },
  noPrice: { cost: noPrice.cost, shrinkage: noPrice.shrinkage, unknownBars: noPrice.shrinkageBars }
}, null, 1));
