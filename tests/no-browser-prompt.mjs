// مفيش prompt بتاع المتصفح في البرنامج: الشيتات بتاعة البرنامج هي اللي بتسأل.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) صفر prompt
const prompts = [...app.matchAll(/\bprompt\(/g)];
assert.equal(prompts.length, 0, 'لسه فيه prompt: ' + prompts.length);
ok('مفيش prompt بتاع المتصفح في app.js');

// ٢) شيت المبلغ وشيت النص موجودين
assert.ok(/function amountSheet\(\{/.test(app), 'مفيش شيت مبلغ');
assert.ok(/function askSheet\(\{/.test(app), 'مفيش شيت نص');
ok('شيت المبلغ وشيت النص موجودين');

// ٣) الأجور بتتسجل من الشيت (مبلغ + تاريخ + ملاحظة)
const wage = app.slice(app.indexOf("view().querySelectorAll('[data-add]')"), app.indexOf("view().querySelectorAll('[data-add]')") + 1400);
assert.ok(/amountSheet\(\{/.test(wage), 'الاستحقاق/السلفة/الدفعة مش من الشيت');
assert.ok(/onSave: async \(\{ amount, date, note(, fromCash)? \}\)/.test(wage), 'الشيت مش بيبعت المبلغ والتاريخ والملاحظة');
assert.ok(/db\.put\('wages', entry\)/.test(wage), 'مفيش تسجيل حركة');
ok('الأجور من الشيت: مبلغ + تاريخ + ملاحظة → حركة');

// ٤) الدفعة من شاشة الشهريات من الشيت
const pay = app.slice(app.indexOf('root.querySelectorAll(\'[data-pay]\')'), app.indexOf('root.querySelectorAll(\'[data-pay]\')') + 1200);
assert.ok(/amountSheet\(\{/.test(pay), 'دفعة الشهريات لسه prompt');
ok('دفعة الشهريات من الشيت');

// ٥) زر الحفظ بيتقفل بعد أول ضغطة (مفيش حركتين)
assert.ok(/btn\.disabled = true; \/\/ ضغطة واحدة = حركة واحدة/.test(app), 'الحفظ مش بيتقفل بعد الضغط');
ok('زر الحفظ بيتقفل بعد أول ضغطة');

// ٦) الحذف والتصفير لسه بيطلبوا الكلمة (الأمان مكانه)
// v978: النصوص اتنقلت للقاموس، فالتأكيد بقى على المفاتيح مش على الحرف العربي في الشاشة
assert.ok(/t\('del\.confirmTitle'\)/.test(app) && /t\('reset\.confirmTitle'\)/.test(app), 'تأكيد الحذف/التصفير ضاع');
assert.ok(/confirmWord\(typed, delWord\)/.test(app) && /const delWord = deleteWordNow\(\)/.test(app), 'شرط كلمة الحذف مش موجود أو مش تابع للغة');
assert.ok(/confirmWord\(typed, resetWordNow\(\)\)/.test(app), 'شرط كلمة التصفير مش موجود');
ok('الحذف والتصفير لسه بكلمة تأكيد — بس في شيت');

// ٧) الإلغاء بيرجّع null مش بيعلّق
assert.ok(/onCancel: \(\) => resolve\(null\)/.test(app), 'الإلغاء مش بيرجّع null');
ok('الإلغاء في شيت التأكيد بيرجّع null');

console.log(`\n${n} اختبار ناجح (مفيش prompt)`);
