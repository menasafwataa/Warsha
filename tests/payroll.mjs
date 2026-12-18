// اختبارات شهريات الصنايعية
import assert from 'node:assert/strict';
import { monthPayroll, monthsWithWork } from '../payroll.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const settings = {
  attendance: { hoursPerDay: 8, overtimeMultiplier: 1.5, statuses: [
    { key: 'present', name: 'حاضر', factor: 1 },
    { key: 'half', name: 'نص يوم', factor: 0.5 },
    { key: 'absent', name: 'غايب', factor: 0 },
    { key: 'leave', name: 'إجازة', factor: 1 },
    { key: 'overtime', name: 'إضافي', factor: 1, overtime: true }
  ] },
  attendanceStatuses: [
    { key: 'present', name: 'حاضر', factor: 1 },
    { key: 'half', name: 'نص يوم', factor: 0.5 },
    { key: 'absent', name: 'غايب', factor: 0 },
    { key: 'leave', name: 'إجازة', factor: 1 },
    { key: 'overtime', name: 'إضافي', factor: 1, overtime: true }
  ],
  wageTypes: [
    { key: 'daily', name: 'يومية', calc: 'per_day' },
    { key: 'piece', name: 'بالقطعة', calc: 'per_piece' }
  ]
};

const ali = { id: 'w1', name: 'علي', wageType: 'daily', rate: 300 };
const hassan = { id: 'w2', name: 'حسن', wageType: 'piece', rate: 150 };

const att = [
  { id: 'a1', workerId: 'w1', date: '2026-12-01', status: 'present', hours: 8 },
  { id: 'a2', workerId: 'w1', date: '2026-12-02', status: 'present', hours: 8 },
  { id: 'a3', workerId: 'w1', date: '2026-12-03', status: 'half', hours: 4 },
  { id: 'a4', workerId: 'w1', date: '2026-12-04', status: 'absent', hours: 0 },
  { id: 'a5', workerId: 'w1', date: '2026-11-28', status: 'present', hours: 8 },
  { id: 'a6', workerId: 'w2', date: '2026-12-02', status: 'present', hours: 8 }
];

const entries = [
  { id: 'e1', workerId: 'w1', date: '2026-12-05', kind: 'advance', amount: 500 },
  { id: 'e2', workerId: 'w1', date: '2026-12-10', kind: 'payment', amount: 400 },
  { id: 'e3', workerId: 'w2', date: '2026-12-06', kind: 'due', amount: 1200, orderId: 'o1' },
  { id: 'e4', workerId: 'w2', date: '2026-12-12', kind: 'advance', amount: 200 },
  { id: 'e5', workerId: 'w1', date: '2026-11-30', kind: 'due', amount: 300 }
];

t('مستحق اليومية من الحضور: ٢ يوم + نص = ٢٫٥ × ٣٠٠', () => {
  const p = monthPayroll([ali], entries, att, settings, '2026-12');
  assert.equal(p.rows[0].creditedDays, 2.5);
  assert.equal(p.rows[0].attendanceAmount, 750);
});

t('السلف والدفعات بتتخصم في نفس الشهر', () => {
  const p = monthPayroll([ali], entries, att, settings, '2026-12');
  assert.equal(p.rows[0].advances, 500);
  assert.equal(p.rows[0].paid, 400);
  assert.equal(p.rows[0].net, -150); // 750 − 500 − 400
});

t('الشهر اللي فات مايدخلش في حساب الشهر', () => {
  const p = monthPayroll([ali], entries, att, settings, '2026-12');
  assert.equal(p.rows[0].days.recorded, 4);
  assert.equal(p.rows[0].entriesDue, 0);
});

t('الرصيد الكلي من أول الشغل مش من الشهر', () => {
  const p = monthPayroll([ali], entries, att, settings, '2026-12');
  // استحقاق ٣٠٠ (نوفمبر) + حضور نوفمبر ٣٠٠ (ما اترحّلش) + حضور ديسمبر ٧٥٠ − ٥٠٠ − ٤٠٠
  assert.equal(p.rows[0].balance, 450);
});

t('نفس الرصيد في أي شهر مختار (حضور الشهور القديمة مايتنسيش)', () => {
  const dec = monthPayroll([ali], entries, att, settings, '2026-12');
  const nov = monthPayroll([ali], entries, att, settings, '2026-11');
  assert.equal(dec.rows[0].balance, nov.rows[0].balance);
  // مستحق الشهر نفسه بيتغير (ديسمبر ٧٥٠ حضور · نوفمبر ٣٠٠ حضور + ٣٠٠ حركة استحقاق)
  assert.equal(dec.rows[0].dueTotal, 750);
  assert.equal(nov.rows[0].dueTotal, 600);
});

t('مثال المراجعة: ٢٠ يوم نوفمبر + ١٠ ديسمبر بدون ترحيل = ٦٬٠٠٠', () => {
  const w = { id: 'w9', name: 'سيد', wageType: 'daily', rate: 200 };
  const rows = [];
  for (let d = 1; d <= 20; d++) rows.push({ id: 'n' + d, workerId: 'w9', date: `2026-11-${String(d).padStart(2, '0')}`, status: 'present', hours: 8 });
  for (let d = 1; d <= 10; d++) rows.push({ id: 'd' + d, workerId: 'w9', date: `2026-12-${String(d).padStart(2, '0')}`, status: 'present', hours: 8 });
  const nov = monthPayroll([w], [], rows, settings, '2026-11');
  const dec = monthPayroll([w], [], rows, settings, '2026-12');
  assert.equal(nov.rows[0].dueTotal, 4000);
  assert.equal(dec.rows[0].dueTotal, 2000);
  assert.equal(nov.rows[0].balance, 6000);
  assert.equal(dec.rows[0].balance, 6000);
});

t('الحضور المرحّل مايتحسبش مرتين + الأرقام القديمة بتتعلم', () => {
  const posted = [{ id: 'wage-w1-2026-12-o1-1', workerId: 'w1', date: '2026-12-03', kind: 'due', amount: 750, orderId: null }];
  const p = monthPayroll([ali], posted, att, settings, '2026-12');
  assert.equal(p.rows[0].dueTotal, 750);      // الحضور من السجلات، مش ٧٥٠ + ٧٥٠
  assert.equal(p.rows[0].balance, 1050);      // ٧٥٠ مرحّل + ٣٠٠ حضور نوفمبر غير مرحّل
  assert.equal(p.rows[0].staleAttendance, false);
  // الحضور اتعدّل بعد الترحيل (بقى ٣٠٠) → الحركة القديمة ٧٥٠ بتتعلم كقديمة
  const edited = att.filter((r) => r.date !== '2026-12-02' && r.date !== '2026-12-03');
  const p2 = monthPayroll([ali], posted, edited, settings, '2026-12');
  assert.equal(p2.rows[0].dueTotal, 300);
  assert.equal(p2.rows[0].staleAttendance, true);
});

t('الصنايعي بالقطعة مستحقه من الأوامر مش من الحضور', () => {
  const p = monthPayroll([hassan], entries, att, settings, '2026-12');
  assert.equal(p.rows[0].attendanceAmount, 0);
  assert.equal(p.rows[0].entriesDue, 1200);
  assert.equal(p.rows[0].net, 1000); // 1200 − 200
  assert.match(p.rows[0].note, /مش يومية/);
});

t('الحضور بيتسجل للعلم بس للقطعة', () => {
  const p = monthPayroll([hassan], entries, att, settings, '2026-12');
  assert.equal(p.rows[0].days.present, 1);
});

t('الإجماليات بتجمع الاتنين', () => {
  const p = monthPayroll([ali, hassan], entries, att, settings, '2026-12');
  assert.equal(p.totals.dueTotal, 1950); // 750 + 1200
  assert.equal(p.totals.advances, 700);
  assert.equal(p.totals.paid, 400);
  assert.equal(p.totals.net, 850); // 1950 − 700 − 400
  assert.equal(p.totals.workers, 2);
});

t('شهر فاضي بيرجع صفر مش خطأ', () => {
  const p = monthPayroll([ali, hassan], entries, att, settings, '2026-09');
  assert.equal(p.totals.dueTotal, 0);
  assert.equal(p.totals.net, 0);
  assert.equal(p.rows.length, 2);
});

t('يومية مش متسجلة بتطلع تحذير', () => {
  const p = monthPayroll([{ id: 'w3', name: 'سيد', wageType: 'daily', rate: 0 }], [], [{ id: 'a9', workerId: 'w3', date: '2026-12-01', status: 'present', hours: 8 }], settings, '2026-12');
  assert.ok(p.rows[0].warnings.length > 0);
  assert.equal(p.rows[0].rateMissing, true);
});

t('الساعات بتفرق: ٤ ساعات من ٨ = نص أجر', () => {
  const p = monthPayroll([ali], [], [{ id: 'a8', workerId: 'w1', date: '2026-12-07', status: 'present', hours: 4 }], settings, '2026-12');
  assert.equal(p.rows[0].attendanceAmount, 150);
});

t('شهور فيها شغل بترجع تنازلي', () => {
  assert.deepEqual(monthsWithWork(entries, att), ['2026-12', '2026-11']);
});

t('مفيش صنايعية = إجماليات صفر', () => {
  const p = monthPayroll([], [], [], settings, '2026-12');
  assert.equal(p.rows.length, 0);
  assert.equal(p.totals.net, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (شهريات الصنايعية)`);
