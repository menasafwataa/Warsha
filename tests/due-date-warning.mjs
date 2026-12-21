// تنبيه وعد التسليم: أمر جديد من غير تاريخ بيسأل قبل ما يتحفظ — مش إجباري،
// بس مايعديش في السكوت (أمر «من غير وعد» في الإنتاج = محدش عارف يسلم إمتى).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const innerStart = app.indexOf('async function saveDraftInner');
const inner = app.slice(innerStart, app.indexOf('\nasync function ', innerStart + 40));
const at = inner.indexOf("t('ord.noDueAsk')");
const saveAt = inner.indexOf('db.put(' + "'orders'");

ok('السؤال موجود قبل كتابة الأمر', () => {
  assert.ok(at > 0, 'مفيش سؤال وعد التسليم');
  assert.ok(saveAt > at, 'السؤال بعد الحفظ');
});

ok('بيسأل على الأوامر الجديدة بس', () => {
  assert.ok(/if \(!known && !String\(saveDraftDoc\.deliveryDate/.test(inner), 'الشرط مش على أمر جديد');
});

ok('اللي عنده وعد (أو production.dueDate) مش بيتسأل', () => {
  assert.ok(/\(saveDraftDoc\.production \|\| \{\}\)\.dueDate/.test(inner), 'مش بيتحقق من dueDate');
});

ok('«حدد تاريخ» بيفتح القسم ويوّدي على الخانة من غير ما يحفظ', () => {
  const branch = inner.slice(at, at + 1400);
  assert.ok(/details\[data-step-card="all"\]/.test(branch), 'مش بيفتح القسم');
  assert.ok(/data-dmy="dmydeliveryDate1"/.test(branch), 'مش بيروح على خانة ميعاد التسليم');
  assert.ok(/return;/.test(branch), 'مفيش رجوع قبل الحفظ');
});

ok('«كمّل من غير وعد» بيكمّل الحفظ', () => {
  assert.ok(/cancelText: t\('ord\.noDueSkip'\)/.test(inner), 'مفيش اختيار الكمّل');
});

ok('النصوص في اللغتين', () => {
  for (const k of ['ord.noDueAsk', 'ord.noDueSet', 'ord.noDueSkip', 'ord.noDueWhere']) {
    assert.equal(i18n.split("'" + k + "'").length - 1, 2, k + ' مش في اللغتين');
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (تنبيه وعد التسليم)`);
