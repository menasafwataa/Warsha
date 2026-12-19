// تاريخ مستحيل (2026-150-120) ما يعديش للحساب: يوم/شهر في المدى الصح وسنة حقيقية.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

// بنشغّل نفس الدالة من الكود — مش نسخة مكتوبة بالإيد
const m = /function isValidISODate\(iso\) \{[\s\S]*?\n\}/.exec(src);
assert.ok(m, 'مفيش دالة فحص تاريخ');
const isValidISODate = new Function(`${m[0]}; return isValidISODate;`)();

ok('التواريخ الصح بتعدي', () => {
  for (const d of ['2026-12-19', '2026-01-01', '2024-02-29', '1999-12-31']) {
    assert.equal(isValidISODate(d), true, d);
  }
});

ok('التواريخ المستحيلة بترجع', () => {
  for (const d of ['2026-150-120', '2026-13-01', '2026-00-10', '2026-02-30', '2025-02-29', '2026-12-32', '', '2026-12', 'abc', '2026-12-19x']) {
    assert.equal(isValidISODate(d), false, d);
  }
});

ok('dmyISO بيرجع فاضي للتاريخ الغلط', () => {
  assert.ok(/return isValidISODate\(iso\) \? iso : '';/.test(src), 'dmyISO لسه بيرجّع تاريخ مستحيل');
});

ok('الحفظ بيمنع تاريخ غلط ويقول السبب', () => {
  assert.ok(/if \(!isValidISODate\(draft\.date\)\) \{/.test(src), 'مفيش منع في الحفظ');
  assert.ok(/t\('dmy\.badDate'\)/.test(src), 'مفيش رسالة واضحة');
  assert.ok(/'dmy\.badDate': 'التاريخ غلط — اكتب اليوم والشهر والسنة صح'/.test(fs.readFileSync(new URL('../i18n.js', import.meta.url), 'utf8')), 'نص الرسالة مش في القاموس');
  assert.ok(/saveMark\('bad-date'/.test(src), 'التاريخ الغلط مش متسجل في التشخيص');
});

ok('خانات التاريخ والمقاس ليها أسماء ثابتة', () => {
  assert.ok(/id="\$\{esc\(which\)\}-d"/.test(src), 'خانة اليوم مالهاش id ثابت');
  assert.ok(/id="\$\{esc\(which\)\}-m"/.test(src), 'خانة الشهر مالهاش id ثابت');
  assert.ok(/id="\$\{esc\(which\)\}-y"/.test(src), 'خانة السنة مالهاش id ثابت');
  assert.ok(/name="widthCm" id="w-/.test(src), 'خانة العرض مالهاش اسم ثابت');
  assert.ok(/name="heightCm" id="h-/.test(src), 'خانة الارتفاع مالهاش اسم ثابت');
});

console.log(`\n✓ ${pass} اختبار ناجح (تاريخ صالح + أسماء خانات ثابتة)`);
