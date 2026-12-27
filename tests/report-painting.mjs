// تكلفة الدهان في تقرير الفترة: مرة واحدة، وبتظهر كسطر
import assert from 'node:assert/strict';
import { rangeReport } from '../reports.js';
import { paintingBatch } from '../painting.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const order = { id: 'o1', date: '2026-12-05', costTotal: 400, costKnown: true };
const invoice = { id: 'inv1', date: '2026-12-06', orderId: 'o1', total: 1000, taxAmount: 0 };
const docs = (paintings) => ({
  invoices: [invoice], orders: [order], payments: [], expenses: [], returns: [],
  purchases: [], supplierMoves: [], deliveries: [], issues: [], adjustments: [],
  paintings, paintingReturns: [], settings: {}, baseCurrency: 'EGP'
});

t('دفعة دهان مش مربوطة بأمر بتزود تكلفة الفترة مرة واحدة', () => {
  const b = paintingBatch({ date: '2026-12-04', pricePerBar: 40, lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2 }] });
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs([b]));
  assert.equal(r.paintingCost, 80);
  assert.equal(r.cost, 480);
  assert.equal(r.gross, 520);
});

t('دفعة برة الفترة مش بتتحسب', () => {
  const b = paintingBatch({ date: '2026-11-20', pricePerBar: 40, lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2 }] });
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs([b]));
  assert.equal(r.paintingCost, 0);
  assert.equal(r.cost, 400);
});

t('من غير دهان الرقم زي ما هو', () => {
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs([]));
  assert.equal(r.paintingCost, 0);
  assert.equal(r.cost, 400);
});

console.log(`\n✓ ${pass} اختبار ناجح (دهان في التقرير)`);
