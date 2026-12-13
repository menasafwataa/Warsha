// اختبارات المتاح والمحجوز والناقص لكل أمر
import assert from 'node:assert/strict';
import { allocateReservations } from '../reservations.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const delivery = (bars, extra = {}) => ({
  id: `d${Math.random().toString(36).slice(2, 7)}`, kind: 'delivery',
  profileSystem: 'mac', role: 'frame', color: 'أبيض', bars, barLengthMm: 6000, totalKg: bars * 9,
  date: '2026-12-01', ...extra
});

const group = (pieces, extra = {}) => ({
  profileSystem: 'mac', label: 'MAC', code: 'M1', role: 'frame', roleName: 'حلق', color: 'أبيض',
  barLengthMm: 6000, pricePerKg: 100, pieces, ...extra
});

const reportWith = (count, cutMm = 5000) => ({
  groups: [group([{ cutMm, netMm: cutMm - 100, count }])]
});

const order = (id, date, count) => ({ id, date, label: `أمر ${id}`, report: reportWith(count) });
const reportOf = (o) => o.report;

t('أمر واحد والمخزون يكفي: محجوز كامل ومفيش ناقص', () => {
  const res = allocateReservations([order('o1', '2026-12-01', 2)], {
    reportOf, deliveries: [delivery(4)]
  });
  assert.equal(res.rows[0].need, 2);
  assert.equal(res.rows[0].reserved, 2);
  assert.equal(res.rows[0].short, 0);
  assert.equal(res.rows[0].ready, true);
});

t('أمرين والمخزون يكفي واحد: التاني ناقص', () => {
  const res = allocateReservations([order('o1', '2026-12-01', 2), order('o2', '2026-12-02', 2)], {
    reportOf, deliveries: [delivery(3)]
  });
  assert.equal(res.rows[0].reserved, 2);
  assert.equal(res.rows[1].reserved, 1);
  assert.equal(res.rows[1].short, 1);
  assert.equal(res.rows[0].ready, true);
  assert.equal(res.rows[1].ready, false);
});

t('الأقدم بياخد الأول حتى لو اتبعت متأخر في القايمة', () => {
  const res = allocateReservations([order('o2', '2026-12-05', 2), order('o1', '2026-12-01', 2)], {
    reportOf, deliveries: [delivery(2)]
  });
  assert.deepEqual(res.rows.map((r) => r.orderId), ['o1', 'o2']);
  assert.equal(res.rows[0].reserved, 2);
  assert.equal(res.rows[1].reserved, 0);
  assert.equal(res.rows[1].short, 2);
});

t('الإجماليات بتجمع صح', () => {
  const res = allocateReservations([order('o1', '2026-12-01', 2), order('o2', '2026-12-02', 3)], {
    reportOf, deliveries: [delivery(4)]
  });
  assert.equal(res.totals.need, 5);
  assert.equal(res.totals.reserved, 4);
  assert.equal(res.totals.short, 1);
  assert.equal(res.totals.ready, 1);
  assert.equal(res.totals.partial, 1);
});

t('الأمر اللي اتصرف له مخزون بيتقفل من التوزيع', () => {
  const res = allocateReservations([order('o1', '2026-12-01', 2), order('o2', '2026-12-02', 2)], {
    reportOf, deliveries: [delivery(4)], issues: [{ id: 'i1', orderId: 'o1', lines: [] }]
  });
  assert.equal(res.rows.length, 1);
  assert.equal(res.rows[0].orderId, 'o2');
  assert.equal(res.closed, 1);
});

t('مخزون صفر: كله ناقص ومحجوز صفر', () => {
  const res = allocateReservations([order('o1', '2026-12-01', 2)], { reportOf, deliveries: [] });
  assert.equal(res.rows[0].reserved, 0);
  assert.equal(res.rows[0].short, 2);
  assert.equal(res.totals.blocked, 1);
});

t('المتاح بيظهر لكل مجموعة', () => {
  const res = allocateReservations([order('o1', '2026-12-01', 2), order('o2', '2026-12-02', 2)], {
    reportOf, deliveries: [delivery(3)]
  });
  assert.equal(res.rows[0].groups[0].available, 3);
  assert.equal(res.rows[1].groups[0].available, 1);
  assert.equal(res.rows[1].groups[0].short, 1);
});

t('لون تاني مش بيتحسب من نفس الرصيد', () => {
  const white = order('o1', '2026-12-01', 2);
  const grey = { id: 'o2', date: '2026-12-02', report: { groups: [group([{ cutMm: 5000, netMm: 4900, count: 2 }], { color: 'رمادي' })] } };
  const res = allocateReservations([white, grey], { reportOf, deliveries: [delivery(2)] });
  assert.equal(res.rows[0].reserved, 2);
  assert.equal(res.rows[1].reserved, 0);
  assert.equal(res.rows[1].short, 2);
});

t('أمر من غير تقرير بيتشال من القايمة', () => {
  const res = allocateReservations([{ id: 'ox', date: '2026-12-01', report: null }], { reportOf, deliveries: [delivery(2)] });
  assert.equal(res.rows.length, 0);
});

t('الاحتياج بيتحسب بعد البواكي', () => {
  const offcut = { id: 'f1', kind: 'offcut', profileSystem: 'mac', role: 'frame', color: 'أبيض', lengthMm: 5100, usedBy: null, date: '2026-12-01' };
  const res = allocateReservations([order('o1', '2026-12-01', 1)], { reportOf, deliveries: [], offcuts: [offcut] });
  assert.equal(res.rows[0].need, 0);
  assert.equal(res.rows[0].offcutsUsed, 1);
  assert.equal(res.rows[0].ready, false); // محتاج صفر عود لكن فيه باقة اتستخدمت
});

t('الباقة اللي أمر خدها ما تروحش لأمر تاني', () => {
  const offcut = { id: 'f1', kind: 'offcut', profileSystem: 'mac', role: 'frame', color: 'أبيض', lengthMm: 5100, usedBy: null, date: '2026-12-01' };
  const res = allocateReservations([order('o1', '2026-12-01', 1), order('o2', '2026-12-02', 1)], {
    reportOf, deliveries: [], offcuts: [offcut]
  });
  assert.equal(res.rows[0].offcutsUsed, 1);
  assert.equal(res.rows[1].offcutsUsed, 0);
  assert.equal(res.rows[1].short, 1);
});


t('أمر من غير خطة قص: أرقامه «مش معروفة» مش أصفار', () => {
  const noPlan = { id: 'o9', date: '2026-12-01', label: 'أمر بلا خطة', report: { groups: [] } };
  const res = allocateReservations([noPlan], { reportOf: (o) => o.report, deliveries: [delivery(5)] });
  assert.equal(res.rows.length, 1);
  assert.equal(res.rows[0].known, false);
  assert.equal(res.rows[0].need, null);
  assert.equal(res.rows[0].reserved, null);
  assert.equal(res.rows[0].short, null);
  assert.equal(res.rows[0].ready, false);
  assert.equal(res.totals.unknown, 1);
  assert.equal(res.totals.need, 0);
  assert.equal(res.totals.ready, 0);
});

t('أمر معروف وأمر مش معروف مع بعض: المجاميع للمعروف بس', () => {
  const known = order('o1', '2026-12-01', 2);
  const noPlan = { id: 'o9', date: '2026-12-02', label: 'بلا خطة', report: { groups: [] } };
  const res = allocateReservations([known, noPlan], { reportOf: (o) => o.report, deliveries: [delivery(4)] });
  assert.equal(res.rows.length, 2);
  assert.equal(res.totals.need, 2);
  assert.equal(res.totals.unknown, 1);
  const unknownRow = res.rows.find((r) => r.orderId === 'o9');
  assert.equal(unknownRow.known, false);
  assert.equal(unknownRow.need, null);
});


t('صفوف قص بقيمة صفر (بيانات ناقصة) = مش معروف مش صفر', () => {
  const zeroReport = { groups: [{ profileSystem: 'mac', label: 'MAC', code: 'M1', role: 'frame', roleName: 'حلق', color: 'أبيض', barLengthMm: 6000, pricePerKg: 100, pieces: [] }] };
  const o = { id: 'o7', date: '2026-12-01', label: 'بلا قطع', report: zeroReport };
  const res = allocateReservations([o], { reportOf: (x) => x.report, deliveries: [delivery(3)] });
  assert.equal(res.rows[0].known, false);
  assert.equal(res.rows[0].need, null);
  assert.equal(res.totals.unknown, 1);
});

t('نفس الأمر مرتين = نفس النتيجة (مفيش تقلب)', () => {
  const o = order('o1', '2026-12-01', 2);
  const a = allocateReservations([o], { reportOf, deliveries: [delivery(4)] }).rows[0];
  const b = allocateReservations([o], { reportOf, deliveries: [delivery(4)] }).rows[0];
  assert.deepEqual(a, b);
  assert.equal(a.need, 2);
});

t('مفيش أوامر = صفر', () => {
  const res = allocateReservations([], { reportOf, deliveries: [delivery(5)] });
  assert.equal(res.rows.length, 0);
  assert.equal(res.totals.short, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (متاح/محجوز/ناقص)`);
