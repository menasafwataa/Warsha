// نص شاشة العملات لازم يوصف اللي البرنامج بيعمله فعلًا: عملة الورشة اختيار، الأرقام بتتخزن زي ما هي،
// والمستندات القديمة بتفضل بعملتها. كان بيقول «الجنيه هو عملة الحساب وكل حاجة بتتخزن بالجنيه».
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { t } from '../i18n.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const ar = t('cur.sub', null, 'ar');
const en = t('cur.sub', null, 'en');
assert.ok(!/الجنيه المصري هو عملة الحساب/.test(ar), 'النص العربي لسه بيقول الجنيه هو عملة الحساب');
assert.ok(!/EGP is the accounting currency/.test(en), 'النص الإنجليزي لسه بيقول EGP هو عملة الحساب');
assert.ok(/عملة الورشة هي عملة الحساب/.test(ar), 'النص العربي مش بيقول إن عملة الورشة هي عملة الحساب');
assert.ok(/مفيش تحويل/.test(ar), 'النص العربي مش بيقول إن مفيش تحويل');
assert.ok(/بتتخزن زي ما بتكتبها/.test(ar), 'النص العربي مش بيقول إن الأرقام بتتخزن زي ما هي');
assert.ok(/بتفضل بعملتها/.test(ar), 'النص العربي مش بيقول إن المستندات القديمة بتفضل بعملتها');
assert.ok(/workshop currency is the account currency/.test(en) && /no conversion/.test(en) && /keep the currency/.test(en), 'النص الإنجليزي ناقص');
ok('نص شاشة العملات بيوصف السلوك الحالي في اللغتين');

// ٢) خانة سعر التحويل ما تقولش «جنيه» — تقول عملة الورشة
const arRate = t('cur.rate', { cur: 'ر.س' }, 'ar');
const enRate = t('cur.rate', { cur: 'SAR' }, 'en');
assert.ok(!/جنيه/.test(arRate), 'خانة السعر لسه بتقول جنيه: ' + arRate);
assert.ok(arRate.includes('ر.س'), 'خانة السعر مش بتاخد عملة الورشة: ' + arRate);
assert.ok(!/EGP/.test(enRate), 'خانة السعر الإنجليزي لسه EGP: ' + enRate);
assert.ok(enRate.includes('SAR'), 'خانة السعر الإنجليزي مش بتاخد العملة: ' + enRate);
const app2 = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/t\('cur\.rate', \{ cur: curLabel\(\) \}\)/.test(app2), 'الشاشة مش بتمرّر عملة الورشة لخانة السعر');
ok('خانة سعر التحويل بتاخد عملة الورشة');

// ٣) نصوص الكيلو/المتر ما تقولش «ج» — تاخد عملة الورشة
const est = t('profit.estimate', { n: '2', p: '95', cur: 'ر.س' }, 'ar');
assert.ok(!/ج\//.test(est) && est.includes('ر.س'), 'نص القطاع التقديري لسه «ج»: ' + est);
const bc = t('ord.belowCost', { diff: '10', cur: 'ر.س' }, 'ar');
assert.ok(!/ج\//.test(bc) && bc.includes('ر.س'), 'نص أقل من التكلفة لسه «ج»: ' + bc);
const bcw = t('ord.belowCostWhy', { price: '1,000', cost: '1,100', cur: 'ر.س' }, 'ar');
assert.ok(!/ ج /.test(bcw) && !/ج\//.test(bcw) && bcw.includes('ر.س'), 'شرح أقل من التكلفة لسه «ج»: ' + bcw);
const app3 = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(!/سعر الكيلو \(ج\/كجم\)/.test(app3), 'خانة سعر الكيلو لسه (ج/كجم)');
// v1072: التسمية بقت من القاموس (buy.pricePerKg) — نفس الرمز من curLabel()، ومفيش حرف عملة ثابت
assert.ok(/t\('buy\.pricePerKg', \{ c: curLabel\(\) \}\)/.test(app3), 'خانة سعر الكيلو مش بتاخد عملة الورشة');
const i18nKg = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(/'buy\.pricePerKg': '[^']*\{c\}[^']*'/.test(i18nKg), 'تسمية سعر الكيلو في القاموس مش بتاخد {c}');
assert.ok(!/'buy\.pricePerKg': '[^']*(\(ج\)|جنيه|EGP)/.test(i18nKg), 'تسمية سعر الكيلو فيها حرف عملة ثابت');
ok('نصوص الكيلو والمتر بتاخد عملة الورشة');

console.log(`${n} اختبار ناجح (نص العملات مطابق للسلوك)`);
