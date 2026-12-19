// إشارة السالب لازم تبقى قبل الرقم في كل المطبوعات (كانت بتطلع «500 ج -»)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { egpMinus, egpMinusIn } from '../model.js';

// العلامة جوه نفس النص وقبل الرقم (مع عزل اتجاه) — مش نص منفصل يتقلب في الـRTL
const m = egpMinus(500);
assert.ok(m.includes('−'), 'فيها علامة سالب');
assert.ok(m.indexOf('−') < m.search(/[0-9٠-٩]/), 'العلامة قبل الرقم في نفس النص');
assert.ok(m.includes('\u2066') && m.includes('\u2069'), 'معزولة اتجاهيًا (LRI/PDI)');
assert.equal(egpMinus(0), egpMinus(0));
assert.ok(!egpMinus(0).includes('−'), 'مفيش «−0»');

const inv = { currency: 'USD' };
const mi = egpMinusIn(inv, 250);
assert.ok(mi.includes('$') || mi.includes('USD'), 'بعملة المستند نفسه');
assert.ok(mi.indexOf('−') < mi.search(/[0-9٠-٩]/), 'العلامة قبل الرقم');

// ممنوع في الكود أي «− » منفصلة قبل مبلغ في سطر خصم/فاتورة
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const bad = [...app.matchAll(/−\s\$\{egp\(/g)];
assert.equal(bad.length, 0, 'مفيش «− ${egp(...)}» في الكود — استخدم egpMinus/egpMinusIn');

console.log('\n✓ 6 اختبار ناجح (إشارة السالب قبل الرقم)\n');
