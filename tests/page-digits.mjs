// اختبار على الصفحة نفسها — مش على الكود.
// بيبني التطبيق، بيشغّله في DOM حقيقي (jsdom + IndexedDB وهمي)، بيروح على الشاشة،
// وبيقرا النص المعروض فعلًا (#view). السبب: الاختبار اللي بيقرا الملفات عدّى على
// شاشة فيها أرقام عربي-هندي وهو مبسوط (v635)، فالحكم لازم يكون على اللي العين شايفاه.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { build } from 'esbuild';

const ROOT = new URL('..', import.meta.url).pathname;
const AR = /[\u0660-\u0669]/;
const ISO_DATE = /\b\d{4}-\d{2}-\d{2}\b|\b\d{2}-\d{2}-\d{4}\b/;

const built = await build({
  entryPoints: [ROOT + 'app.js'],
  bundle: true,
  format: 'iife',
  write: false,
  logLevel: 'error'
});
const code = built.outputFiles[0].text;
const html = readFileSync(ROOT + 'index.html', 'utf8');

async function render(route, marker) {
  const dom = new JSDOM(html, {
    url: 'https://warsha.test/' + route,
    runScripts: 'outside-only',
    pretendToBeVisual: true
  });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.scrollTo = () => {};
  w.structuredClone = (v) => structuredClone(v);
  Object.defineProperty(w.navigator, 'serviceWorker', {
    value: { register: async () => ({}), getRegistrations: async () => [], ready: Promise.resolve({ controller: null }), addEventListener() {}, removeEventListener() {}, controller: null },
    configurable: true
  });
  const { IDBFactory, IDBKeyRange } = await import('fake-indexeddb');
  // قاعدة جديدة لكل شاشة — عشان كل قراءة تبقى زي بروفايل نضيف مش متأثر باللي قبلها
  w.indexedDB = new IDBFactory();
  w.IDBKeyRange = IDBKeyRange;
  w.eval(code);
  // استنى لحد ما الشاشة المطلوبة تظهر — شاشة الإقلاع نفسها فيها تاريخ ISO،
  // والانتظار الثابت كان بيخلي الاختبار يقرا شاشة التحميل ويقول إن الإعدادات فيها ISO.
  let text = '';
  let prev = null;
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 250));
    const v = w.document.querySelector('#view');
    text = (v ? v.textContent : '').replace(/\s+/g, ' ');
    // الشاشة بتبقى ثابتة لما تقرا نفس النص مرتين ورا بعض — قبل كده بتكون شاشة إقلاع
    if (text.length > 500 && marker && text.includes(marker) && text === prev) break;
    prev = text;
  }
  dom.window.close();
  return text;
}

// ١. إعدادات التكلفة: كل الأرقام لاتيني، ومفيش ولا محرف عربي-هندي
const costs = await render('#/settings/costs', 'إعدادات التكلفة');
assert.ok(costs.length > 200, 'شاشة إعدادات التكلفة مرجعتش نص (طول=' + costs.length + ')');
const arHits = costs.match(new RegExp(AR.source + '.{0,25}', 'g')) || [];
assert.equal(arHits.length, 0, 'إعدادات التكلفة فيها أرقام عربي-هندي: ' + JSON.stringify(arHits.slice(0, 4)));
assert.ok(!ISO_DATE.test(costs), 'إعدادات التكلفة فيها تاريخ ISO: ' + (costs.match(ISO_DATE) || [])[0]);

// ٢. مدى الأسعار رقمين — مش تلاتة ولا أكتر (95–185–210 كانت بتطلع كده)
const threeWay = costs.match(/\d+[–-]\d+[–-]\d+/);
assert.equal(threeWay, null, 'مدى الأسعار فيه أكتر من رقمين: ' + (threeWay || [])[0]);

// ٣. الإعدادات: التواريخ مقروءة، مفيش ISO يتقلب في الاتجاه
const settings = await render('#/settings', 'اسم الورشة');
assert.ok(settings.length > 500, 'شاشة الإعدادات مرجعتش نص (طول=' + settings.length + ')');
assert.ok(!ISO_DATE.test(settings), 'الإعدادات فيها تاريخ ISO: ' + (settings.match(ISO_DATE) || [])[0]);

// ٤. كارت العملات: العملة الأساسية برمزها مش رقم عريان، واللوجو بزرار عربي
assert.ok(/عملة الحساب\s*1\s*ج/.test(settings), 'عملة الحساب لازم تطلع «1 ج» مش «1» لوحدها');
assert.ok(settings.includes('اختار صورة اللوجو'), 'زرار اختيار اللوجو لازم يكون عربي مش زرار المتصفح');
assert.ok(settings.includes('مفيش صورة مختارة'), 'لازم يبان حالة اختيار صورة اللوجو');

// ٥. الرئيسية: مفيش ISO
const home = await render('#/', 'ورشتك');
assert.ok(!ISO_DATE.test(home), 'الرئيسية فيها تاريخ ISO: ' + (home.match(ISO_DATE) || [])[0]);

console.log('\n✓ 8 اختبار ناجح (الشاشات على الصفحة نفسها: أرقام وتواريخ وعملة ولوجو)');
