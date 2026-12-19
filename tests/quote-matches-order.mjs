// عرض السعر كان بيتحسب بقايمة الأسعار الحالية، فيطلع أعلى من الأمر بـ~٥٪
// والمستخدم يبعته للعميل على إنه سعر الأمر.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { priceEstimateTag } from '../steps.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const i = src.indexOf("root.querySelector('#qNew').onclick");
const body = src.slice(i, i + 2200);

ok('العرض بيقارن رقمه برقم الأمر', () => {
  assert.ok(/const storedTotal = Number\(order\.total\) \|\| null;/.test(body), 'مفيش قراءة لإجمالي الأمر');
  assert.ok(/Math\.abs\(freshTotal - storedTotal\) > 0\.01/.test(body), 'مفيش مقارنة');
});

ok('الفرق بيتقال للمستخدم قبل الحفظ', () => {
  assert.ok(/confirmSheet\(\s*t\('q\.priceChanged'/.test(body), 'مفيش سؤال عن فرق السعر');
  assert.ok(/okText: t\('q\.useCurrent'\)/.test(body) && /cancelText: t\('q\.useOrder'\)/.test(body), 'مفيش اختيارين');
});

ok('لو اختار سعر الأمر، العرض بياخد رقم الأمر', () => {
  assert.ok(/use = \{ sale: storedTotal/.test(body), 'العرض مش بياخد رقم الأمر');
  assert.ok(/basis = 'order';/.test(body), 'مفيش تسجيل لأساس السعر');
});

ok('النسخة بتسجل بأي سعر طلعت', () => {
  assert.ok(/v\.priceBasis = basis;/.test(src), 'النسخة مش بتسجل أساس السعر');
  assert.ok(/v\.priceBasis === 'order'/.test(src), 'الشاشة مش بتوضح إنها بسعر الأمر');
});

ok('السعر التقديري بيقول لو التكلفة نفسها ناقصة', () => {
  const full = priceEstimateTag({ priceEstimate: { pct: 30, amount: 0, costKnown: true } });
  assert.ok(!/ناقصة/.test(full), 'وسم كامل بيتقال عنه ناقص');
  const partial = priceEstimateTag({ priceEstimate: { pct: 30, amount: 0, costKnown: false, costMissing: 3 } });
  assert.ok(/ناقصة 3/.test(partial), 'التكلفة الناقصة مش بتظهر');
});

console.log(`\n✓ ${pass} اختبار ناجح (عرض السعر = الأمر)`);
