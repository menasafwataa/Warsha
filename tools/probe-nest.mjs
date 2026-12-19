import { cloneSettings } from '/workspace/Warsha/settings.js';
import { computeOrder } from '/workspace/Warsha/model.js';
import { nestItemsBy, totalWaste, consumedMm } from '/workspace/Warsha/nesting.js';
import { buildAny } from '/workspace/Warsha/cost.js';

const S = cloneSettings();
const u = { id: 'u1', system: 'sliding', widthCm: 100, heightCm: 100, count: 1, profileSystem: 'ref', color: 'أبيض', glass: 'سنجل 6', calc: 'pieces' };
const c = computeOrder({ id: 'o', date: '2026-11-05', customerId: 'c1', customer: {}, units: [u], extras: [], pricePerM2: 1000, priceByType: {} }, S);
console.log('cost', c.cost.total, 'alu', c.cost.aluminium);
console.log('waste', JSON.stringify(c.cost.waste));

const built = buildAny({ ...u, widthCm: 100, heightCm: 100 }, S);
const items = [{ profileSystem: { id: 'ref' }, color: 'أبيض', pieces: built.pieces, name: 'شباك' }];
const bars = { lengthMm: 6000, kerfMm: 4, endTrimMm: 10, minOffcutMm: 500 };
const groups = nestItemsBy(items, () => bars, {});
console.log('groups', groups.length, groups.map((g) => ({ role: g.role, bars: g.barCount, used: g.usedMm, cut: g.cutMm, reus: g.reusableMm })));
const t = totalWaste(groups);
console.log('total', JSON.stringify(t));
console.log('charge', JSON.stringify(consumedMm(t)));
