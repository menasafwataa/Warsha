// ورقة إنجليزية ما ينفعش يطلع فيها لون عربي من قايمة البرنامج («Sliding window · 2 doors · أبيض»).
// الاسم المتولّد تلقائيًا بيتترجم، والاسم اللي الورشة كتبته بيفضل زي ما هو.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { partsLabel } from '../en-extra.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) ألوان القايمة الثابتة بتتترجم
assert.equal(partsLabel('أبيض', 'en'), 'White', 'أبيض → White');
assert.equal(partsLabel('أسود', 'en'), 'Black', 'أسود → Black');
assert.equal(partsLabel('رصاصي', 'en'), 'Grey', 'رصاصي → Grey');
ok('ألوان القايمة الثابتة بتتترجم في الورقة الإنجليزية');

// ٢) لون الورشة اللي سمّته بنفسها بيفضل زي ما هو
assert.equal(partsLabel('لون خاص للورشة', 'en'), 'لون خاص للورشة', 'لون الورشة ما بيتغيّرش');
assert.equal(partsLabel('أبيض', 'ar'), 'أبيض', 'في العربي زي ما هو');
ok('لون الورشة بيفضل زي ما هو، والعربي ما بيتغيّرش');

// ٣) عرض السعر والفاتورة بيستخدموا الترجمة دي في أسماء البنود
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/partsLabel\(it\.colour, 'en'\)/.test(app), 'عرض السعر لسه بيطبع اللون زي ما هو');
assert.ok(/esc\(docItemName\(l, getLang\(\)\)\)/.test(app), 'بنود الفاتورة لسه باسمها العربي في ورقة إنجليزية');
assert.ok(/partsLabel\(l\.color, 'en'\)/.test(app), 'لون بند الفاتورة لسه عربي');
ok('عرض السعر والفاتورة بيترجموا اللون واسم البند');

console.log(`${n} اختبار ناجح (ورقة إنجليزية بلغة واحدة)`);
