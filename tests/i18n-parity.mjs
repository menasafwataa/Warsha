// كل مفتاح في العربي لازم يكون له إنجليزي — ده اللي بيمنع نص يفضل عربي في الوضع الإنجليزي
import assert from 'node:assert/strict';
import fs from 'node:fs';

const s = fs.readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const arBlock = s.slice(s.indexOf('ar: {'), s.indexOf('en: {'));
const enBlock = s.slice(s.indexOf('en: {'), s.indexOf('\n};', s.indexOf('en: {')));
const keys = (t) => new Set([...t.matchAll(/'([a-z0-9_.]+)':/g)].map((m) => m[1]));
const A = keys(arBlock), E = keys(enBlock);
assert.ok(A.size > 1000, 'القاموس العربي مقروء');
assert.ok(E.size > 1000, 'القاموس الإنجليزي مقروء');
const missing = [...A].filter((k) => !E.has(k));
assert.deepEqual(missing, [], `مفاتيح عربي من غير إنجليزي: ${missing.slice(0, 10).join(', ')}`);
const extra = [...E].filter((k) => !A.has(k));
assert.deepEqual(extra, [], `مفاتيح إنجليزي من غير عربي: ${extra.slice(0, 10).join(', ')}`);

// مفيش قيمة إنجليزية فاضية أو لسه عربي
const enPairs = [...enBlock.matchAll(/'([a-z0-9_.]+)':\s*'((?:\\.|[^'\\])*)'/g)];
const emptyOrArabic = enPairs.filter(([, k, v]) => !v.trim() || /[\u0600-\u06FF]/.test(v));
assert.deepEqual(emptyOrArabic.map(([, k]) => k), [], 'قيم إنجليزي فاضية أو عربي');

console.log(`\n✓ 5 اختبار ناجح (تطابق القاموس: ${A.size} مفتاح)\n`);
