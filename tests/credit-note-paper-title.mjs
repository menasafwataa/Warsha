// ورقة الفرق لازم تتسمّى بنوعها: زيادة على العميل = إشعار مدين، نقص = إشعار دائن.
// قبل كده الاتنين كانوا بيتطبعوا «فاتورة» (اتقاس على PDF)، وبعدها الاتنين بقوا «إشعار دائن».
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  \u2713 ' + n); };
const ar = dictionary('ar');
const en = dictionary('en');

ok('النوع بيتحدد من إشارة الفرق', () => {
  assert.ok(app.includes('const isCreditNote = (inv) =>'), 'مفيش دالة نوع');
  assert.ok(/Number\(inv\.total\) < 0/.test(app), 'النوع مش من إشارة الفرق');
});

ok('عنوان الورقة والهيدر بياخدوا النوع', () => {
  assert.ok(app.includes("t(isCreditNote(inv) ? 'inv.creditTitle' : 'inv.debitTitle')"), 'العنوان مش بيتفرّع');
  assert.ok(app.includes("t(isCreditNote(inv) ? 'inv.creditHeader' : 'inv.debitHeader'"), 'الهيدر مش بيتفرّع');
});

ok('العنوانين في القاموس بالعربي والإنجليزي', () => {
  assert.equal(ar['inv.debitTitle'], 'إشعار مدين — ورقة فرق');
  assert.equal(ar['inv.creditTitle'], 'إشعار دائن — ورقة فرق');
  for (const k of ['inv.debitTitle', 'inv.creditTitle', 'inv.debitHeader', 'inv.creditHeader']) {
    assert.ok(en[k] && !/[\u0600-\u06FF]/.test(en[k]), 'إنجليزي ناقص أو فيه عربي: ' + k);
  }
});

ok('الورقة مش بتتسمّى «فاتورة»', () => {
  assert.ok(!ar['inv.debitTitle'].includes('فاتورة') && !ar['inv.creditTitle'].includes('فاتورة'));
});

ok('اسم الملف يتبع النوع', () => {
  assert.ok(app.includes("'credit-note-'") && app.includes("'debit-note-'"), 'أسماء الملفات مش متفرّعة');
  assert.ok(app.includes("'إشعار-دائن'") && app.includes("'إشعار-مدين'"), 'اسم الملف العربي مش متفرّع');
});

console.log(`\n${pass} tests passed`);