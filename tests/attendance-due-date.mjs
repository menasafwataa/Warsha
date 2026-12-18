// تاريخ استحقاق الأجور = يوم الحضور نفسه، مش ٢٨ ثابت.
// العيب القديم: كل استحقاق بتاريخ `<الشهر>-28`، فأي فترة تقرير مش شاملة ٢٨
// (١–٢٥ مثلًا) كانت بتفوّت أجر الشهر كله.
import assert from 'node:assert/strict';
import { attendanceToWageEntries, monthEndDate } from '../attendance.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const settings = {
  attendance: { hoursPerDay: 8, overtimeMultiplier: 1.5, dayRule: 'attendance' },
  attendanceStatuses: [
    { key: 'present', name: 'حاضر', factor: 1 },
    { key: 'absent', name: 'غايب', factor: 0 }
  ]
};
const ali = { id: 'w1', name: 'علي', wageType: 'daily', rate: 200 };

t('آخر يوم في الشهر بيتحسب صح (٢٨/٢٩/٣٠/٣١)', () => {
  assert.equal(monthEndDate('2026-02'), '2026-02-28');
  assert.equal(monthEndDate('2028-02'), '2028-02-29');
  assert.equal(monthEndDate('2026-04'), '2026-04-30');
  assert.equal(monthEndDate('2026-12'), '2026-12-31');
});

t('الاستحقاق بتاريخ آخر يوم حضور على الأمر', () => {
  const recs = [
    { workerId: 'w1', date: '2026-11-03', status: 'present', hours: 8, orderId: 'o1' },
    { workerId: 'w1', date: '2026-11-04', status: 'present', hours: 8, orderId: 'o1' }
  ];
  const entries = attendanceToWageEntries(recs, [ali], settings, '2026-11');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].date, '2026-11-04');
  assert.equal(entries[0].amount, 400);
});

t('فترة ١–١٠ من الشهر بتشمل أجر الشهر (ماكانش بيحصل قبل كده)', () => {
  const recs = [
    { workerId: 'w1', date: '2026-11-03', status: 'present', hours: 8, orderId: 'o1' },
    { workerId: 'w1', date: '2026-11-04', status: 'present', hours: 8, orderId: 'o1' }
  ];
  const entries = attendanceToWageEntries(recs, [ali], settings, '2026-11');
  const inRange = entries.filter((e) => e.date >= '2026-11-01' && e.date <= '2026-11-10');
  assert.equal(inRange.reduce((a, e) => a + e.amount, 0), 400);
});

t('الأيام اللي من غير أمر: الاستحقاق بتاريخ آخر يوم حضور في الشهر', () => {
  const recs = [
    { workerId: 'w1', date: '2026-11-02', status: 'present', hours: 8 },
    { workerId: 'w1', date: '2026-11-07', status: 'present', hours: 8 }
  ];
  const entries = attendanceToWageEntries(recs, [ali], settings, '2026-11');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].orderId, null);
  assert.equal(entries[0].date, '2026-11-07');
  assert.equal(entries[0].amount, 400);
});

t('شهر من غير حضور = مفيش استحقاق', () => {
  assert.equal(attendanceToWageEntries([], [ali], settings, '2026-11').length, 0);
});

console.log(`\n${pass} اختبار ناجح (تاريخ استحقاق الأجور)`);
