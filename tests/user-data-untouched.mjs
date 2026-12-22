// أي نص جاي من بيانات المستخدم ما يعديش على القاموس أصلًا.
// قبل كده اسم عميل مفتاحه في القاموس كان بيتترجم في الشاشة، والاسم في الفاتورة يختلف عن الكشف.
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { AR_EN, translateDom } from '../en-extra.js';

// مفتاح مزيف في القاموس — أقوى من أي اسم حقيقي
const FAKE = 'اسم عميل تجريبي للاختبار';
AR_EN[FAKE] = 'Fake Customer Name';

const html = `
  <div id="v">
    <div class="name">${FAKE}</div>
    <div data-noi18n>${FAKE}</div>
    <div><span>${FAKE}</span></div>
  </div>`;
const dom = new JSDOM(html);
globalThis.document = dom.window.document; globalThis.NodeFilter = dom.window.NodeFilter;
const v = dom.window.document.getElementById('v');

translateDom(v, 'en');
const [nameEl, marked, plain] = v.children;

assert.equal(nameEl.textContent, FAKE, 'اسم في .name اتترجم — بيانات المستخدم');
assert.equal(marked.textContent, FAKE, 'نص داخل data-noi18n اتترجم');
assert.equal(plain.textContent, 'Fake Customer Name', 'النص العادي ما اتْرجمش — القاموس واقف');

console.log('\n✓ 3 اختبار ناجح (بيانات المستخدم ما بتعديش على القاموس)\n');
