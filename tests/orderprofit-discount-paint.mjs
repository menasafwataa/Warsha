// ربح الأمر: الخصم والدهان والريميك مايغيبوش عن التكلفة.
//  ١) الخصم المحفوظ على الأمر (discount/discountAmount) بيتخصم من البيع.
//  ٢) لو الأمر عليه دفعة دهان بفاتورتها، بند الدهان بالمتر بيتشال (مايتحسبش مرتين).
import assert from 'node:assert/strict';
import { orderProfit } from '../orderprofit.js';
import { computeOrder } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const S = {
  ...DEFAULT_SETTINGS,
  accessories: { ...(DEFAULT_SETTINGS.accessories || {}), 'كاوتش': { ...((DEFAULT_SETTINGS.accessories || {})['كاوتش'] || {}), kgPerM: 0.15 } },
  profileSystems: { p1: { name: 'قطاع', pricePerM: 100, widthMm: 60, frameMm: 60, sashMm: 45, depthMm: 60, weights: { frame: 1, sash: 0.8, interlock: 0.8 }, barLengthMm: 6000 } },
  pricing: { ...(DEFAULT_SETTINGS.pricing || {}), wastePct: 0 },
  labour: { fabricationPerM2: 100, installPerM2: 50, paintPerM2: 10 },
  glass: { g1: { name: 'زجاج', pricePerM2: 200 } },
  bar: { lengthMm: 6000, kerfMm: 4, endTrimMm: 10, minOffcutMm: 300 }
};
const unit = { id: 'u1', system: 'sliding', widthCm: 200, heightCm: 100, count: 1, leaves: 2, profileSystem: 'p1', glass: 'g1', sashes: 1, color: 'أبيض' };
const order = { id: 'o1', date: '2026-12-02', material: 'aluminium', units: [unit], extras: [], pricePerM2: 1000, priceByType: {}, total: 4320 };

t('الخصم المحفوظ على الأمر بيتخصم من البيع', () => {
  const plain = orderProfit({ order, settings: S });
  const withDisc = orderProfit({
    order: { ...order, discount: { type: 'amount', value: 500, amount: 500 }, discountAmount: 500 },
    settings: S
  });
  assert.equal(withDisc.sale, Math.round((plain.sale - 500) * 100) / 100);
  assert.equal(withDisc.profit, Math.round((plain.profit - 500) * 100) / 100);
});

t('خصم بالنسبة بيتحسب على الإجمالي', () => {
  const r = orderProfit({ order: { ...order, discount: { type: 'pct', value: 10 } }, settings: S });
  const plain = orderProfit({ order, settings: S });
  assert.equal(r.sale, Math.round(plain.sale * 0.9 * 100) / 100);
});

t('الدهان مرة واحدة: الدفعة بتحل مكان بند الدهان بالمتر', () => {
  const c = computeOrder(order, S);
  const paintPerM2 = c.cost.labourParts.paint;
  assert.ok(paintPerM2 > 0);
  const batch = { id: 'b1', orderId: 'o1', date: '2026-12-03', pricePerBar: 40, lines: [{ profileSystem: 'p1', role: 'frame', bars: 4, barLengthMm: 6000 }] };
  const r = orderProfit({ order, settings: S, paintingBatches: [batch] });
  assert.equal(r.paintingBatches, 160);
  assert.equal(r.paintLabourDropped, paintPerM2);
  const plain = orderProfit({ order, settings: S });
  assert.equal(r.costTotal, Math.round((plain.costTotal + 160 - paintPerM2) * 100) / 100);
  assert.match(r.paintNote, /مرتين/);
});

t('من غير دفعة دهان: بند الدهان بالمتر بيفضل زي ما هو', () => {
  const r = orderProfit({ order, settings: S });
  assert.equal(r.paintLabourDropped, 0);
  assert.equal(r.paintNote, '');
});

t('دفعة سعرها مش متسجل: التكلفة مش معروفة مش صفر', () => {
  const batch = { id: 'b2', orderId: 'o1', date: '2026-12-03', pricePerBar: null, pricePerKg: null, lines: [{ profileSystem: 'p1', role: 'frame', bars: 4 }] };
  const r = orderProfit({ order, settings: S, paintingBatches: [batch] });
  assert.equal(r.costTotal, null);
  assert.equal(r.known, false);
});

console.log(`\n${pass} اختبار ناجح (خصم ودهان ربح الأمر)`);
