// رقم الأمر اللي المستخدم بيشوفه: «#o1» في كل الشاشات — مش المعرّف الخام «demo-o1»
// في خطة البنشات و«#o1» في القوايم. الاختبار بيمسك اللي اتصلح في v616.
import assert from 'node:assert/strict';
import { benchPlan, deliveryRisk } from '../production.js';

// علامة LRM بتتحط قبل «#» عشان الاتجاه في السطر العربي — مش جزء من الرقم
const plain = (v) => String(v).replace(/\u200E/g, '');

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
  assert.deepEqual(labels.map(plain), ['#o1']);
});

// v1040: الخطة بقت بتقرا من orderDocLabel (نفس مصدر كل الشاشات)، والاسم هناك
// آخر جزء من المعرّف — «#novtest» مش «#o-novtest» — عشان مايتعرضش «#o-my3mcv81-nsp46».
ok('خطة البنشات بتعرض نفس شكل القايمة للمعرّف العادي', () => {
  const plan = benchPlan([order('o-novtest')], benches, { today: '2026-12-01' });
  assert.deepEqual(plan.days.flatMap((d) => d.items.map((i) => plain(i.label))), ['#novtest']);
});

ok('تقرير الوعد (المتأخر) بيعرض نفس الشكل', () => {
  const risk = deliveryRisk([order('demo-o1')], null, { today: '2026-12-20' });
  assert.deepEqual(risk.rows.map((r) => plain(r.label)), ['#o1']);
  assert.deepEqual(risk.late.map((r) => plain(r.label)), ['#o1']);
});

ok('مفيش معرّف خام بيفلت في أي صف', () => {
  const ids = ['demo-o1', 'o2', 'demo-o-egp', 'o-mxuob1bl-vdnqo'];
  const risk = deliveryRisk(ids.map((id) => order(id)), null, { today: '2026-12-20' });
  for (const r of risk.rows) {
    const l = plain(r.label);
    assert.ok(!/^demo-/.test(l), 'معرّف خام: ' + l);
    assert.ok(l.startsWith('#'), 'مفيش #: ' + l);
    assert.ok(/^\u200E#/.test(r.label), 'مفيش علامة اتجاه: ' + JSON.stringify(r.label));
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (أرقام الأوامر)`);
