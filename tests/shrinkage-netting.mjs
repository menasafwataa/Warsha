import assert from 'node:assert/strict';
import { rangeReport } from '../reports.js';
const inv = { id: 'i1', date: '2026-12-05', total: 1000, itemsTotal: 1000, extrasTotal: 0, lines: [], currency: 'EGP' };
const base = {
  baseCurrency: 'EGP', invoices: [inv], orders: [], payments: [], expenses: [], returns: [], purchases: [], supplierMoves: [],
  deliveries: [{ id: 'd1', date: '2026-12-01', profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض', bars: 8, pricePerBar: 40 }],
  issues: []
};
const k = { profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض' };
const R = { from: '2026-12-01', to: '2026-12-31' };
const rep = (adjustments) => rangeReport(R, { ...base, adjustments });
const short = { id: 'a1', date: '2026-12-10', ...k, bars: -2 };
const fix = { id: 'a2', date: '2026-12-12', ...k, bars: 2 };
const onlyShort = rep([short]);
assert.equal(onlyShort.shrinkage, 80, 'عجز ٢×٤٠ = ٨٠');
assert.equal(onlyShort.cost, 80, 'العجز داخل التكلفة');
assert.equal(onlyShort.gross, 920, 'الربح ناقص ٨٠');
const corrected = rep([short, fix]);
assert.equal(corrected.shrinkage, 0, 'تصحيح العدّ بيرجّع العجز صفر');
assert.equal(corrected.cost, 0, 'التكلفة رجعت');
assert.equal(corrected.gross, 1000, 'الربح رجع');
assert.equal(corrected.shrinkageShortage, 80, 'سطر العجز لسه بيبان بالرقم اللي اتخصم');
assert.equal(corrected.shrinkageSurplus, 80, 'وسطر الزيادة بيوري القد اللي اتخصم');
const extra = rep([short, { ...fix, bars: 3 }]);
assert.equal(extra.shrinkage, 0, 'زيادة أكبر من العجز مش بتعمل تكلفة سالبة');
assert.equal(extra.gross, 1000, 'ولا ربح أكبر من المبيعات');
const onlyUp = rep([{ id: 'a3', date: '2026-12-12', ...k, bars: 2 }]);
assert.equal(onlyUp.shrinkage, 0, 'زيادة لوحدها مش ربح');
console.log('ok');
