import { cloneSettings } from '/workspace/Warsha/settings.js';
import { computeOrder } from '/workspace/Warsha/model.js';

const S = cloneSettings();
const u = { id: 'u1', system: 'sliding', widthCm: 100, heightCm: 100, count: 1, profileSystem: 'ref', color: 'أبيض', glass: 'سنجل 6', calc: 'pieces' };
const c = computeOrder({ id: 'o', date: '2026-11-05', customerId: 'c1', customer: {}, units: [u], extras: [], pricePerM2: 1000, priceByType: {} }, S);
console.log('area', c.areaM2);
console.log('cut', JSON.stringify(c.cut && { rows: (c.cut.rows || []).length, wasteMm: c.cut.wasteMm, reusableMm: c.cut.reusableMm, bars: (c.cut.bars || []).length }));
console.log('cost parts', JSON.stringify((c.cost.profilesCost || []).map((p) => ({ n: p.name, m: p.meters, used: p.usedMeters, scrap: p.scrapMeters, ch: p.chargeMeters, bars: p.bars, cost: p.cost }))));
console.log('items', JSON.stringify((c.items || []).map((i) => ({ n: i.name, w: i.widthCm, h: i.heightCm, pieces: (i.pieces || []).length }))).slice(0, 300));
console.log('piece list', JSON.stringify(((c.items || [])[0] || {}).pieces || []).slice(0, 600));
