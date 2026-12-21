// رقم الأمر اللي المستخدم بيشوفه: «#o1» في كل الشاشات — مش المعرّف الخام «demo-o1»
// في خطة البنشات و«#o1» في القوايم. الاختبار بيمسك اللي اتصلح في v616.
import assert from 'node:assert/strict';
import { benchPlan, deliveryRisk } from '../production.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const order = (id, extra = {}) => ({
  id, date: '2026-12-01', customer: { name: 'وليد عادل' }, units: [{ id: 'u1', widthCm: 200, heightCm: 120 }],
  production: { dueDate: '2026-12-10', stages: {} }, ...extra
});
const benches = [{ id: 'b1', name: 'بنش ١', perDay: 2 }, { id: 'b2', name: 'بنش ٢', perDay: 2 }];

ok('خطة البنشات بتعرض «#o1» مش «demo-o1»', () => {
  const plan = benchPlan([order('demo-o1')], benches, { today: '2026-12-01' });
  const labels = plan.days.flatMap((d) => d.items.map((i) => i.label));
  assert.deepEqual(labels, ['#o1']);
});

ok('خطة البنشات بتعرض «#o-novtest» للمعرّف العادي', () => {
  const plan = benchPlan([order('o-novtest')], benches, { today: '2026-12-01' });
  assert.deepEqual(plan.days.flatMap((d) => d.items.map((i) => i.label)), ['#o-novtest']);
});

ok('تقرير الوعد (المتأخر) بيعرض نفس الشكل', () => {
  const risk = deliveryRisk([order('demo-o1')], null, { today: '2026-12-20' });
  assert.deepEqual(risk.rows.map((r) => r.label), ['#o1']);
  assert.deepEqual(risk.late.map((r) => r.label), ['#o1']);
});

ok('مفيش معرّف خام بيفلت في أي صف', () => {
  const ids = ['demo-o1', 'o2', 'demo-o-egp', 'o-mxuob1bl-vdnqo'];
  const risk = deliveryRisk(ids.map((id) => order(id)), null, { today: '2026-12-20' });
  for (const r of risk.rows) {
    assert.ok(!/^demo-/.test(r.label), 'معرّف خام: ' + r.label);
    assert.ok(r.label.startsWith('#'), 'مفيش #: ' + r.label);
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (أرقام الأوامر)`);
