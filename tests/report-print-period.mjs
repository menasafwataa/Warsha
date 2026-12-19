// طباعة تقرير الفترة لازم تكتب الفترة في الترويسة
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.match(src, /printReport\(view\(\), \{ title: 'تقرير الفترة', period: `من \$\{arDate\(from\)\} لـ \$\{arDate\(to\)\}` \}\)/,
  'طباعة التقرير بتمرر الفترة');
assert.match(src, /printReport\(root, opts = \{\}\)/, 'printReport بتاخد opts');
console.log('\n✓ 2 اختبار ناجح (ترويسة تقرير الفترة)\n');
