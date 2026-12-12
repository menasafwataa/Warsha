// اختبارات التسليم والتركيب والجدولة
import assert from 'node:assert/strict';
import { STAGES, stageName, stageIndex, deliveryOf, setStage, scheduleInstall, pendingInstall, installSchedule, crewLoad, stageSummary } from '../install.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const order = (id, extra = {}) => ({ id, label: `أمر ${id}`, customer: { name: 'عميل ' + id }, ...extra });

t('المراحل الأربعة بالترتيب', () => {
  assert.deepEqual(STAGES.map((s) => s.key), ['made', 'ready', 'delivered', 'installed']);
  assert.equal(stageName('delivered'), 'اتسلّم');
  assert.equal(stageIndex('ready'), 1);
  assert.equal(stageIndex('غير معروف'), 0);
});

t('أمر جديد بتبقى مرحلته قيد التصنيع', () => {
  assert.equal(deliveryOf(order('o1')).stage, 'made');
});

t('نقل الأمر لمرحلة جاهز', () => {
  const o = setStage(order('o1'), 'ready');
  assert.equal(o.delivery.stage, 'ready');
  assert.equal(order('o1').delivery, undefined); // الأصل ما اتغيرش
});

t('التسليم بيسجّل التاريخ', () => {
  const o = setStage(order('o1'), 'delivered', { date: '2026-12-12' });
  assert.equal(o.delivery.deliveredAt, '2026-12-12');
});

t('التركيب بيسجّل تاريخه والفريق', () => {
  const o = setStage(order('o1'), 'installed', { date: '2026-12-15', crewId: 'w1' });
  assert.equal(o.delivery.installedAt, '2026-12-15');
  assert.equal(o.delivery.crewId, 'w1');
});

t('الجدولة بتحفظ اليوم والفريق', () => {
  const o = scheduleInstall(order('o1'), { date: '2026-12-20', crewId: 'w2', note: 'الدور الرابع' });
  assert.equal(o.delivery.scheduledFor, '2026-12-20');
  assert.equal(o.delivery.crewId, 'w2');
  assert.equal(o.delivery.note, 'الدور الرابع');
});

const orders = [
  setStage(order('o1'), 'ready'),
  scheduleInstall(setStage(order('o2'), 'delivered', { date: '2026-12-10' }), { date: '2026-12-20', crewId: 'w1' }),
  scheduleInstall(order('o3'), { date: '2026-12-21', crewId: 'w1' }),
  setStage(order('o4'), 'installed', { date: '2026-12-01', crewId: 'w2' })
];

t('المعلّق = اللي لسه ما اتركّبش', () => {
  assert.equal(pendingInstall(orders).length, 3);
});

t('الجدول بيرتب بالأيام', () => {
  const s = installSchedule(orders);
  assert.equal(s.total, 2);
  assert.deepEqual(s.days.map((d) => d.date), ['2026-12-20', '2026-12-21']);
  assert.equal(s.days[0].rows[0].crewId, 'w1');
});

t('الجدول بيحترم مدى الأيام', () => {
  assert.equal(installSchedule(orders, { from: '2026-12-21', to: '2026-12-31' }).total, 1);
});

t('المركّب مش في الجدول', () => {
  const s = installSchedule(orders);
  assert.equal(s.days.flatMap((d) => d.rows).some((r) => r.orderId === 'o4'), false);
});

t('حمل الفريق لكل يوم', () => {
  const load = crewLoad(orders, [{ id: 'w1', name: 'فريق أ' }, { id: 'w2', name: 'فريق ب' }]);
  const w1 = load.rows.find((r) => r.crewId === 'w1');
  assert.equal(w1.total, 2);
  assert.equal(w1.days.length, 2);
  assert.equal(load.unassigned, 0);
});

t('تنبيه لو الفريق فوق الحد في يوم', () => {
  const many = [
    scheduleInstall(order('a'), { date: '2026-12-20', crewId: 'w1' }),
    scheduleInstall(order('b'), { date: '2026-12-20', crewId: 'w1' }),
    scheduleInstall(order('c'), { date: '2026-12-20', crewId: 'w1' })
  ];
  const load = crewLoad(many, [{ id: 'w1', name: 'فريق أ' }], { perDayMax: 2 });
  assert.deepEqual(load.rows[0].overDays, ['2026-12-20']);
});

t('تركيب مجدول من غير فريق بيتحسب', () => {
  const o = scheduleInstall(order('o9'), { date: '2026-12-22' });
  assert.equal(crewLoad([o], [{ id: 'w1', name: 'أ' }]).unassigned, 1);
});

t('ملخص المراحل', () => {
  const s = stageSummary(orders);
  assert.equal(s.total, 4);
  assert.equal(s.counts.ready, 1);
  assert.equal(s.counts.installed, 1);
  assert.equal(s.installed, 1);
  assert.equal(s.rows.length, 4);
});

console.log(`\n✓ ${pass} اختبار ناجح (تسليم وتركيب)`);
