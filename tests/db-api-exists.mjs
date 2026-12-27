// كل نداء على قاعدة البيانات لازم يكون دالة موجودة فعلًا.
// العيب اللي التست ده بيمنعه: زرار «امسحها» في كشف المورد كان بينادي db.delete،
// والدالة اسمها db.del — فالمستخدم يشوف شيت تأكيد بالأرقام الصح وبعدها
// «العملية مكملتش: db.delete is not a function» والسطر مايتشالش.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const root = new URL('..', import.meta.url);
const dbSrc = readFileSync(new URL('db.js', root), 'utf8');
const appSrc = readFileSync(new URL('app.js', root), 'utf8');

const exported = new Set();
for (const m of dbSrc.matchAll(/export\s+(?:const|let|var|function|async function)\s+([A-Za-z_$][\w$]*)/g)) exported.add(m[1]);

ok('db.js بيصدّر دالة del (مش delete)', () => {
  assert.ok(exported.has('del'), 'del مش مصدّرة');
  assert.ok(!exported.has('delete'), 'delete مش موجودة — أي نداء عليها هيفشل');
});

ok('كل db.<name>() في app.js موجودة في db.js', () => {
  const used = new Set();
  for (const m of appSrc.matchAll(/\bdb\.([A-Za-z_$][\w$]*)\s*\(/g)) used.add(m[1]);
  const missing = [...used].filter((n) => !exported.has(n));
  assert.deepEqual(missing, [], 'نداءات على دوال مش موجودة: ' + missing.join(', '));
});

ok('مفيش db.delete في الكود', () => {
  assert.ok(!/\bdb\.delete\s*\(/.test(appSrc), 'لسه فيه db.delete');
});

console.log(`\n${pass} اختبار ناجح (نداءات قاعدة البيانات)`);
