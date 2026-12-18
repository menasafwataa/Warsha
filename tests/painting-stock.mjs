// بند ٥٣: المرسل للدهان يطلع من المخزون، المقبول يفضل خارج، والمرفوض يرجع + خسارة في الهالك
import assert from 'node:assert/strict';
import { paintingBatch, paintingReturn, paintingMovements, paintingScrap } from '../painting.js';
import { stockBalances } from '../stock.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const batch = paintingBatch({
  date: '2026-12-05', pricePerBar: 40,
  lines: [{ profileSystem: 'ps1', role: 'frame', color: 'أبيض', bars: 10, barLengthMm: 6000 }]
});
const ret = paintingReturn({ batchId: batch.id, date: '2026-12-09', lines: [{ profileSystem: 'ps1', role: 'frame', color: 'أبيض', accepted: 7, rejected: 3 }] });
const moves = paintingMovements(batch, [ret]);

t('المرسل بيطلع من المخزون بمستند صرف', () => {
  const outs = moves.filter((m) => m.kind === 'issue');
  assert.equal(outs.length, 1);
  assert.equal(outs[0].bars, 10);
  assert.equal(outs[0].ref, batch.id);
});

t('المقبول مفيش له توريد (بيفضل خارج)', () => {
  const ins = moves.filter((m) => m.kind === 'delivery');
  assert.equal(ins.length, 1);
  assert.equal(ins[0].bars, 3, 'التوريد للمرفوض بس');
  assert.notEqual(ins[0].bars, 7);
});

t('المرفوض بيرجع المخزون ويتسجل هالك بقيمته', () => {
  const ins = moves.filter((m) => m.kind === 'delivery');
  assert.equal(ins[0].reason.includes('مرفوض'), true);
  const scrap = moves.filter((m) => m.kind === 'scrap');
  assert.equal(scrap.length, 1);
  assert.equal(scrap[0].bars, 3);
  assert.equal(scrap[0].value, 120, '٣ أعواد × ٤٠');
});

t('الرصيد: خرج ١٠ ورجع ٣ = ناقص ٧', () => {
  const deliveries = [{ kind: 'delivery', profileSystem: 'ps1', role: 'frame', color: 'أبيض', bars: 20, date: '2026-12-01' }];
  const issues = [{ lines: moves.filter((m) => m.kind === 'issue').map((m) => ({ profileSystem: m.profileSystem, role: m.role, color: m.color, bars: m.bars })) }];
  const rets = [{ kind: 'delivery', profileSystem: 'ps1', role: 'frame', color: 'أبيض', bars: 3 }];
  const b = stockBalances({ deliveries: [...deliveries, ...rets], issues }).rows || stockBalances({ deliveries: [...deliveries, ...rets], issues });
  const row = (Array.isArray(b) ? b : b.rows || []).find((r) => r.profileSystem === 'ps1');
  assert.equal(row.barsLeft, 13, '٢٠ + ٣ − ١٠');
});

t('سعر مش متسجل = القيمة مش معروفة، مش صفر', () => {
  const b2 = paintingBatch({ date: '2026-12-05', lines: [{ profileSystem: 'ps1', role: 'frame', color: 'أبيض', bars: 4 }] });
  const r2 = paintingReturn({ batchId: b2.id, date: '2026-12-06', lines: [{ profileSystem: 'ps1', role: 'frame', color: 'أبيض', accepted: 1, rejected: 3 }] });
  const s = paintingScrap([b2], [r2]);
  assert.equal(s.bars, 3);
  assert.equal(s.value, null);
  assert.equal(s.missingPrice, 1);
});

t('ملخّص هالك الدهان في الفترة', () => {
  const s = paintingScrap([batch], [ret], { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(s.bars, 3);
  assert.equal(s.value, 120);
  const outside = paintingScrap([batch], [ret], { from: '2027-01-01', to: '2027-01-31' });
  assert.equal(outside.bars, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (الدهان والمخزون)`);
