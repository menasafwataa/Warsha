// تاريخ غلط لازم يبان: إطار أحمر + رسالة جنب الخانة + توست وقت الحفظ.
// قبل كده كان ممكن يرفض في سكوت (المراجع كتب 150 في خانة اليوم ومشاف حاجة).
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = fs.readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('إطار أحمر + aria-invalid على الخانة', () => {
  assert.ok(/span\.style\.outline = bad \? '1px solid var\(--danger, #c00\)' : '';/.test(src), 'مفيش إطار أحمر');
  assert.ok(/span\.setAttribute\('aria-invalid', bad \? 'true' : 'false'\);/.test(src), 'مفيش aria-invalid');
});

ok('تاريخ ناقص أو غلط بيبان بمجرد الكتابة (مش لازم التلاتة يتملّوا)', () => {
  assert.ok(/const touched = \['\[data-d\]', '\[data-m\]', '\[data-y\]'\]\s*\n\s*\.some\(/.test(src), 'الفحص لسه بيطلب التلات خانات');
  assert.ok(/const bad = touched && !iso;/.test(src), 'الشرط لسه على filled');
});

ok('رسالة جنب الخانة نفسها', () => {
  assert.ok(/msgEl\.className = 'dmy-msg';/.test(src), 'مفيش عنصر رسالة');
  assert.ok(/msgEl\.textContent = t\('dmy\.badDate'\);/.test(src), 'الرسالة مش بتتكتب');
  assert.ok(/else if \(msgEl\) \{\s*msgEl\.remove\(\);\s*\}/.test(src), 'الرسالة مش بتتشال لما التاريخ يصلح');
});

ok('الحفظ بيقول السبب في مكانين (جنب الزرار + توست)', () => {
  assert.ok(/blockSave\(saveAnchor, t\('dmy\.badDate'\)\);/.test(src), 'مفيش رسالة جنب الزرار');
  assert.ok(/toast\(t\('dmy\.badDate'\), TOAST_MS_BLOCK\);/.test(src), 'مفيش توست');
  assert.ok(/saveMark\('bad-date'/.test(src), 'مش متسجل في التشخيص');
});

ok('النص موجود بالعربي والإنجليزي', () => {
  assert.equal((i18n.match(/'dmy\.badDate'/g) || []).length, 2, 'النص ناقص في قاموس');
});


ok('مسودة بتاريخ فاضي بتتصلّح على تاريخ النهاردة', () => {
  assert.ok(/if \(!isValidISODate\(draft\.date\)\) \{/.test(src), 'المسودة مش بتتصلّح');
  assert.ok(/const fallback = existing && isValidISODate\(existing\.date\) \? existing\.date : todayISO\(\);/.test(src), 'مفيش تاريخ بديل');
  assert.ok(/actionDiag\('draft-date-fixed'/.test(src), 'الإصلاح مش متسجل');
});

console.log(`\n✓ ${pass} اختبار ناجح (التاريخ الغلط بيقول سببه)`);
