import { maintenancePartsIssue } from './maintenance-invoice.js';
import { newCatalogItem, accessoryIssueCost } from './accessories.js';
import { maintenanceTotals } from './model.js';

const item = newCatalogItem({ name: 'مفصلة', code: 'HF-01', unit: 'قطعة', price: 25, stock: 10, category: 'hinges' });
console.log('item', JSON.stringify(item).slice(0, 200));
const settings = { accessories: [item] };
const m = { id: 'mt1', labor: 500, parts: [{ name: 'مفصلة', qty: 2, price: 100, itemId: item.id }] };
const t = maintenanceTotals(m);
console.log('totals parts', JSON.stringify(t.parts));
const docs = { accessories: [item], accessoryIssues: [], accessoryPurchases: [] };
try {
  const r = maintenancePartsIssue({ maintenance: { id: m.id, parts: t.parts }, date: '2026-12-26', docs, labels: { label: 'صيانة', note: 'x' } });
  console.log('issue?', !!r.issue, 'cost', r.partsCost, 'known', r.partsCostKnown, 'linked', r.linkedCount);
  if (r.issue) console.log('issue lines', JSON.stringify(r.issue.lines).slice(0, 200));
} catch (e) {
  console.log('ERR', e.message);
}
