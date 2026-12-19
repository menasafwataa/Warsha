// الأمر هو مصدر الحقيقة الوحيد للوحدات: شاشات التصميم بتحسب مطبخ كامل بالاستنتاج،
// والحساب ده ممنوع يتكتب على الأمر المحفوظ من غير حفظ صريح من المستخدم.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const model = readFileSync(new URL('../model.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const design = app.slice(app.indexOf('async function viewDesign('), app.indexOf('async function viewDesign(') + 9000);
const wiz = app.slice(app.indexOf('async function viewDesignWizard('), app.indexOf('function dwControlsHTML('));

ok('الوضع المتقدم بيفتح على نسخة من الأمر', () => {
  assert.ok(/const order = savedOrder \? structuredClone\(savedOrder\) : null;/.test(design),
    'شاشة التصميم لسه بتعدّل الأمر المحفوظ نفسه');
});

ok('الحفظ من شاشة التصميم بيزامن الذاكرة بعد نجاح الكتابة', () => {
  assert.ok(/db\.put\('orders', order\)\.then\(\(\) => \{/.test(design), 'مفيش مزامنة بعد الحفظ');
  assert.ok(/state\.orders\[i\] = order/.test(design), 'الذاكرة مش بتتحدّث');
});

ok('المعالج بيشتغل على draft مش على الأمر المحفوظ', () => {
  assert.ok(/draft: structuredClone\(savedOrder\)/.test(wiz), 'المعالج لسه بياخد الأمر نفسه');
  assert.ok(/const order = state\.dw\.draft;/.test(wiz), 'المعالج مش بيقرا الـdraft');
});

ok('إعادة بناء المعالج مش بتكتب وحدات بالاستنتاج على الأمر', () => {
  assert.ok(!/db\.put\('orders', order\)/.test(wiz), 'المعالج لسه بيحفظ من غير طلب');
});

ok('ملخص الأمر بياخد الوحدات من الأمر نفسه', () => {
  assert.ok(/units: \(o\.units \|\| \[\]\)\.length/.test(model), 'ملخص الأمر مش بياخد الوحدات من الأمر');
});

console.log(`\n✓ ${pass} اختبار ناجح (مصدر الوحدات)`);
