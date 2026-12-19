// حفظ الصيانة لازم ينقل على الطلب المحفوظ: permitLeaving قبل تغيير الهاش
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = src.indexOf("if (b.id === 'saveM')");
assert.ok(start > 0, 'لقيت هاندلر حفظ الصيانة');
const block = src.slice(start, start + 3000);
const iPermit = block.indexOf('permitLeaving()');
const iTarget = block.indexOf('const target = `#/maintenance/${rec.id}`');
assert.ok(iPermit > 0, 'الحفظ بينادي permitLeaving');
assert.ok(iTarget > 0, 'الحفظ بيحسب هدف النقل');
assert.ok(iPermit < iTarget, 'permitLeaving قبل النقل — مش بعده');
console.log('\n✓ 3 اختبار ناجح (حفظ الصيانة بينقل)\n');
