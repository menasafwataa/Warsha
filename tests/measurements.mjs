import assert from 'node:assert/strict';
import { measurementsFromOrder, measurementsOf, lastMeasurements, suggestOpenings, measurementsSummary, changedFromLast } from '../measurements.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const order = { id: 'o1', customerId: 'c1', date: '2026-12-01', items: [
  { name: 'شباك', widthCm: 200, heightCm: 150, qty: 2, color: 'أبيض' },
  { name: 'باب', widthCm: 100, heightCm: 220, qty: 1 }
] };

t('مقاسات الأمر بتتحفظ ببنودها', () => {
  const m = measurementsFromOrder(order);
  assert.equal(m.customerId, 'c1');
  assert.equal(m.openings.length, 2);
  assert.equal(m.openings[0].wCm, 200);
  assert.equal(m.openings[0].qty, 2);
});

t('بند من غير مقاس بيتشال', () => {
  const m = measurementsFromOrder({ id: 'o2', customerId: 'c1', items: [{ name: 'x' }] });
  assert.equal(m.openings.length, 0);
});

const list = [
  measurementsFromOrder(order),
  measurementsFromOrder({ id: 'o0', customerId: 'c1', date: '2026-01-01', items: [{ name: 'شباك', widthCm: 120, heightCm: 120, qty: 1 }] }),
  measurementsFromOrder({ id: 'o9', customerId: 'c2', date: '2026-12-05', items: [{ name: 'شيش', widthCm: 100, heightCm: 100, qty: 1 }] })
];

t('مقاسات العميل مرتبة بالأحدث', () => {
  assert.equal(measurementsOf('c1', list).length, 2);
  assert.equal(lastMeasurements('c1', list).orderId, 'o1');
});

t('عميل تاني مايتلخبطش', () => {
  assert.equal(lastMeasurements('c2', list).orderId, 'o9');
  assert.equal(lastMeasurements('c3', list), null);
});

t('الاقتراح بيجيب آخر مقاسات ويعلّم المتكرر', () => {
  const s = suggestOpenings('c1', list);
  assert.equal(s.openings.length, 2);
  assert.match(s.note, /آخر مقاسات/);
  const win = s.openings.find((o) => o.name === 'شباك');
  assert.equal(win.timesUsed, 1); // المقاس ده اتقال مرة (المقاس التاني مختلف)
});

t('ملخص المقاسات', () => {
  const m = measurementsFromOrder(order);
  assert.match(measurementsSummary(m), /م²/);
  assert.equal(measurementsSummary({ openings: [] }), 'مفيش مقاسات');
});

t('معرفة إن العميل زوّد فتحة', () => {
  const next = { id: 'o5', customerId: 'c1', date: '2026-12-10', items: [
    { name: 'شباك', widthCm: 200, heightCm: 150, qty: 2 },
    { name: 'باب', widthCm: 100, heightCm: 220, qty: 1 },
    { name: 'شيش', widthCm: 120, heightCm: 120, qty: 1 }
  ] };
  const d = changedFromLast('c1', next, list);
  assert.equal(d.changed, true);
  assert.equal(d.added.length, 1);
  assert.equal(d.removed.length, 0);
});

t('نفس المقاسات = مفيش تغيير', () => {
  const d = changedFromLast('c1', order, list);
  assert.equal(d.changed, false);
});

console.log(`\n✓ ${pass} اختبار ناجح (مقاسات العميل)`);
