// أجور الصنايعية في التكلفة: مرة واحدة، وفي مكانها الصح.
//  ١) أجور مربوطة بأمر شغل → تكلفة الأمر (والربح بينقص بقيمتها).
//  ٢) أجور مش مربوطة → مصاريف الورشة.
//  ٣) تقرير الفترة: الاستحقاق بس هو التكلفة (الدفعات والسلف حركة خزنة)،
//     والاستحقاق المربوط بأمر داخل في تكلفة الأمر فمايتحسبش تاني.
import assert from 'node:assert/strict';
import { orderProfit, orderWagesOf } from '../orderprofit.js';
import { computeOrder } from '../model.js';
import { rangeReport } from '../reports.js';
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
  bar: { lengthMm: 6000, kerfMm: 4, endTrimMm: 10, minOffcutMm: 300 },
  wageTypes: [{ key: 'daily', name: 'يومية', calc: 'per_day' }],
  expenseTypes: [{ key: 'wages', name: 'أجور عمال' }]
};
const unit = { id: 'u1', system: 'sliding', widthCm: 200, heightCm: 100, count: 1, leaves: 2, profileSystem: 'p1', glass: 'g1', sashes: 1, color: 'أبيض' };
const order = { id: 'o1', date: '2026-12-02', material: 'aluminium', units: [unit], extras: [], pricePerM2: 1000, priceByType: {}, total: 20000 };
const wages = [{ id: 'wg1', workerId: 'w1', workerName: 'علي', kind: 'due', amount: 500, orderId: 'o1', date: '2026-12-05' }];

const base = orderProfit({ order, settings: S });
const withWages = orderProfit({ order, settings: S, wageEntries: wages });

t('أجور الأمر بتوصل لحساب التكلفة', () => {
  assert.equal(withWages.wages, 500);
  assert.equal(withWages.costTotal, Math.round((base.costTotal + 500) * 100) / 100);
});

t('ربح الأمر بينقص بقيمة الأجور بالحرف', () => {
  assert.equal(withWages.profit, Math.round((base.profit - 500) * 100) / 100);
});

t('أجور أمر تاني أو دفعة مش استحقاق مابتلمسش الأمر', () => {
  const other = [
    { id: 'wg2', workerId: 'w1', kind: 'due', amount: 900, orderId: 'o2', date: '2026-12-05' },
    { id: 'wg3', workerId: 'w1', kind: 'payment', amount: 700, orderId: 'o1', date: '2026-12-06' },
    { id: 'wg4', workerId: 'w1', kind: 'advance', amount: 300, orderId: 'o1', date: '2026-12-06' }
  ];
  const r = orderProfit({ order, settings: S, wageEntries: other });
  assert.equal(r.profit, base.profit);
});

t('أجور محفوظة على الأمر + نفس الحركة في السجل مايتحسبوش مرتين', () => {
  const merged = orderWagesOf({ ...order, wages: [{ id: 'wg1', amount: 500 }] }, wages, S);
  assert.equal(merged.length, 1);
  const r = orderProfit({ order: { ...order, wages: [{ id: 'wg1', amount: 500 }] }, settings: S, wageEntries: wages });
  assert.equal(r.wages, 500);
});

t('حساب الأمر نفسه بيدخل فيه الأجور لما تتمرر', () => {
  const c = computeOrder({ ...order, wages }, S);
  const c0 = computeOrder(order, S);
  assert.equal(c.cost.total, Math.round((c0.cost.total + 500) * 100) / 100);
});

t('تقرير الفترة: الاستحقاق غير المربوط بس + مفيش دوبل مع الدفعات', () => {
  const docs = {
    invoices: [], payments: [], returns: [], purchases: [], supplierMoves: [],
    orders: [], expenses: [],
    wages: [
      { id: 'a', kind: 'due', amount: 300, date: '2026-12-01', orderId: null },
      { id: 'b', kind: 'payment', amount: 300, date: '2026-12-02', orderId: null },
      { id: 'c', kind: 'advance', amount: 100, date: '2026-12-03', orderId: null },
      { id: 'd', kind: 'due', amount: 500, date: '2026-12-04', orderId: 'o1' }
    ]
  };
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs);
  assert.equal(r.wages, 300);
  assert.equal(r.expenses, 300);
});

console.log(`\n${pass} اختبار ناجح (أجور الصنايعية في التكلفة)`);
