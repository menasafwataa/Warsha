// اختبارات الريميك
import assert from 'node:assert/strict';
import { DEFAULT_REMAKE_REASONS, remakeReasons, remakeRecord, remakeCost, remakesOf, orderRemakeSummary, remakeReport } from '../remake.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('أسباب جاهزة قابلة للتعديل', () => {
  assert.ok(DEFAULT_REMAKE_REASONS.length >= 5);
  assert.deepEqual(remakeReasons({}), DEFAULT_REMAKE_REASONS);
  assert.deepEqual(remakeReasons({ remakeReasons: ['سبب الورشة'] }), ['سبب الورشة']);
});

t('مستند ريميك ببنوده', () => {
  const r = remakeRecord({ orderId: 'o1', date: '2026-12-12', lines: [
    { name: 'ضلفة شباك', wCm: 60, hCm: 120, qty: 1, reason: 'غلط قص', cost: 250 }
  ], note: 'اتقصت أقصر بـ ٢ سم', by: 'علي' });
  assert.equal(r.orderId, 'o1');
  assert.equal(r.lines.length, 1);
  assert.equal(r.lines[0].cost, 250);
  assert.equal(r.by, 'علي');
});

t('العدد الافتراضي واحد', () => {
  const r = remakeRecord({ orderId: 'o1', lines: [{ name: 'x' }] });
  assert.equal(r.lines[0].qty, 1);
});

t('التكلفة مجموع البنود', () => {
  const r = remakeRecord({ orderId: 'o1', lines: [{ name: 'a', cost: 100 }, { name: 'b', cost: 150.5 }] });
  assert.equal(remakeCost(r).total, 250.5);
  assert.equal(remakeCost(r).pieces, 2);
});

t('بند من غير تكلفة بيخلي الإجمالي مش معروف مش مجموع اللي معروف', () => {
  const r = remakeRecord({ orderId: 'o1', lines: [{ name: 'a', cost: 100 }, { name: 'b' }] });
  assert.equal(remakeCost(r).total, null);
  assert.equal(remakeCost(r).knownTotal, 100);
  assert.equal(remakeCost(r).missing, 1);
});

t('مستند من غير تكاليف = مش متسجل', () => {
  const r = remakeRecord({ orderId: 'o1', lines: [{ name: 'a' }] });
  assert.equal(remakeCost(r).total, null);
});

const list = [
  remakeRecord({ orderId: 'o1', date: '2026-12-10', lines: [{ name: 'a', qty: 2, reason: 'غلط قص', cost: 200 }] }),
  remakeRecord({ orderId: 'o1', date: '2026-12-12', lines: [{ name: 'b', qty: 1, reason: 'تلف خامة', cost: 300 }] }),
  remakeRecord({ orderId: 'o2', date: '2026-12-11', lines: [{ name: 'c', qty: 1, reason: 'غلط قص', cost: 100 }] })
];

t('ريميك الأمر بس', () => {
  assert.equal(remakesOf('o1', list).length, 2);
  assert.equal(remakesOf('o1', list)[0].date, '2026-12-12'); // الأحدث الأول
});

t('ملخص ريميك الأمر', () => {
  const s = orderRemakeSummary('o1', list);
  assert.equal(s.count, 2);
  assert.equal(s.pieces, 3);
  assert.equal(s.cost, 500);
  assert.equal(s.reasons[0].reason, 'غلط قص');
  assert.equal(s.reasons[0].qty, 2);
});

t('أمر من غير ريميك', () => {
  const s = orderRemakeSummary('o9', list);
  assert.equal(s.count, 0);
  assert.equal(s.cost, 0);
});

t('تقرير شامل بالأمر والسبب', () => {
  const rep = remakeReport(list, { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(rep.documents, 3);
  assert.equal(rep.totals.cost, 600);
  assert.equal(rep.totals.pieces, 4);
  assert.equal(rep.byOrder[0].orderId, 'o1');
  assert.equal(rep.byOrder[0].cost, 500);
  const قص = rep.byReason.find((r) => r.reason === 'غلط قص');
  assert.equal(قص.cost, 300);
});

t('التقرير بيحترم الفترة', () => {
  const rep = remakeReport(list, { from: '2026-12-12', to: '2026-12-12' });
  assert.equal(rep.documents, 1);
  assert.equal(rep.totals.cost, 300);
});

console.log(`\n✓ ${pass} اختبار ناجح (ريميك)`);
