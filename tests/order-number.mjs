// رقم أمر مسلسل مقروء: في القايمة وعلى الورقة، مش معرّف قاعدة بيانات
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/function nextOrderNumber\(\)/.test(app), 'مفيش مولّد رقم');
assert.ok(/async function ensureOrderNumbers\(\)/.test(app), 'مفيش ترقيم للأوامر القديمة');
assert.ok(/await ensureOrderNumbers\(\);/.test(app), 'الترقيم مش بيتنفذ عند التحميل');
assert.ok(/if \(!\(Number\(next\.number\) > 0\)\) next\.number = nextOrderNumber\(\)/.test(app), 'الحفظ مش بيدّي رقم');
assert.ok(/String\(\(o && o\.number\) \|\| String\(r\.id\)\.split\('-'\)\.pop\(\)\)/.test(app), 'القايمة لسه بتعرض المعرّف');
assert.ok(/function orderDocNo\(order = \{\}\) \{\n  if \(order\.number != null/.test(app), 'الورقة مش بتستخدم الرقم');
console.log('\n✓ 6 اختبار ناجح (رقم الأمر)\n');
