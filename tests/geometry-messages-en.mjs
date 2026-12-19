// رسالة القطاع الناقص بلغة البرنامج
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const g = readFileSync(new URL('../geometry.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/export function setGeometryLang/.test(g), 'مفيش ضبط لغة للقياس');
assert.ok(/missing: \(name, parts, what, leaves\) => `\$\{name\}: missing/.test(g), 'الرسالة الإنجليزية ناقصة');
assert.ok(/setGeometryLang\(getLang\(\)\)/.test(app), 'app مش بيضبط لغة القياس');
assert.ok(!/ناقص \$\{parts\.join/.test(g), 'الرسالة العربية لسه متكتبة بالإيد في الكود');
console.log('\n✓ 4 اختبار ناجح (رسائل القياس باللغة)\n');
