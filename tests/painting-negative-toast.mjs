// توست الدهان بعد الحفظ بيقول إن الرصيد بقى سالب
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewPainting(');
const body = app.slice(start, app.indexOf('function orderForDoc(', start));
assert.ok(body.includes("t('paint.savedNegative'"), 'التوست مش بيقول السالب');
assert.ok(body.includes('wentNegative'), 'مفيش حساب للرصيد بعد الحفظ');
const iNeg = body.indexOf('wentNegative');
assert.ok(body.indexOf("db.put('paintings'") < iNeg, 'الحساب بعد الحفظ مش قبله');
assert.ok(/'paint\.savedNegative': '[^']*\{list\}/.test(i18n), 'مفتاح عربي ناقص');
assert.ok(i18n.includes('The batch was saved, but the balance is now negative: {list}'), 'مفتاح إنجليزي ناقص');
console.log('\n✓ 5 اختبار ناجح (توست الدهان)\n');
