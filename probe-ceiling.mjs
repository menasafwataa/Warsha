import { DEFAULT_SETTINGS, cloneSettings } from './settings.js';
import { computeOrder } from './model.js';
const base = cloneSettings(DEFAULT_SETTINGS);
base.profileChoicesConfirmed = true;
const draft = {
  id: 'o1', material: 'ceiling', date: '2026-12-25', customerId: 'c1',
  units: [{ id: 'u1', system: 'ceiling', kind: 'ceiling', widthCm: '300', heightCm: '300', count: '1', calc: 'pieces', tier: 'base', accessories: [{ key: 'شبك_سقف', qty: 9 }, { key: 'علاقة_سقف', qty: 20 }, { key: 'زاوية_سقف', qty: 12 }, { key: 'مسامير_سقف', qty: 60 }, { key: 'مجد', qty: 18 }, { key: 'معجون', qty: 3 }, { key: 'شريط_جبس', qty: 1 }] }],
  extras: [], lines: []
};
const withPrices = computeOrder(draft, base);
const zero = cloneSettings(base);
for (const k of ['شبك_سقف','علاقة_سقف','زاوية_سقف','مسامير_سقف','مجد','معجون','شريط_جبس']) zero.accessories[k] = { ...zero.accessories[k], price: null };
const without = computeOrder(draft, zero);
const pick = (c) => ({ cost: c.cost && c.cost.total, missing: (c.cost && c.cost.missing || []).slice(0, 4), acc: ((c.cost && c.cost.accLines) || []).map(a => `${a.name}: ${a.qty} × ${a.unit} = ${a.cost}`).slice(0, 8) });
console.log(JSON.stringify({ withPrices: pick(withPrices), withoutPrices: pick(without), delta: (withPrices.cost && withPrices.cost.total || 0) - (without.cost && without.cost.total || 0) }, null, 1).slice(0, 1600));
