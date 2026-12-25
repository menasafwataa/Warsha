import { linkPurchaseMoves } from '/workspace/Warsha/supplierlinks.js';
import { rangeReport } from '/workspace/Warsha/reports.js';

const P = (id, sup, a, d) => ({ id, supplierId: sup, amount: a, date: d, currency: 'EGP', lines: [] });
const purchases = [P('pu1', 's1', 400, '2026-12-01'), P('pu2', 's1', 600, '2026-12-02'), P('pu3', 's1', 400, '2026-12-03')];
const moves = [
  { id: 'm1', supplierId: 's1', amount: 600, date: '2026-12-02', kind: 'purchase' },
  { id: 'm2', supplierId: 's1', amount: 400, date: '2026-12-03', kind: 'purchase' },
  { id: 'pay1', supplierId: 's1', amount: 400, date: '2026-12-01', kind: 'payment' }
];
const docs = (mv) => ({ baseCurrency: 'EGP', purchases, supplierMoves: mv, invoices: [], orders: [], payments: [], expenses: [], returns: [] });
const range = { from: '2026-12-01', to: '2026-12-31' };

const before = rangeReport(range, docs(moves));
const r = linkPurchaseMoves(moves, purchases);
const linked = moves.map((m) => { const l = r.links.find((x) => x.moveId === m.id); return l ? { ...m, purchaseId: l.purchaseId } : m; });
const after = rangeReport(range, docs(linked));
const second = linkPurchaseMoves(linked, purchases);

console.log(JSON.stringify({
  before: { total: before.purchasesTotal, orphans: before.purchasesOrphans, paid: before.supplierPaid },
  links: r.links,
  ambiguous: r.ambiguous.length,
  after: { total: after.purchasesTotal, orphans: after.purchasesOrphans, paid: after.supplierPaid },
  rerun: { links: second.links.length, ambiguous: second.ambiguous.length }
}, null, 1));
