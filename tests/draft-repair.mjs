// المسودة البايتة ما تعلّقش الحفظ: معرّف وحدة ناقص/مكرر أو حقول بأسماء قديمة
// كانت بتخلي الحساب «صفر سطور» مهما كتبت المقاس، والمستخدم يشيل المسودة بإيده.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { computeOrder } from '../model.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('المسودة بتتصلّح عند الفتح', () => {
  assert.ok(/function repairDraftUnits\(draft\)/.test(src), 'مفيش إصلاح للمسودة');
  assert.ok(/repairDraftUnits\(draft\);/.test(src), 'الإصلاح مش متنادي عند فتح الشاشة');
  assert.ok(/if \(!u\.id \|\| seen\.has\(u\.id\)\) \{ u\.id = uid\('u'\);/.test(src), 'المعرّف المكرر مش بيتصلّح');
  assert.ok(/u\.widthCm = u\.width;/.test(src), 'الحقول القديمة مش بتتحول');
});

ok('الخانة بترتبط بالوحدة حتى لو المعرّف مش مطابق', () => {
  assert.ok(/draft\.units\.length === 1 \? draft\.units\[0\] : null/.test(src), 'مفيش ربط بديل');
});

ok('سبب منع الحفظ بيقول اسم الوحدة والسبب', () => {
  assert.ok(/function whyNoLines\(c, doc\)/.test(src), 'مفيش وصف للسبب');
  assert.ok(/الوحدة ' \+ arDigits\(i \+ 1\)/.test(src), 'الرسالة مش بتقول رقم الوحدة');
  assert.ok(/const why = c\.error \|\| whyNoLines\(c, saveDraftDoc\);/.test(src), 'الحفظ لسه بيقول «صفر سطور»');
  assert.ok(/saveMark\('computed-empty'/.test(src), 'التفاصيل مش متسجلة في التشخيص');
});

ok('وحدة من غير قطاع سببها بيطلع بالاسم', () => {
  const draft = { material: 'aluminium', units: [{ id: 'u1', widthCm: '150', heightCm: '160', count: 1, system: 'sliding', profileSystem: '' }] };
  const c = computeOrder(draft, { profileSystems: {} });
  assert.ok(c.error || !c.lines.length, 'المفروض ما يطلعش سطور');
  const why = (c.problems || []).map((p) => p.reason).join(' ');
  assert.ok(/القطاع/.test(why), 'السبب مش بيقول القطاع');
});

console.log(`\n✓ ${pass} اختبار ناجح (مسودة بايتة بتتصلّح)`);
