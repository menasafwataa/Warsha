// «تكلفة اللي اتصرف» لازم تكون تكلفة الصرف لأوامر بس — مش الصرف + المرتجع للمورد.
// قبل v1043 كان رقم واحد اسمه «اتصرف» وجنبه «صرف لأوامر 0» في نفس الشاشة.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { stockValuation } from '../costing.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const g = { profileSystem: 'tango60', role: 'frame', color: 'white' };
const docs = {
  deliveries: [{ id: 'd1', date: '2026-12-01', bars: 10, pricePerBar: 250, ...g }],
  returns: [{ id: 'r1', date: '2026-12-03', kind: 'purchase', lines: [{ bars: 1, ...g }] }],
  issues: [],
  adjustments: []
};
const val = stockValuation(docs, 'fifo');
assert.equal(val.totals.barsLeft, 9, 'الرصيد 9');
assert.equal(val.totals.issuedCost, 0, 'مفيش صرف لأوامر');
assert.equal(val.totals.returnedCost, 250, 'مرتجع عود واحد = 250');
assert.equal(val.totals.consumedCost, 250, 'الإجمالي زي ما هو');
assert.equal(val.totals.remainingValue, 2250, 'قيمة اللي فاضل = 9 × 250');
ok('الصرف والمرتجع مفصولين والأرقام بتتجمع');

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/t\('cost\.returnedCost'\)/.test(app), 'الشاشة مش بتعرض تكلفة المرتجع');
assert.ok(/val\.totals\.issuedCost/.test(app), 'الشاشة لسه بتعرض الإجمالي على إنه «اتصرف»');
ok('الشاشة بتعرض الاتنين بسطرين');

console.log(`${n} اختبار ناجح (تكلفة الصرف والمرتجع)`);
