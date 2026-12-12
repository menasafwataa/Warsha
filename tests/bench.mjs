// اختبارات البنش والمسح
import assert from 'node:assert/strict';
import { BENCH_STAGES, unitCodeOf, parseScan, scanRecord, stagesFromScans, benchBoard, nextStageFor } from '../bench.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const orders = [
  { id: 'o-mxjfjapw-refcb', label: 'أمر أحمد', customer: { name: 'أحمد' } },
  { id: 'o-abc12345', label: 'أمر سامي', customer: { name: 'سامي' } }
];

t('كود الوحدة من الأمر', () => {
  assert.equal(unitCodeOf('o-abc12345', 0), 'ABC12345-01');
  assert.equal(unitCodeOf('o-abc12345', 11), 'ABC12345-12');
});

t('مسح كود صحيح بيرجع الأمر والوحدة', () => {
  const r = parseScan('ABC12345-02', orders);
  assert.equal(r.ok, true);
  assert.equal(r.orderId, 'o-abc12345');
  assert.equal(r.unit, 2);
});

t('المسح بيقبل حروف صغيرة ومسافات', () => {
  const r = parseScan(' abc12345-01 ', orders);
  assert.equal(r.ok, true);
  assert.equal(r.unit, 1);
});

t('كود مش بيخص أمر = مرفوض', () => {
  const r = parseScan('ZZZZ9999-01', orders);
  assert.equal(r.ok, false);
  assert.match(r.reason, /مش بيخص/);
});

t('كود فاضي', () => {
  assert.equal(parseScan('', orders).ok, false);
});

t('الكود من غير رقم وحدة بيتقبل', () => {
  const r = parseScan('ABC12345', orders);
  assert.equal(r.ok, true);
  assert.equal(r.unit, null);
});

t('سجل المسحة فيه الأمر والمرحلة والوقت', () => {
  const p = parseScan('ABC12345-01', orders);
  const s = scanRecord(p, 'cut', { at: '2026-12-12T09:30:00Z', by: 'علي' });
  assert.equal(s.orderId, 'o-abc12345');
  assert.equal(s.stage, 'cut');
  assert.equal(s.unit, 1);
  assert.equal(s.by, 'علي');
});

t('مرحلة غلط بترجع قص', () => {
  const s = scanRecord({ code: 'X', orderId: 'o1' }, 'painting');
  assert.equal(s.stage, 'cut');
});

t('حالة المراحل من المسح', () => {
  const scans = [
    { orderId: 'o-abc12345', stage: 'cut', at: '2026-12-12T08:00:00Z' },
    { orderId: 'o-abc12345', stage: 'assembly', at: '2026-12-12T11:00:00Z' }
  ];
  const st = stagesFromScans('o-abc12345', scans);
  assert.equal(st.cut, '2026-12-12');
  assert.equal(st.assembly, '2026-12-12');
  assert.equal(st.glazing, null);
});

t('أول مسحة للمرحلة هي اللي بتتحسب', () => {
  const scans = [
    { orderId: 'o1', stage: 'cut', at: '2026-12-12T08:00:00Z' },
    { orderId: 'o1', stage: 'cut', at: '2026-12-11T08:00:00Z' }
  ];
  assert.equal(stagesFromScans('o1', scans).cut, '2026-12-11');
});

t('المرحلة الجاية', () => {
  assert.equal(nextStageFor('o1', []), 'cut');
  assert.equal(nextStageFor('o1', [{ orderId: 'o1', stage: 'cut', at: '2026-12-12T08:00:00Z' }]), 'assembly');
  const all = BENCH_STAGES.map((s) => ({ orderId: 'o1', stage: s, at: '2026-12-12T08:00:00Z' }));
  assert.equal(nextStageFor('o1', all), null);
});

t('لوحة البنش: مسحات اليوم والأوامر المفتوحة', () => {
  const scans = [
    { orderId: 'o-abc12345', stage: 'cut', at: '2026-12-12T08:00:00Z', code: 'ABC12345-01' },
    { orderId: 'o-abc12345', stage: 'assembly', at: '2026-12-11T08:00:00Z', code: 'ABC12345-01' }
  ];
  const b = benchBoard(orders, scans, { today: '2026-12-12' });
  assert.equal(b.totals.scansToday, 1);
  assert.equal(b.totals.byStage.cut, 1);
  assert.equal(b.open.length, 2);
  assert.equal(b.recent.length, 2);
  assert.equal(b.open.find((r) => r.orderId === 'o-abc12345').nextStage, 'glazing');
});

t('أمر خلص مراحله بيطلع من المفتوح', () => {
  const all = BENCH_STAGES.map((s) => ({ orderId: 'o-abc12345', stage: s, at: '2026-12-12T08:00:00Z' }));
  const b = benchBoard(orders, all, { today: '2026-12-12' });
  assert.equal(b.open.some((r) => r.orderId === 'o-abc12345'), false);
});

console.log(`\n✓ ${pass} اختبار ناجح (بنش ومسح)`);
