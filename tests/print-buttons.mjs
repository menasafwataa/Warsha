// زرار الطباعة على شاشة أمر التشغيل وشاشة عرض السعر، ورأس الجدول بيتكرر في صفحة ٢.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const order = app.slice(app.indexOf('function viewOrder(id)'), app.indexOf('function viewOrder(id)') + 20000);
const quote = app.slice(app.indexOf('function viewQuote(orderId)'), app.indexOf('function viewQuote(orderId)') + 20000);

ok('أمر التشغيل فيه زرار طباعة بيوصل لورقة أمر التشغيل', () => {
  assert.ok(/id="orderPrint"/.test(order), 'مفيش زرار طباعة');
  assert.ok(/print\/workorder/.test(order), 'الزرار مش بيوصل للورقة');
});

ok('عرض السعر فيه زرار طباعة', () => {
  assert.ok(/id="qPrint"/.test(quote), 'مفيش زرار طباعة على العرض');
  assert.ok(/print\/quote/.test(quote), 'الزرار مش بيوصل للورقة');
});

ok('الزرار بيفتح نافذة الطباعة على طول', () => {
  assert.ok((app.match(/state\.printOnOpen = true/g) || []).length >= 2, 'الزرار مش بيقول للورقة تطبع');
  assert.ok(/if \(state\.printOnOpen\) \{/.test(app), 'الورقة مش بتقرا الطلب');
});

ok('رأس الجدول رأس جدول حقيقي في الطباعة (بيتكرر)', () => {
  assert.ok(/thead \{ display: table-header-group !important; \}/.test(css), 'thead مش مثبّت كرأس جدول');
  assert.ok(/break-inside: avoid; page-break-inside: avoid;/.test(css), 'الصفوف بتتقطع');
});

ok('الجدول نفسه display: table في الطباعة', () => {
  assert.ok(/table \{ display: table !important; \}/.test(css), 'الجدول ممكن يتحول block');
});

console.log(`\n✓ ${pass} اختبار ناجح (طباعة أمر التشغيل والعرض)`);
