// الكاش القديم: البرنامج كان بيقف على «بيحمّل…» ٩٠ ثانية عند أي مستخدم عنده
// كاش قديم (sanaie-v575 جنب v576). الاختبار بيمنع رجوع العلّة دي.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sw = read('sw.js');
const html = read('index.html');
const app = read('app.js');

ok('الـsw بيمسح كل كاش قديم وبياخد المكان فورًا', () => {
  assert.ok(/caches\.keys\(\)[\s\S]{0,160}filter\(\(k\) => k !== CACHE\)[\s\S]{0,80}caches\.delete/.test(sw),
    'الـactivate مش بيمسح الكاشات القديمة');
  assert.ok(/self\.skipWaiting\(\)/.test(sw), 'مفيش skipWaiting');
  assert.ok(/self\.clients\.claim\(\)/.test(sw), 'مفيش clients.claim');
  assert.ok(/SKIP_WAITING/.test(sw), 'الـsw مش بيسمع رسالة التحديث');
});

ok('الصفحة بتطلب من النسخة الجديدة تاخد المكان', () => {
  assert.ok(/reg\.update\(\)/.test(app), 'مفيش فحص تحديث صريح');
  assert.ok(/postMessage\(\{ type: 'SKIP_WAITING' \}\)/.test(app), 'الصفحة مش بتبلّغ النسخة الجديدة');
});

ok('حرس فتح: زرار تحديث بدل شاشة تحميل أبدية', () => {
  assert.ok(/bootHard/.test(html), 'مفيش زرار تحديث بعد ٨ ثواني');
  assert.ok(/unregister\(\)/.test(html), 'زرار التحديث مش بيشيل الـsw');
  assert.ok(/indexOf\('sanaie-'\) === 0/.test(html), 'زرار التحديث مش بيمسح الكاش');
});

console.log(`\n✓ ${pass} اختبار ناجح (الكاش القديم)`);
