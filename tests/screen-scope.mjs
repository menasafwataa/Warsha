// متغيّر مستخدم في شاشة لازم يكون معرّف جواها.
// العيب اللي التست ده بيمنعه: كشف الحساب في v442 استخدم cCur وهي معرّفة في دالة تانية،
// فالشاشة وقعت بـ«cCur is not defined» — كشف حسابات كل العملاء.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

function fnBody(name) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i > 0, `الدالة ${name} مش موجودة`);
  // من أول الدالة لحد أول دالة تانية على نفس المستوى
  const rest = src.slice(i + 1);
  const j = rest.search(/\n(function |\/\/ ===== )/);
  return src.slice(i, i + 1 + (j > 0 ? j : rest.length));
}

const checks = [
  ['viewCustomerStatement', ['blocks', 'money', 'base']],
  ['viewCustomer', ['curBlocks', 'baseCur']],
  ['viewDashboard', ['dashMoney']]
];

for (const [fn, vars] of checks) {
  ok(`${fn}: المتغيرات معرّفة جواها`, () => {
    const body = fnBody(fn);
    for (const v of vars) {
      assert.ok(new RegExp(`(const|let|var)\\s+${v}\\b`).test(body), `${v} مستخدمة في ${fn} ومش معرّفة فيها`);
    }
  });
}

console.log(`\n✓ ${pass} اختبار ناجح (نطاق متغيرات الشاشات)`);
