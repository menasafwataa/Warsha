// الأمر المحفوظ: «إيه الناقص» بيتحدّث مع الإعدادات، مش لقطة قديمة
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) بانر العرض في شاشة الأمر بيحسب النقص من الإعدادات الحالية
const quoteView = app;
assert.ok(/const live = computeOrder\(applyColourPrices\(draftFromOrder\(order\), state\.settings\), state\.settings\)/.test(quoteView), 'بانر العرض لسه بيقرا missingPrices المحفوظة');
assert.ok(/miss = \(live\.cost\.missing \|\| \[\]\)/.test(quoteView), 'النقص مش بيتحدّث من الحساب الحالي');
ok('بانر «التكلفة ناقصة» بيتحسب من الإعدادات الحالية');

// ٢) كارت الربح: النقص من الحساب الحالي، والأرقام من النسخة المحفوظة
const profit = app.slice(app.indexOf('function profitCard(o)'), app.indexOf('function profitCard(o)') + 2500);
assert.ok(/const costMissing = \(c && Array\.isArray\(c\.missing\)\)/.test(profit), 'كارت الربح لسه بيقدّم costMissing المحفوظ');
assert.ok(/liveComplete/.test(profit), 'كارت الربح مش بيعتبر إن الحساب الحالي شايف نقص');
assert.ok(/Number\(o\.costTotal\) > 0/.test(profit), 'التكلفة لازم تفضل من النسخة المحفوظة');
ok('كارت الربح: النقص حالي والتكلفة محفوظة');

console.log(`\n✓ ${n} اختبار ناجح (النقص حالة مش لقطة)`);
