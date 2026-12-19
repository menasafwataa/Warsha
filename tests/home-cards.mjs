// الرئيسية: مفيش كارتين بيروحوا لنفس الشاشة، والكود مش متكرر في اسم القطاع،
// وسطر نسخة الرسم مش ISO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('كارت واحد لشاشة البليسيه والتند', () => {
  const n = (app.match(/artCard\('#\/shading'/g) || []).length;
  assert.equal(n, 1, `فيه ${n} كارت لنفس الشاشة`);
});

ok('كود القطاع مايتكررش في الاسم', () => {
  assert.ok(/!String\(b\.profileName \|\| ''\)\.includes\(b\.code\)/.test(app), 'الكود بيتكرر');
});

ok('تاريخ نسخة الرسم مقروء مش ISO', () => {
  assert.ok(/function revDate\(iso\)/.test(app), 'مفيش دالة تاريخ');
  assert.ok(/revDate\(r\.at\)/.test(app), 'لسه بيطبع ISO');
  assert.ok(!/String\(r\.at\)\.slice\(0, 16\)\.replace\('T', ' '\)/.test(app), 'لسه فيه القص الخام');
});

console.log(`\n✓ ${pass} اختبار ناجح (الرئيسية وسطر النسخة)`);
