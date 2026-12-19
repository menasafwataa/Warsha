// تعديل بيانات العميل: مسار + زرار + حفظ بيعدّل نفس العميل من غير ما يلمس الأرصدة
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

assert.ok(/\[\/\^\\\/customer\\\/\(\[\^\/\]\+\)\\\/edit\$\/, \(m\) => viewCustomerEdit\(m\[1\]\)\]/.test(app), 'مفيش مسار /customer/:id/edit');
assert.ok(/function viewCustomerEdit\(id\)/.test(app), 'مفيش شاشة تعديل');
assert.ok(/href="#\/customer\/\$\{esc\(c\.id\)\}\/edit"/.test(app), 'مفيش زرار تعديل في شاشة العميل');
const start = app.indexOf('function customerFormScreen(');
const body = app.slice(start, app.indexOf('// نص حالة العميل الضريبية', start));
assert.ok(/isEdit\s*\n?\s*\? \{ \.\.\.existing, \.\.\.v\.value, id: existing\.id/.test(body), 'الحفظ مش بيعدّل نفس العميل');
assert.ok(/openingBalance: existing\.openingBalance/.test(body), 'الرصيد الافتتاحي بيتغيّر في التعديل');
assert.ok(/\$\{isEdit \? '' : `<div class="field"><label>رصيد افتتاحي/.test(body), 'خانة الرصيد الافتتاحي لسه ظاهرة في التعديل');
assert.ok(!/db\.put\('invoices'/.test(body) && !/db\.put\('payments'/.test(body), 'التعديل بيلمس مستندات فلوس');
assert.ok(i18n.includes("'cust.edit': 'تعديل بيانات العميل'") && i18n.includes("'cust.edit': 'Edit customer details'"), 'المفاتيح ناقصة');
console.log('\n✓ 8 اختبار ناجح (تعديل العميل)\n');
