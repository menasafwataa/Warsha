// نصوص واجهة كانت مكتوبة عربي جوّه الشاشة فبتفضل عربي في الوضع الإنجليزي:
// سطر أمر في كارت العميل («2 وحدة · تصنيع · مفوتَرة»)، عنوان «مرتجع لمورد: …»، وحجم النسخة («182 ك.ب»).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const ar = dictionary('ar');
const en = dictionary('en');

ok('سطر الأمر في كارت العميل بيتكتب من القاموس', () => {
  assert.ok(/t\('ord\.units', \{ n: \(o\.units \|\| \[\]\)\.length \}\)/.test(app), 'عدد الوحدات مش من القاموس');
  assert.ok(/t\('ord\.invoicedTag'\)/.test(app), 'وسم «مفوتَرة» مش من القاموس');
  assert.ok(!/\} وحدة · \$\{statusName/.test(app), 'لسه «وحدة» مكتوبة في الشاشة');
});

ok('عنوان مرتجع المورد بيتكتب من القاموس', () => {
  assert.ok(/t\('ret\.toSupplier', \{ n: s\.name \}\)/.test(app), 'العنوان مش من القاموس');
  assert.ok(!/<h2>مرتجع لمورد:/.test(app), 'لسه العنوان مكتوب عربي في الشاشة');
});

ok('حجم النسخة بالمفرد الصحيح في اللغتين', () => {
  assert.ok(/t\('size\.kb', \{ n: arDigits/.test(app), 'ك.ب مش من القاموس');
  assert.ok(/t\('size\.mb', \{ n: arDigits/.test(app), 'م.ب مش من القاموس');
  assert.equal(en['size.kb'], '{n} KB');
  assert.equal(en['size.mb'], '{n} MB');
});

ok('مفاتيح اللغتين موجودة', () => {
  for (const k of ['ret.toSupplier', 'ord.invoicedTag', 'size.kb', 'size.mb']) {
    assert.ok(ar[k], 'ناقص عربي: ' + k);
    assert.ok(en[k], 'ناقص إنجليزي: ' + k);
    assert.ok(!/[\u0600-\u06FF]/.test(en[k]), 'إنجليزي فيه عربي: ' + k);
  }
});

console.log(`\n${pass} tests passed`);
