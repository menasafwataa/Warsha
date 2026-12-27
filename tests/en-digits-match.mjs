// السطر اللي فيه أرقام عربي-هندي (٣٠٠) لازم يطابق القاموس المكتوب باللاتيني (300).
// ده كان بيخلّي فقرات كاملة تفضل عربي في الوضع الإنجليزي وهي متْرجمة في القاموس.
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { translateDom } from '../en-extra.js';

const dom = new JSDOM('<div id="v">لوجو الورشة (PNG/JPG، أقل من ٣٠٠ كيلو)</div>');
globalThis.document = dom.window.document; globalThis.NodeFilter = dom.window.NodeFilter;
const el = dom.window.document.getElementById('v');

const ar = el.textContent;
translateDom(el, 'ar');
assert.equal(el.textContent, ar, 'العربي اتغيّر — ممنوع');

translateDom(el, 'en');
assert.equal(el.textContent, 'Workshop logo (PNG/JPG, under 300 KB)', 'السطر ما اتْرجمش بعد تحويل الأرقام');

// المفتاح اللاتيني المباشر لسه شغال
const dom2 = new JSDOM('<div id="v">لوجو الورشة (PNG/JPG، أقل من 300 كيلو)</div>');
globalThis.document = dom2.window.document;
const el2 = dom2.window.document.getElementById('v');
translateDom(el2, 'en');
assert.equal(el2.textContent, 'Workshop logo (PNG/JPG, under 300 KB)', 'المفتاح المباشر وقع');
console.log('\n✓ 3 اختبار ناجح (المطابقة بعد تحويل الأرقام)\n');
