// طريقة الدفع لازم تتعرض باسمها العربي («نقدي») مش بالكود الخام («cash»).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('مفيش طريقة دفع بتتطبع خام جنب التاريخ', () => {
  const raw = [...app.matchAll(/[^\n]*arDate\(p\.date\)[^\n]*/g)].map((m) => m[0]);
  assert.ok(raw.length >= 2, 'السطور مش موجودة');
  const bad = raw.filter((l) => /esc\(p\.method \|\| ''\)/.test(l));
  assert.equal(bad.length, 0, 'لسه بيطبع الكود الخام: ' + bad[0]);
});

ok('بتتعرض بالاسم من إعدادات الورشة', () => {
  const good = [...app.matchAll(/[^\n]*arDate\(p\.date\)[^\n]*methodName\(state\.settings, p\.method\)[^\n]*/g)];
  assert.ok(good.length >= 2, 'مش بيستخدم methodName');
});

console.log(`\n✓ ${pass} اختبار ناجح (اسم طريقة الدفع)`);
