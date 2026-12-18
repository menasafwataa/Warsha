// اختبارات الدهان: إرسال ورجوع وتكلفة
import assert from 'node:assert/strict';
import { PAINT_STATUS, paintingBatch, paintingReturn, batchProgress, batchCost, paintingSummary, paintingMovements } from '../painting.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const mk = () => paintingBatch({
  supplierId: 'sup-paint', date: '2026-12-01', dueDate: '2026-12-08', pricePerBar: 60,
  lines: [
    { profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 10 },
    { profileSystem: 'mac', role: 'sash', color: 'أبيض', bars: 4 }
  ]
});

t('دفعة جديدة بحالة عند الدهان', () => {
  const b = mk();
  assert.equal(b.lines.length, 2);
  assert.equal(batchProgress(b, []).statusName, PAINT_STATUS.sent);
});

t('بند بكمية صفر بيتشال', () => {
  const b = paintingBatch({ lines: [{ profileSystem: 'mac', role: 'frame', bars: 0 }] });
  assert.equal(b.lines.length, 0);
});

t('رجوع جزئي: الباقي عند الدهان', () => {
  const b = mk();
  const r = paintingReturn({ batchId: b.id, date: '2026-12-06', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 6, rejected: 1 }] });
  const p = batchProgress(b, [r]);
  assert.equal(p.sent, 14);
  assert.equal(p.accepted, 6);
  assert.equal(p.rejected, 1);
  assert.equal(p.pending, 7);
  assert.equal(p.status, 'partial');
});

t('رجوع كامل بيقفل الدفعة', () => {
  const b = mk();
  const r = paintingReturn({ batchId: b.id, lines: [
    { profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 10 },
    { profileSystem: 'mac', role: 'sash', color: 'أبيض', accepted: 4 }
  ] });
  const p = batchProgress(b, [r]);
  assert.equal(p.pending, 0);
  assert.equal(p.status, 'done');
});

t('التكلفة على المقبول بس', () => {
  const b = mk();
  const r = paintingReturn({ batchId: b.id, lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 10 }] });
  const c = batchCost(b, [r]);
  assert.equal(c.amount, 600); // ١٠ × ٦٠
  assert.equal(c.basis, 'بالعود');
});

t('المرفوض بيتحسب لو متفق عليه', () => {
  const b = mk(); b.chargeRejects = true;
  const r = paintingReturn({ batchId: b.id, lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 10, rejected: 2 }] });
  assert.equal(batchCost(b, [r]).amount, 720);
});

t('سعر مش متسجل مايتخترعش', () => {
  const b = paintingBatch({ lines: [{ profileSystem: 'mac', role: 'frame', bars: 5 }] });
  const r = paintingReturn({ batchId: b.id, lines: [{ profileSystem: 'mac', role: 'frame', accepted: 5 }] });
  assert.equal(batchCost(b, [r]).amount, null);
});

t('التكلفة بالكيلو لو مسجلة', () => {
  const b = paintingBatch({ pricePerKg: 20, lines: [{ profileSystem: 'mac', role: 'frame', bars: 10 }] });
  b.kgPerBar = 9;
  const r = paintingReturn({ batchId: b.id, lines: [{ profileSystem: 'mac', role: 'frame', accepted: 10 }] });
  assert.equal(batchCost(b, [r]).amount, 1800);
});

t('رجوع لدفعة تانية مايتحسبش', () => {
  const b = mk();
  const other = paintingReturn({ batchId: 'pnt-other', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 5 }] });
  assert.equal(batchProgress(b, [other]).accepted, 0);
});

t('ملخص الدفعات', () => {
  const a = mk(); const c = mk();
  const r = paintingReturn({ batchId: a.id, lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 10 }] });
  const s = paintingSummary([a, c], [r]);
  assert.equal(s.rows.length, 2);
  assert.equal(s.totals.sent, 28);
  assert.equal(s.totals.accepted, 10);
  assert.equal(s.totals.cost, 600);
  assert.equal(s.open, 2);
});

t('حركات المخزون: خروج، والمرفوض بس هو اللي بيرجع (بند ٥٣)', () => {
  const b = mk();
  const r = paintingReturn({ batchId: b.id, date: '2026-12-06', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 8, rejected: 2 }] });
  const mv = paintingMovements(b, [r]);
  const out = mv.filter((m) => m.direction === 'out');
  const back = mv.filter((m) => m.direction === 'in');
  assert.equal(out.length, 2);
  assert.equal(out.reduce((a, m) => a + m.bars, 0), 14);
  assert.equal(back.length, 1);
  assert.equal(back[0].bars, 2, 'المرفوض هو اللي بيرجع، والمقبول بيفضل خارج');
  const scrap = mv.filter((m) => m.kind === 'scrap');
  assert.equal(scrap.length, 1);
  assert.equal(scrap[0].bars, 2);
  assert.equal(scrap[0].value, 120, '٢ عود × ٦٠ — خسارة مادة في الهالك');
});


// دفعة سعرها مش متسجل: إجمالي الدهان «مش معروف» مش مجموع اللي معروف بس
t('دفعة من غير سعر تخلي إجمالي الدهان مش معروف', () => {
  const priced = paintingBatch({ supplierId: 'sup', date: '2026-12-01', pricePerBar: 20,
    lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 10, barLengthMm: 6000 }] });
  const unpriced = paintingBatch({ supplierId: 'sup', date: '2026-12-02',
    lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 5, barLengthMm: 6000 }] });
  const returns = [
    paintingReturn({ batchId: priced.id, lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 10 }] }),
    paintingReturn({ batchId: unpriced.id, lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', accepted: 5 }] })
  ];
  const sum = paintingSummary([priced, unpriced], returns);
  assert.equal(sum.totals.cost, null, 'الإجمالي لازم يبقى مش معروف');
  assert.equal(sum.totals.missingCost, 1);
  assert.equal(sum.totals.knownCost, 200);
  assert.equal(paintingSummary([priced], returns).totals.cost, 200);
});

console.log(`\n✓ ${pass} اختبار ناجح (دهان)`);
