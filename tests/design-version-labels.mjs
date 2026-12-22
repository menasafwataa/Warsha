// سجل إصدارات الرسم: الوحدة برقمها مش بكودها، والمقارنة محتاجة نسختين
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { diffSnapshots, summarize } from '../designlog.js';

const before = { units: [{ id: 'u-mxuhbpd0-wnp57', widthCm: 100 }, { id: 'u-b', widthCm: 80 }] };
const after = { units: [{ id: 'u-mxuhbpd0-wnp57', widthCm: 120 }, { id: 'u-b', widthCm: 80 }] };
const diff = diffSnapshots(before, after);
const line = summarize(diff);
assert.ok(!/u-mxuhbpd0/.test(line), 'الكود الداخلي لسه بيطلع: ' + line);
assert.ok(/وحدة 1/.test(line), 'الوحدة بتتسمى برقمها: ' + line);

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(app.includes("t('ver.needTwo')"), 'مفيش رسالة للنسخة الواحدة');
assert.ok(/revs\.length < 2/.test(app), 'المقارنة مش مربوطة بعدد النسخ');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(i18n.includes("'ver.needTwo': 'المقارنة محتاجة نسختين"), 'المفتاح العربي ناقص');
assert.ok(i18n.includes("'ver.needTwo': 'Comparing needs at least two versions"), 'المفتاح الإنجليزي ناقص');
console.log('\n✓ 6 اختبار ناجح (تسمية نسخ الرسم)\n');
