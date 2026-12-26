// إشعار الدائن كان بيتطبع بعنوان «فاتورة 2» على الورق (اتقاس على PDF من الشاشة).
// المطلوب: الورقة تقول «إشعار دائن» بخط واضح، ومتقولش عليها «فاتورة»، واسم الملف كمان.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  \u2713 ' + n); };
const ar = dictionary('ar');
const en = dictionary('en');

ok('عنوان الورقة بيفرّق بين الفاتورة وإشعار الدائن', () => {
  const at = app.indexOf('function invoicePdfDoc(');
  const body = app.slice(at, at + 3000);
  assert.ok(body.includes('inv.adjustmentOf'), 'عنوان الورقة مش بيفرّق');
  assert.ok(body.includes("t('inv.creditTitle')"), 'مفيش عنوان إشعار دائن');
  assert.ok(body.includes("t('inv.creditNoLabel')"), 'مفيش رقم الإشعار');
});

ok('نص العنوان في القاموس هو «إشعار دائن»', () => {
  assert.ok(ar['inv.creditTitle'].startsWith('إشعار دائن'), ar['inv.creditTitle']);
  assert.ok(!ar['inv.creditTitle'].includes('فاتورة'), 'العنوان فيه كلمة فاتورة');
});

ok('اسم ملف الـPDF بيفرّق بين الاتنين', () => {
  assert.ok(app.includes("'credit-note-'"), 'اسم تنزيل الإشعار مش credit-note');
  assert.ok(app.includes("'invoice-'"), 'اسم تنزيل الفاتورة ضاع');
});

ok('الترجمة الإنجليزية للعنوان موجودة', () => {
  assert.ok(en['inv.creditTitle'] && !/[\u0600-\u06FF]/.test(en['inv.creditTitle']), en['inv.creditTitle']);
});

console.log(`\n${pass} tests passed`);