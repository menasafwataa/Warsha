// سطر «أوامر تحت التكلفة» في التقارير: العدد والفرق من نفس شرط كارت الأرباح.
// مينا بيفتح التقارير عشان يعرف يكسب ولا لأ — السطر ده مكانه هناك.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { belowCostSummary } from '../reports.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const orders = [
  { id: 'a', number: 1, date: '2026-12-20', total: 1200, costTotal: 9859.5, costKnown: true }, // تحت التكلفة
  { id: 'b', number: 2, date: '2026-12-21', total: 500, costTotal: 800, costKnown: true },     // تحت التكلفة
  { id: 'c', number: 3, date: '2026-12-22', total: 9000, costTotal: 6000, costKnown: true },   // فوق التكلفة
  { id: 'd', number: 4, date: '2026-12-23', total: 100, costKnown: false, costTotal: 900 },    // تكلفة مش معروفة
  { id: 'e', number: 5, date: '2026-12-24', total: 0, costTotal: 900, costKnown: true },       // من غير بيع
  { id: 'f', number: 6, date: '2026-11-05', total: 100, costTotal: 900, costKnown: true }      // بره الفترة
];

ok('أمرين تحت التكلفة + واحد فوقها → العدد ٢ والفرق صح', () => {
  const r = belowCostSummary(orders, { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(r.count, 2);
  assert.equal(r.loss, 8659.5 + 300);
  assert.deepEqual(r.list.map((x) => x.id), ['a', 'b']);
});

ok('التكلفة المش معروفة والبيع صفر ما بيدخلوش', () => {
  const r = belowCostSummary(orders, { from: '2026-12-01', to: '2026-12-31' });
  assert.ok(!r.list.some((x) => x.id === 'd' || x.id === 'e'));
});

ok('الفترة بتقصي الأوامر بره المدة', () => {
  const r = belowCostSummary(orders, { from: '2026-12-01', to: '2026-12-31' });
  assert.ok(!r.list.some((x) => x.id === 'f'));
});

ok('مفيش أوامر تحت التكلفة → صفر (والشاشة ما تعرضش سطر)', () => {
  const r = belowCostSummary([{ id: 'x', date: '2026-12-20', total: 5000, costTotal: 4000, costKnown: true }], { from: '2026-12-01', to: '2026-12-31' });
  assert.equal(r.count, 0);
  assert.equal(r.loss, 0);
});

ok('صيغة العدد سليمة (1 → أمر واحد، 2 → أمرين)', () => {
  const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(/bc\.count === 1 \? 'rep\.belowCost1'/.test(src), 'مفيش صيغة للمفرد');
  assert.ok(/bc\.count === 2 \? 'rep\.belowCost2'/.test(src), 'مفيش صيغة للمثنى');
});

ok('السطر مربوط بالتقارير وبيستخدم نفس الدالة', () => {
  const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(/id="belowCostLine"/.test(src), 'مفيش سطر في التقارير');
  // v1113: السطر بقى بيحسب على الفواتير (نفس أساس الربح) — المهم إنه نفس الفترة
  // وإنه بياخد مدخلاته من reportDocs زي باقي التقارير.
  assert.ok(/belowCostInvoices\(\{ from, to \}, reportDocs\(\)\)/.test(src), 'السطر مش بيستخدم belowCostInvoices بنفس الفترة');
});

console.log(pass + ' اختبار عدّى');
