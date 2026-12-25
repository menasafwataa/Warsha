// التقارير مش مدفوعة: الضريبة والتحصيل مفتوحين، والمدفوع تحليل الأرباح بس
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewReports()');
// الشاشة كبرت (كارت الربح لكل عميل/صنف) — نافذة أوسع
const body = app.slice(start, start + 16000);
assert.ok(!/if \(!hasPro\(state\.settings, 'profits'\)\) \{ view\(\)\.innerHTML = proGate/.test(body), 'شاشة التقارير لسه مقفولة بالكامل');
assert.ok(body.includes("tax.rep.title"), 'قسم الضريبة مش موجود');
assert.ok(/hasPro\(state\.settings, 'profits'\) \? \(\(\) =>/.test(body), 'تحليل الأرباح مش هو المدفوع');
// ٢٥ ديسمبر: المبيعات وعدد الأوامر بقوا في المجاني، والأرباح لسه مقفولة —
// البوابة بقت جوه كتلة المبيعات بدل ما تكون بديل كامل للكارت.
assert.ok(/proGate\('profits'/.test(body), 'مفيش بوابة على تحليل الأرباح');
assert.ok(body.includes('المبيعات'), 'المبيعات مش ظاهرة في المجاني');
console.log('\n✓ 4 اختبار ناجح (التقارير مجانًا والضريبة مفتوحة)\n');
