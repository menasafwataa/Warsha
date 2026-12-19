// التقارير مش مدفوعة: الضريبة والتحصيل مفتوحين، والمدفوع تحليل الأرباح بس
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewReports()');
const body = app.slice(start, start + 9000);
assert.ok(!/if \(!hasPro\(state\.settings, 'profits'\)\) \{ view\(\)\.innerHTML = proGate/.test(body), 'شاشة التقارير لسه مقفولة بالكامل');
assert.ok(body.includes("tax.rep.title"), 'قسم الضريبة مش موجود');
assert.ok(/hasPro\(state\.settings, 'profits'\) \? \(\(\) =>/.test(body), 'تحليل الأرباح مش هو المدفوع');
assert.ok(body.includes(": proGate('profits'"), 'مفيش بوابة على كارت الأرباح');
console.log('\n✓ 4 اختبار ناجح (التقارير مجانًا والضريبة مفتوحة)\n');
