// اختبارات المندوبين والعمولات
import assert from 'node:assert/strict';
import { repsOf, repById, commissionOf, assignRep, commissionReport, repRecord } from '../reps.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const settings = { reps: [
  { id: 'r1', name: 'منى', ratePct: 5 },
  { id: 'r2', name: 'كريم', ratePct: 2, flat: 100 }
] };

t('المندوبين من الإعدادات', () => {
  const reps = repsOf(settings);
  assert.equal(reps.length, 2);
  assert.equal(repById(settings, 'r2').flat, 100);
  assert.equal(repById(settings, 'r9'), null);
});

t('مندوب من غير اسم بيتشال', () => {
  assert.equal(repsOf({ reps: [{ id: 'x', name: '' }] }).length, 0);
});

t('عمولة نسبة', () => {
  assert.equal(commissionOf({ amount: 1000 }, { ratePct: 5, flat: 0 }).amount, 50);
});

t('عمولة نسبة + ثابت', () => {
  assert.equal(commissionOf({ amount: 1000 }, { ratePct: 2, flat: 100 }).amount, 120);
});

t('دفعة من غير مندوب مفيش عمولة', () => {
  assert.equal(commissionOf({ amount: 500 }, null).amount, null);
});

t('نسبة الدفعة لمندوب', () => {
  const p = assignRep({ id: 'p1', amount: 500 }, 'r1');
  assert.equal(p.repId, 'r1');
});

const payments = [
  { id: 'p1', date: '2026-12-01', amount: 1000, repId: 'r1' },
  { id: 'p2', date: '2026-12-05', amount: 2000, repId: 'r1' },
  { id: 'p3', date: '2026-12-06', amount: 500, repId: 'r2' },
  { id: 'p4', date: '2026-12-07', amount: 800 },
  { id: 'p5', date: '2026-11-01', amount: 999, repId: 'r1' }
];

t('تقرير العمولات', () => {
  const rep = commissionReport(payments, settings, { from: '2026-12-01', to: '2026-12-31' });
  const m = rep.rows.find((r) => r.repId === 'r1');
  assert.equal(m.payments, 2);
  assert.equal(m.collected, 3000);
  assert.equal(m.commission, 150);
  const k = rep.rows.find((r) => r.repId === 'r2');
  assert.equal(k.commission, 110); // ٥٠٠×٢٪ + ١٠٠
});

t('الإجماليات والدفعات المش منسوبة', () => {
  const rep = commissionReport(payments, settings, { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(rep.totals.collected, 3500);
  assert.equal(rep.totals.commission, 260);
  assert.equal(rep.totals.unassignedPayments, 1);
  assert.equal(rep.totals.unassignedAmount, 800);
});

t('الفترة بتحترم', () => {
  const rep = commissionReport(payments, settings, { from: '2026-11-01', to: '2026-11-30' });
  assert.equal(rep.totals.collected, 999);
  assert.equal(rep.totals.commission, 49.95);
});

t('مندوب مش في الجدول بيتحسب غير منسوب', () => {
  const rep = commissionReport([{ id: 'p9', date: '2026-12-01', amount: 100, repId: 'ghost' }], settings, {});
  assert.equal(rep.totals.unassignedPayments, 1);
});

t('مندوب جديد', () => {
  const r = repRecord({ name: ' هدى ', ratePct: 3 });
  assert.equal(r.name, 'هدى');
  assert.equal(r.ratePct, 3);
  assert.ok(r.id.startsWith('rep-'));
});

t('صافي الورشة بعد العمولة', () => {
  const rep = commissionReport(payments, settings, { from: '2026-12-01', to: '2026-12-31' });
  const m = rep.rows.find((r) => r.repId === 'r1');
  assert.equal(m.netToWorkshop, 2850);
});

console.log(`\n✓ ${pass} اختبار ناجح (مندوبين وعمولات)`);
// دفعة نسبة عمولتها مش متسجلة: العمولة «مش معروفة» مش مجموع اللي معروف بس
t('عمولة مندوب بلا نسبة = مش معروفة، والإجمالي كمان', () => {
  const S = { reps: [{ id: 'r1', name: 'منير', ratePct: 2 }, { id: 'r2', name: 'بلا نسبة' }] };
  const pays = [
    { id: 'p1', date: '2026-12-01', amount: 1000, repId: 'r1' },
    { id: 'p2', date: '2026-12-02', amount: 500, repId: 'r2' }
  ];
  const rep = commissionReport(pays, S, {});
  assert.equal(rep.rows.find((r) => r.repId === 'r1').commission, 20);
  assert.equal(rep.rows.find((r) => r.repId === 'r2').commission, null);
  assert.equal(rep.totals.commission, null);
  // ونسبة صفر مكتوبة بإيد تفضل صفر مسجّل، مش «مش معروفة»
  const zero = commissionReport([{ id: 'p3', date: '2026-12-03', amount: 1000, repId: 'r3' }], { reps: [{ id: 'r3', name: 'صفر', ratePct: 0 }] }, {});
  assert.equal(zero.rows[0].commission, 0);
});

