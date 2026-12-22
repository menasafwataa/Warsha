// شاشة إعدادات التكلفة: نظام أرقام واحد — لاتيني، زي قاعدة digits.js.
// السبب: الشاشة كانت بتخلط «٥٠ ألف: ٦٠٠٠ ج» عربي-هندي مع «12٪» لاتيني في نفس السطر.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const AR = /[\u0660-\u0669]/;
const stripComments = (src) => src.split('\n').filter((l) => {
  const s = l.trim();
  return !(s.startsWith('//') || s.startsWith('*') || s.startsWith('/*'));
}).join('\n');

// ١. بيانات الشاشة نفسها
const costs = stripComments(read('costsettings.js'));
const costHits = costs.split('\n').filter((l) => AR.test(l));
assert.equal(costHits.length, 0, 'فيه أرقام عربي-هندي في بيانات شاشة التكلفة:\n' + costHits.join('\n'));

// ٢. نصوص الشاشة في القاموس
const dict = read('i18n.js');
const costKeys = [...dict.matchAll(/'(cost2\.[A-Za-z0-9_]+)':\s*'((?:[^'\\]|\\.)*)'/g)];
const badKeys = costKeys.filter((m) => AR.test(m[2])).map((m) => m[1] + ' = ' + m[2]);
assert.equal(badKeys.length, 0, 'نصوص شاشة التكلفة فيها أرقام عربي-هندي:\n' + badKeys.join('\n'));

// ٣. كود الشاشة نفسه
const app = read('app.js');
const i = app.indexOf('function viewCosts(');
assert.ok(i > 0, 'viewCosts مش موجودة');
const end = app.indexOf('\nfunction ', i + 10);
const body = stripComments(app.slice(i, end > i ? end : i + 8000));
const appHits = body.split('\n').filter((l) => AR.test(l));
assert.equal(appHits.length, 0, 'كود شاشة التكلفة فيه أرقام عربي-هندي:\n' + appHits.join('\n'));

console.log('\n✓ 3 اختبار ناجح (شاشة التكلفة بأرقام لاتينية)\n');
