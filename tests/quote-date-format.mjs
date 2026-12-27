// شاشة المقايسة كانت بتعرض تاريخ النسخة مرة «2026-12-27» ومرة «27 ديسمبر 2026» في نفس الشاشة.
// التاريخ في الشاشة العربية عربي في كل مكان.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i = app.indexOf('أحدث نسخة');
const block = app.slice(i, i + 700);
assert.ok(!/\$\{esc\(st\.latest\.date\)\}/.test(block), 'تاريخ أحدث نسخة لسه خام');
assert.ok(/arDate\(String\(st\.latest\.date\)\.slice\(0, 10\)\)/.test(block), 'تاريخ أحدث نسخة مش منسّق');
assert.ok(/arDate\(String\(st\.approved\.approved\.at\)\.slice\(0, 10\)\)/.test(block), 'تاريخ النسخة المعتمدة مش منسّق');
console.log('✓ 3 اختبار ناجح (تاريخ المقايسة)');
