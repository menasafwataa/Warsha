// قايمة الأوامر: «المزيد» بيظهر فعلًا + البحث برقم الأمر بأي شكل
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

let n = 0; const ok = (m) => { n += 1; console.log('✓ ' + m); };

// 1) زرار المزيد مربوط بالنتيجة، مش بيان لوحده بعد فاصلة منقوطة
const listFn = app.slice(app.indexOf('function ordersListRows('), app.indexOf('function customersListHTML('));
assert.ok(/\}\)\.join\(''\)\s*\+\s*moreBtn;/.test(listFn), 'زرار «المزيد» مش مضاف على النتيجة');
assert.ok(!/\}\)\.join\(''\);\s*\n\s*\+\s*moreBtn;/.test(listFn), 'زرار «المزيد» لسه بيان لوحده');
ok('«المزيد» بيترجع مع القايمة');

// 2) تطبيع البحث + مطابقة رقم الأمر
assert.ok(/const normQ = /.test(listFn), 'مفيش تطبيع للبحث');
assert.ok(/\.replace\(\/#\/g/.test(listFn), 'علامة # مش بتتشال');
assert.ok(/replace\(\/أمر\|رقم\/g/.test(listFn), 'كلمة «أمر»/«رقم» مش بتتشال');
assert.ok(/num === String\(Number\(qn\)\)/.test(listFn), 'رقم الأمر مش بيتطابق');
ok('البحث بيطبّع # و«أمر» و«رقم» وبيطابق رقم الأمر');

console.log(`\n✓ ${n} اختبار ناجح (قايمة الأوامر: تحميل وبحث)`);
