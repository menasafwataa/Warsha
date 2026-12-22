// سطور قواعد التخصيم في أمر الشغل: عربي في العربي، وإنجليزي في الإنجليزي — والأرقام زي ما هي.
import assert from 'node:assert/strict';
import { equationFor } from '../equations.js';
import { setLang } from '../i18n.js';

const rule = { base: 'W', offset: 0.7, div: 2 };

setLang('ar');
const ar = equationFor('sashW', rule);
assert.ok(/عرض الضرفة/.test(ar.text), 'العربي ضاع: ' + ar.text);

setLang('en');
const en = equationFor('sashW', rule);
assert.ok(!/[\u0600-\u06FF]/.test(en.text), 'لسه فيه عربي: ' + en.text);
assert.ok(/sash width/.test(en.text), 'الاسم الإنجليزي ناقص: ' + en.text);
assert.ok(/mm/.test(en.text), 'الوحدة ناقصة: ' + en.text);

setLang('ar');
assert.ok(/عرض الضرفة/.test(equationFor('sashW', rule).text), 'العربي ما رجعش بعد التبديل');
console.log('\n✓ 4 اختبار ناجح (سطور القواعد بلغتين)\n');
