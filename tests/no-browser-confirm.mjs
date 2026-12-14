// التأكيدات في التطبيق، مش confirm بتاع المتصفح.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) مفيش confirm بتاع المتصفح (كلمة التأكيد confirmWord مش بتتلمس)
const bare = [...app.matchAll(/(?<![\w.])confirm\(/g)];
assert.equal(bare.length, 0, 'لسه فيه confirm بتاع المتصفح: ' + bare.length);
ok('مفيش confirm بتاع المتصفح في app.js');

// ٢) الشيت موجود وبيستخدم dialog في التطبيق
const helper = app.slice(app.indexOf('function confirmSheet('), app.indexOf('function confirmSheet(') + 1200);
assert.ok(/document\.createElement\('dialog'\)/.test(helper), 'التأكيد مش شيت في التطبيق');
assert.ok(/showModal\(\)/.test(helper), 'الشيت مش بيتفتح');
assert.ok(/finish\(false\)/.test(helper), 'الإلغاء مش بيرجّع لا');
ok('confirmSheet شيت في التطبيق وبيرجّع قرار');

// ٣) كل تأكيد بيمر من الشيت
const uses = [...app.matchAll(/await confirmSheet\(/g)].length;
assert.ok(uses >= 25, 'فيه تأكيدات لسه ماشية على المتصفح: ' + uses);
ok(`${uses} تأكيد بيمر من الشيت`);

// ٤) مفيش تأكيد جوه دالة مش async (await بره async = خطأ وقت التشغيل)
assert.ok(!/onclick = \(ev\) => \{\n\s+const action = ev\.target\.closest\('\[data-touch-action\]'\)/.test(app), 'قائمة اللمس لسه مش async');
ok('كل اللي فيه تأكيد بقى async');

console.log(`\n${n} اختبار ناجح (التأكيد في التطبيق)`);
