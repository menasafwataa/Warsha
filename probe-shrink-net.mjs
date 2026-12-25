import { rangeReport } from '/workspace/Warsha/reports.js';
const inv = { id: 'i1', date: '2026-12-05', total: 1000, itemsTotal: 1000, extrasTotal: 0, lines: [], currency: 'EGP' };
const base = {
  baseCurrency: 'EGP', invoices: [inv], orders: [], payments: [], expenses: [], returns: [], purchases: [], supplierMoves: [],
  deliveries: [{ id: 'd1', date: '2026-12-01', profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض', bars: 8, pricePerBar: 40 }],
  issues: []
};
const k = { profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض' };
const R = { from: '2026-12-01', to: '2026-12-31' };
const p = (label, adjustments) => {
  const r = rangeReport(R, { ...base, adjustments });
  return { label, shrinkage: r.shrinkage, cost: r.cost, gross: r.gross, ups: r.shrinkageUps };
};
console.log(JSON.stringify({
  step1: p('1- supply 8 only', []),
  step2: p('2- after shortage adj 2', [{ id: 'a1', date: '2026-12-10', ...k, bars: -2 }]),
  step3: p('3- then count 8 (surplus 2)', [
    { id: 'a1', date: '2026-12-10', ...k, bars: -2 },
    { id: 'a2', date: '2026-12-12', ...k, bars: 2 }
  ])
}, null, 1));
