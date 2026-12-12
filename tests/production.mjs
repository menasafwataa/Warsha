// اختبارات جدولة الإنتاج والتأخير
import assert from 'node:assert/strict';
import { PROD_STAGES, productionOf, markStage, setDueDate, setBench, openForProduction, benchPlan, deliveryRisk, RISK_LABEL } from '../production.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const order = (id, extra = {}) => ({ id, label: `أمر ${id}`, date: '2026-12-01', customer: { name: 'عميل ' + id }, ...extra });

t('أربع مراحل', () => {
  assert.deepEqual(PROD_STAGES.map((s) => s.key), ['cut', 'assembly', 'glazing', 'qc']);
});

t('أمر جديد من غير مراحل', () => {
  const p = productionOf(order('o1'));
  assert.equal(p.doneCount, 0);
  assert.equal(p.nextStage, 'cut');
  assert.equal(p.done, false);
});

t('تعليم مرحلة بيسجل التاريخ', () => {
  const o = markStage(order('o1'), 'cut', { at: '2026-12-05' });
  assert.equal(productionOf(o).stages.cut, '2026-12-05');
  assert.equal(productionOf(o).nextStage, 'assembly');
});

t('كل المراحل = الأمر خلص', () => {
  let o = order('o1');
  for (const s of PROD_STAGES) o = markStage(o, s.key, { at: '2026-12-05' });
  assert.equal(productionOf(o).done, true);
});

t('مرحلة مش معروفة ما تتسجلش', () => {
  const o = markStage(order('o1'), 'painting');
  assert.equal(productionOf(o).doneCount, 0);
});

t('الوعد والبنش بيتسجلوا', () => {
  const o = setBench(setDueDate(order('o1'), '2026-12-20'), 'b1');
  assert.equal(productionOf(o).dueDate, '2026-12-20');
  assert.equal(productionOf(o).bench, 'b1');
});

t('المفتوح للتصنيع بس', () => {
  let done = order('o2');
  for (const s of PROD_STAGES) done = markStage(done, s.key, { at: '2026-12-05' });
  assert.equal(openForProduction([order('o1'), done]).length, 1);
});

t('الخطة بترتب بالأقرب وعد وتوزع على البنشات', () => {
  const orders = [
    setDueDate(order('o1'), '2026-12-20'),
    setDueDate(order('o2'), '2026-12-15'),
    setDueDate(order('o3'), '2026-12-18')
  ];
  const plan = benchPlan(orders, [{ id: 'b1', name: 'بنش ١', perDay: 2 }], { today: '2026-12-12' });
  const flat = plan.days.flatMap((d) => d.items.map((i) => i.orderId));
  assert.deepEqual(flat, ['o2', 'o3', 'o1']);
});

t('الطاقة اليومية بتفرض أيام', () => {
  const orders = [1, 2, 3, 4, 5].map((i) => setDueDate(order('o' + i), '2026-12-20'));
  const plan = benchPlan(orders, [{ id: 'b1', perDay: 2 }], { today: '2026-12-12' });
  assert.equal(plan.days.length, 3); // ٢ + ٢ + ١
  assert.equal(plan.days[0].items.length, 2);
  assert.equal(plan.days[2].items.length, 1);
});

t('بنشين بيشتغلوا بالتبادل', () => {
  const orders = [1, 2, 3, 4].map((i) => setDueDate(order('o' + i), '2026-12-20'));
  const plan = benchPlan(orders, [{ id: 'b1', perDay: 1 }, { id: 'b2', perDay: 1 }], { today: '2026-12-12' });
  const benches = plan.days[0].items.map((i) => i.bench);
  assert.equal(new Set(benches).size, 2);
});

t('أمر فات وعده = متأخر', () => {
  const o = setDueDate(order('o1'), '2026-12-01');
  const r = deliveryRisk([o], null, { today: '2026-12-12' });
  assert.equal(r.rows[0].state, 'late');
  assert.equal(r.totals.late, 1);
});

t('الخطة بتخلص بعد الوعد = في الخطر', () => {
  const orders = [1, 2, 3].map((i) => setDueDate(order('o' + i), '2026-12-13'));
  const plan = benchPlan(orders, [{ id: 'b1', perDay: 1 }], { today: '2026-12-12' });
  const r = deliveryRisk(orders, plan, { today: '2026-12-12' });
  assert.ok(r.totals.atRisk >= 1);
});

t('أمر مكتمل = خلص حتى لو الوعد فات', () => {
  let o = setDueDate(order('o1'), '2026-12-01');
  for (const s of PROD_STAGES) o = markStage(o, s.key, { at: '2026-12-02' });
  const r = deliveryRisk([o], null, { today: '2026-12-12' });
  assert.equal(r.rows[0].state, 'done');
});

t('أمر من غير وعد بيتحسب لوحده', () => {
  const r = deliveryRisk([order('o1')], null, { today: '2026-12-12' });
  assert.equal(r.rows[0].state, 'no-due');
  assert.equal(r.totals.noDue, 1);
});

t('الأيام المتبقية على الوعد', () => {
  const o = setDueDate(order('o1'), '2026-12-22');
  const r = deliveryRisk([o], null, { today: '2026-12-12' });
  assert.equal(r.rows[0].daysLeft, 10);
});

t('تسميات الحالة', () => {
  assert.equal(RISK_LABEL.late, 'متأخر');
  assert.equal(RISK_LABEL['at-risk'], 'في الخطر');
});

console.log(`\n✓ ${pass} اختبار ناجح (جدولة إنتاج)`);
