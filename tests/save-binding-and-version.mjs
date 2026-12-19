// ١) «حفظ الأمر» كان مربوط على مستمع مفوّض على #view — لو ضاع، الزرار بيدوس وما بيحصلش حاجة.
// ٢) الحافة (CDN) ممكن تخدم index.html قديم، فالمستخدم يفضل على كود قديم وهو فايز إنه حدّث.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

ok('زرار الحفظ مربوط على الزرار نفسه', () => {
  assert.ok(/const saveBtnEl = \$\('#save', root\);/.test(src), 'مفيش ربط مباشر');
  assert.ok(/saveBtnEl\.onclick = \(\) => \{/.test(src), 'الزرار مش مربوط مباشرة');
  assert.ok(/saveDraft\(existing, saveBtnEl\)/.test(src), 'الهاندلر مش بيستدعي الحفظ');
  assert.ok(!/if\(tot\.id==='save'\)/.test(src), 'لسه معتمد على المستمع المفوّض');
});

ok('الصفحة بتتأكد إنها أحدث نسخة منشورة', () => {
  assert.ok(/version\.json/.test(html), 'مفيش فحص نسخة');
  assert.ok(/cache: 'no-store'/.test(html), 'الفحص ممكن ييجي من الكاش');
  assert.ok(/location\.replace\('\.\/index\.html\?v='/.test(html), 'مفيش إعادة تحميل للنسخة الجديدة');
});

ok('ملف النسخة مطابق للنسخة الحالية', () => {
  const v = JSON.parse(readFileSync(new URL('../version.json', import.meta.url), 'utf8')).version;
  const V = (html.match(/const V = '(\d+)';/) || [])[1];
  assert.equal(String(v), String(V), 'version.json مش مطابق');
});

console.log(`\n✓ ${pass} اختبار ناجح (ربط الحفظ وفحص النسخة)`);
