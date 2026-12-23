// عنوان العملة في الشاشات لازم يبقى الرمز («ج») زي المبالغ تحته، مش الكود (EGP).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { curLabel } from '../model.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('الرمز بالعربي «ج» مش الكود', () => {
  assert.equal(curLabel('EGP'), 'ج.م');
});

ok('مفيش عنوان عملة بيطبع الكود الخام في كشف الحساب', () => {
  assert.ok(!/<h2>\$\{esc\(cur\)\}<\/h2>/.test(app), 'كشف الحساب لسه بيطبع الكود');
  assert.ok(/<h2>\$\{esc\(curLabel\(cur\)\)\}<\/h2>/.test(app), 'مش بيستخدم الرمز');
});

ok('أعمار الديون بتستخدم الرمز', () => {
  assert.ok(!/esc\(code === 'BASE' \? moneyCurrency\(\)\.code : code\)/.test(app), 'لسه بيطبع الكود');
  assert.ok(/curLabel\(code === 'BASE'/.test(app), 'مش بيستخدم curLabel');
});

console.log(`\n✓ ${pass} اختبار ناجح (رمز العملة في العناوين)`);
