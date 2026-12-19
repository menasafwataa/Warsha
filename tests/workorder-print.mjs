// أمر التشغيل: رقم الأمر اللي على الورق، عمود اللون مليان، وسطر ملخص الأعواد.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { numberedCutList } from '../labels.js';
import { workOrderRows, WORK_ORDER_HEAD } from '../branding.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('اللون بيوصل لصفوف القص', () => {
  const cut = numberedCutList([{ barNo: 1, group: 'حلق — جامبو · أبيض', color: 'أبيض', pieces: [1200, 800], angles: [90, 90] }]);
  assert.equal(cut.rows[0].color, 'أبيض');
  const rows = workOrderRows(cut.rows);
  assert.equal(rows[0].cells[WORK_ORDER_HEAD.indexOf('اللون')], 'أبيض');
});

ok('رقم الأمر على أمر التشغيل مش المعرّف الداخلي', () => {
  assert.ok(/function orderDocNo\(order/.test(app), 'مفيش دالة لرقم الأمر');
  assert.ok(/value: orderDocNo\(order\)/.test(app), 'الميتا لسه بتطبع المعرّف');
  assert.ok(!/value: order\.label \|\| order\.id/.test(app), 'لسه بياخد label أو id');
});

ok('سطر ملخص الأعواد موجود', () => {
  assert.ok(/الأعواد: \$\{arDigits\(total\)\}/.test(app), 'مفيش ملخص أعواد');
});

ok('عدد القطع مكتوب بأرقام عربية', () => {
  assert.ok(/عدد القطع: \$\{arDigits\(cut\.rows\.length\)\}/.test(app), 'العدد لاتيني');
});

console.log(`\n✓ ${pass} اختبار ناجح (أمر التشغيل)`);
