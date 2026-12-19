// كارت تأكيد واحد، وبيتقفل مع تغيير الشاشة، وقايمة الأوامر الفاضية بتقول الصح
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

assert.ok(/const stale = document\.getElementById\('confirmAsk'\)/.test(app), 'مفيش قفل لكارت قديم');
assert.ok(/d\.__finish = finish/.test(app), 'الكارت مش قابل للقفل من برّه');
const routeStart = app.indexOf('function route() {');
const routeBody = app.slice(routeStart, routeStart + 700);
assert.ok(/staleAsk\.__finish\(false\)/.test(routeBody), 'التنقل مش بيقفل الكارت');
assert.ok(/ord\.emptyNew/.test(app), 'رسالة الورشة الفاضية مش موجودة');
assert.ok(i18n.includes("'ord.emptyNew': 'مفيش أوامر لسه"), 'المفتاح العربي ناقص');
assert.ok(/setTimeout\(\(\) => \{\n  try \{\n    const v = view\(\);\n    if \(!v \|\| !\/بيحمّل/.test(app), 'مفيش حارس أول فتح');
console.log('\n✓ 6 اختبار ناجح (دورة حياة كارت التأكيد)\n');
