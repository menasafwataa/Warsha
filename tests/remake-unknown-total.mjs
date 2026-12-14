// تكلفة الريميك: بند من غير تكلفة بيخلي الإجمالي «مش معروف» — مش مجموع اللي معروف بس.
import { remakeCost, remakeReport, orderRemakeSummary } from '../remake.js';
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const priced = { id: 'r1', orderId: 'o1', date: '2026-12-14', lines: [{ reason: 'مقاس غلط', qty: 1, cost: 100 }, { reason: 'عيب', qty: 1, cost: 50 }] };
const partial = { id: 'r2', orderId: 'o1', date: '2026-12-14', lines: [{ reason: 'مقاس غلط', qty: 1, cost: 200 }, { reason: 'عيب', qty: 1, cost: null }] };

// ١) مستند كامل التكلفة
assert.equal(remakeCost(priced).total, 150);
ok('مستند كامل التكلفة = 150');

// ٢) مستند فيه بند من غير تكلفة = مش معروف (كان بيطلع 200)
const c = remakeCost(partial);
assert.equal(c.total, null, 'الإجمالي طلع رقم ناقص');
assert.equal(c.knownTotal, 200);
assert.equal(c.missing, 1);
ok('بند ناقص = الإجمالي «مش معروف» (والمعروف 200)');

// ٣) تقرير الريميك: مستند واحد ناقص يخلي إجمالي الفترة مش معروف
const rep = remakeReport([priced, partial], {});
assert.equal(rep.totals.cost, null, 'إجمالي الفترة طلع رقم ناقص');
assert.equal(rep.totals.knownCost, 350);
assert.equal(rep.totals.unknownDocuments, 1);
ok('إجمالي التقرير «مش معروف» + المعروف 350 + مستند واحد ناقص');

// ٤) والسبب اللي فيه بند ناقص: «مش معروفة» مش صفر
const reason = rep.byReason.find((r) => r.reason === 'عيب');
assert.equal(reason.cost, null, 'السبب الناقص اتحسب رقم');
const okReason = rep.byReason.find((r) => r.reason === 'مقاس غلط');
assert.equal(okReason.cost, 300);
ok('السبب اللي فيه بند ناقص = «مش معروفة»، والتاني 300');

// ٥) ملخّص الأمر
const sum = orderRemakeSummary('o1', [priced, partial]);
assert.equal(sum.cost, null);
assert.equal(sum.knownCost, 350);
ok('ملخّص الأمر كمان «مش معروف»');

// ٦) كله مسعّر: الأرقام بترجع طبيعية
const allPriced = remakeReport([priced], {});
assert.equal(allPriced.totals.cost, 150);
ok('كله مسعّر: الإجمالي رقم عادي');

// ٧) الشاشة بتقول «مش معروفة»
assert.ok(/r\.cost == null \? 'مش معروفة' : egp\(r\.cost\)/.test(app), 'الشاشة مش بتقول مش معروفة للسبب');
assert.ok(/الإجمالي مش معروف \(المعروف/.test(app), 'الشاشة مش بتوضح المعروف');
ok('الشاشة بتعرض «مش معروفة» والمعروف');

console.log(`\n${n} اختبار ناجح (تكلفة الريميك المجهولة)`);
