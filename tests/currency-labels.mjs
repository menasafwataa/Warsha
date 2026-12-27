// ممنوع أي حرف عملة مكتوب بالإيد: أي عملة بتظهر للمستخدم تيجي من إعدادات الورشة.
// كان فيه «(ج)» و«جنيه» في ٩ خانات مبلغ + خيار نوع الخصم — ورشة ريال كانت تقرا «جنيه».
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { curLabel, setMoneyCurrency, setMoneyLang, moneyCurrency } from '../model.js';
import { workshopCurrency } from '../currencies.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) الرمز بيتبع عملة الورشة ولغة العرض
setMoneyLang('ar');
setMoneyCurrency(workshopCurrency('EGP'));
assert.equal(curLabel(), 'ج.م', 'جنيه عربي');
setMoneyCurrency(workshopCurrency('SAR'));
assert.equal(curLabel(), 'ر.س', 'ريال عربي');
setMoneyLang('en');
assert.equal(curLabel(), 'SAR', 'ريال إنجليزي');
setMoneyCurrency(workshopCurrency('EGP'));
assert.equal(curLabel(), 'EGP', 'جنيه إنجليزي');
setMoneyLang('ar');
setMoneyCurrency(workshopCurrency('EGP'));
ok('رمز العملة بيتبع إعدادات الورشة في اللغتين');

// ٢) مفيش حرف عملة مكتوب بالإيد في نصوص الواجهة
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const code = app.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
assert.ok(!/\(ج\)/.test(code), 'لسه فيه «(ج)» مكتوبة بالإيد');
assert.ok(!/سعر اليومية \(ج\)/.test(code), 'سعر اليومية لسه بحرف ثابت');
assert.ok(!/مبلغ \$\{label\} \(ج\)/.test(code), 'مبلغ الاستحقاق لسه بحرف ثابت');
ok('مفيش «(ج)» مكتوبة بالإيد في الكود');

const i18nRaw = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
// ٣) الخانات التسعة بتقرا الرمز من الدالة
for (const want of [
  // v1072: من القاموس (wk.value) — نفس الرمز من curLabel()
  "t('wk.value', { c: curLabel() })",
  'سعر اليومية (${curLabel()})',
  'مبلغ ${label} (${curLabel()})',
  'سعر المتر (${curLabel()})',
  'مبلغ الدفعة (${curLabel()})',
  // v1066: تسمية سعر العود بقت من القاموس (paint.pricePerBar) — نفس الرمز من curLabel()
  "t('paint.pricePerBar', { c: curLabel() })",
  // v1072: خانة قيمة العميل المحتمل بقت من القاموس (lead.value)
  "t('lead.value', { c: curLabel() })",
  'amountLabel || `المبلغ (${curLabel()})`'
]) {
  assert.ok(app.includes(want), 'ناقص: ' + want);
}
// القاموس نفسه لازم ياخد الرمز من {c} — ممنوع حرف عملة مكتوب بالإيد في التسمية
for (const lang of ['ar', 'en']) {
  assert.ok(i18nRaw.includes("'paint.pricePerBar'"), 'تسمية سعر العود ناقصة في ' + lang);
}
assert.ok(!/'paint\.pricePerBar': '[^']*(\(ج\)|جنيه|EGP)/.test(i18nRaw), 'تسمية سعر العود فيها حرف عملة ثابت');
ok('التسع خانات بتاخد رمز عملة الورشة');

// ٤) خيار نوع الخصم: «مبلغ» و«نسبة» — مش اسم عملة
const i18n = i18nRaw;
assert.ok(i18n.includes("'disc.amount': 'مبلغ'"), 'خيار الخصم العربي لسه «جنيه»');
assert.ok(i18n.includes("'disc.amount': 'Amount'"), 'خيار الخصم الإنجليزي لسه EGP');
assert.ok(!i18n.includes("'disc.amount': 'جنيه'") && !i18n.includes("'disc.amount': 'EGP'"), 'لسه فيه خيار خصم بعملة');
ok('خيار نوع الخصم «مبلغ / Amount» مش اسم عملة');

console.log(`${n} اختبار ناجح (تسميات العملة من إعدادات الورشة)`);
