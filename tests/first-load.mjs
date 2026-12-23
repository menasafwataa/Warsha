// أول فتح: ملف واحد للكود (الحزمة)، ومكان واحد لرقم النسخة.
// قبل v576 كان فيه modulepreload برقم نسخة قديم جانب استيراد برقم جديد — فالمتصفح
// نزّل الميجابايت مرتين (المراجع قاسها في Performance API)، وبعدها كان بيرجع
// للموديولات الـ١٢٥ لما الحزمة تفشل، فالتحميل بقى ٤٠–٦٠ ثانية.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('مفيش modulepreload — طلب واحد بس للكود', () => {
  const preloads = [...html.matchAll(/rel="modulepreload"/g)];
  assert.equal(preloads.length, 0, 'فيه modulepreload لسه — ممكن ينزّل الحزمة مرتين');
});

ok('رقم نسخة واحد للكود في الصفحة', () => {
  const vs = [...html.matchAll(/const V = '(\d+)'/g)].map((m) => m[1]);
  assert.equal(vs.length, 1, 'لازم const V واحدة بس');
  assert.equal(/app\.(?:bundle\.)?js\?v=\d/.test(html), false, 'فيه رقم نسخة ثابت في رابط الكود');
});

ok('الحزمة هي اللي بتتحمّل، برقم النسخة نفسه', () => {
  assert.ok(/import\('\.\/app\.bundle(\.[0-9a-f]{8})?\.js\?v=' \+ V \+ q\)/.test(html), 'الحزمة مش بتتحمّل برقم النسخة');
});

ok('مفيش رجوع للموديولات في النسخة العادية (بس ?dev=1)', () => {
  // الرجوع كان بينزّل ١٢٥ طلب كمان لما الحزمة تتأخر
  assert.ok(/const DEV = new URLSearchParams\(location\.search\)\.has\('dev'\)/.test(html), 'مفيش مفتاح تطوير');
  assert.ok(/DEV \? import\('\.\/app\.js\?v=' \+ V \+ q\) : import\('\.\/app\.bundle(\.[0-9a-f]{8})?\.js\?v=' \+ V \+ q\)/.test(html),
    'الرجوع للموديولات مش مربوط بمفتاح التطوير');
});

ok('الستايل برقم نسخة واحد', () => {
  const css = [...html.matchAll(/styles\.css\?v=(\d+)/g)].map((m) => m[1]);
  assert.ok(css.length >= 1, 'الستايل من غير رقم نسخة');
  assert.equal(new Set(css).size, 1, 'الستايل بأكتر من رقم: ' + css.join(', '));
});

console.log(`\n✓ ${pass} اختبار ناجح (تحميل أول مرة)`);
