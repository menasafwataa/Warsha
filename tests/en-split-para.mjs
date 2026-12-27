// فقرة شرح طويلة متقسّمة على أكتر من عنصر (علامة ** جوّاها <b>) لازم تتترجم كسطر كامل.
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { translateDom } from '../en-extra.js';

const ar = 'كاترا بيخصم من <b>الفتحة</b>، والحلق نفسه = الفتحة + ١١٦ مم في العرض والارتفاع. لو البرنامج بياخد مقاس الحلق كأساس، الأرقام دي هتطلع غلط ٥٨ مم في كل اتجاه.';
const dom = new JSDOM(`<div id="v"><p>${ar}</p></div>`);
globalThis.document = dom.window.document; globalThis.NodeFilter = dom.window.NodeFilter;
const el = dom.window.document.getElementById('v');
const before = el.textContent;

translateDom(el, 'ar');
assert.equal(el.textContent, before, 'العربي اتغيّر — ممنوع');

translateDom(el, 'en');
const out = el.textContent;
assert.ok(!/[\u0600-\u06FF]/.test(out), 'لسه فيه عربي: ' + out);
assert.ok(/Catra deducts from the/.test(out), 'الفقرة ما اتْرجمتش: ' + out);
console.log('\n✓ 3 اختبار ناجح (فقرة متقسّمة)\n');
