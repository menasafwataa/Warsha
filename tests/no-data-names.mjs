// قاموس الواجهة ممنوع يحتوي اسم شخص أو عميل أو صنايعي.
// «وليد عادل» و«محمود عليان» و«أسطى محمد/سيد» كانوا في القاموس، وده معناه إن
// اسم العميل يطلع بشكل تاني في الإنجليزي — بيانات المستخدم ما بتترجمش.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AR_EN } from '../en-extra.js';

const NAMES = [
  'وليد عادل', 'محمود عليان', 'أسطى محمد', 'أسطى سيد', 'محمود المحاسب',
  'عميل تجريبي', 'عميل إلغاء تجريبي', 'عميل أول تشغيل', 'عميل مستورد',
  'شركة النور للأثاث'
];
for (const n of NAMES) assert.equal(AR_EN[n], undefined, `اسم بيانات في القاموس: ${n}`);

// لفظ «أسطى» (لقب صنايعي) ممنوع يكون مفتاح ترجمة
assert.ok(!Object.keys(AR_EN).some((k) => /أسطى/.test(k)), 'لفظ «أسطى» لسه في القاموس');

// وأي اسم في بيانات المثال (seedDemo) ممنوع يكون مفتاح ترجمة
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const seedStart = app.indexOf('function seedDemo');
assert.ok(seedStart > 0, 'seedDemo مش موجود');
const seed = app.slice(seedStart, seedStart + 12000);
// أسماء الأشخاص في بيانات المثال كلمتين على الأقل — «نقل» و«مفصلة» أسماء أصناف مش أشخاص
const names = [...seed.matchAll(/name:\s*'([^']*[\u0600-\u06FF][^']*)'/g)].map((m) => m[1]).filter((n) => n.trim().includes(' '));
assert.ok(names.length > 0, 'مفيش أسماء في seedDemo — الفحص مش شغال');
const leaked = names.filter((n) => AR_EN[n]);
assert.deepEqual(leaked, [], 'أسماء بيانات في القاموس: ' + JSON.stringify(leaked.slice(0, 5)));

console.log('\n✓ ' + (NAMES.length + 2) + ' اختبار ناجح (مفيش أسماء بيانات في القاموس)\n');
