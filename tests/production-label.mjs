// خطة البنشات وقايمة الإنتاج لازم يعرضوا نفس الأمر بنفس الاسم — رقم الأمر (#1)،
// مش المعرّف الخام (#o1 / #demo-o1). المصدر واحد: orderDocLabel في model.js.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { benchPlan } from '../production.js';
import { orderDocLabel } from '../model.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const order = { id: 'demo-o1', number: 1, date: '2026-12-20', customer: { name: 'عميل' }, units: [{ w: 100, h: 100, qty: 1 }], dueDate: '2026-12-27' };
const plan = benchPlan([order], [{ id: 'b1', name: 'بنش 1', perDay: 2 }], { today: '2026-12-27' });
assert.equal(plan.days.length, 1, 'لازم يوم واحد في الخطة');
const label = plan.days[0].items[0].label;
assert.equal(label, orderDocLabel(order), 'اسم الأمر في الخطة لازم ييجي من نفس المصدر');
assert.equal(label, '#1', 'الخطة لازم تكتب رقم الأمر #1');
assert.ok(!/demo-/.test(label), 'المعرّف الخام مايتعرضش في الخطة');
ok('خطة البنشات بتكتب رقم الأمر زي القايمة');

const prod = readFileSync(new URL('../production.js', import.meta.url), 'utf8');
assert.ok(/docLabel = \(o\) => orderDocLabel\(/.test(prod), 'production.js مش بيقرا من orderDocLabel');
assert.ok(!/'\u200E#' \+ id/.test(prod), 'لسه فيه بناء اسم من المعرّف الخام');
ok('مصدر واحد لاسم الأمر');

console.log(`${n} اختبار ناجح (اسم الأمر في الإنتاج)`);
