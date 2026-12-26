// مرحلة توحيد الأرقام/الوحدات في الوضع الإنجليزي: لازم تشتغل في الإنجليزي بس،
// والعربي ما يتغيّرش حرف. أي كسر في العربي أسوأ من سيب نص إنجليزي.
import { JSDOM } from 'jsdom';
import { translateDom, enNormalize } from '../en-extra.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('  ✓', name); } else { fail++; console.log('  ✗', name); } };

// ١) الدالة نفسها
ok('٦ مم → 6 mm', enNormalize('زجاج سنجل ٦ مم') === 'زجاج سنجل 6 mm');
ok('45 مم → 45 mm', enNormalize('45 مم') === '45 mm');
ok('148 ج → 148 EGP', enNormalize('148 ج') === '148 EGP');
ok('3.17 م² → 3.17 m²', enNormalize('3.17 م²') === '3.17 m²');
ok('59.69٪ → 59.69%', enNormalize('59.69٪') === '59.69%');
ok('«19 مستهلك» ما بيتلمسش (مش وحدة)', enNormalize('19 مستهلك من غير سعر') === '19 مستهلك من غير سعر');

// ٢) العربي ما بيتغيّرش على الشاشة
const domAr = new JSDOM('<div id="v">زجاج سنجل ٦ مم · 148 ج · 3.17 م²</div>');
globalThis.document = domAr.window.document; globalThis.NodeFilter = domAr.window.NodeFilter;
const arEl = domAr.window.document.getElementById('v');
translateDom(arEl, 'ar');
ok('الوضع العربي: النص زي ما هو', arEl.textContent === 'زجاج سنجل ٦ مم · 148 ج · 3.17 م²');

// ٣) الإنجليزي بيتغيّر
const domEn = new JSDOM('<div id="v">زجاج سنجل ٦ مم · 148 ج · 3.17 م²</div>');
globalThis.document = domEn.window.document; globalThis.NodeFilter = domEn.window.NodeFilter;
const enEl = domEn.window.document.getElementById('v');
translateDom(enEl, 'en');
// v972: «زجاج سنجل» اسم نظام افتراضي — بقى يتترجم (مينا: أسماء النظام تتترجم، أسماء المستخدم لأ).
ok('الوضع الإنجليزي: اتحوّل', enEl.textContent === 'Single glass 6 mm · 148 EGP · 3.17 m²');

console.log(`\n${pass} ناجح · ${fail} فاشل`);
process.exit(fail ? 1 : 0);
