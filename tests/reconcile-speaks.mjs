// «سجّل التسوية» ما يسكتش: الهاندلر مربوط مباشرة، الأرقام العربية بتتقرا،
// وكل رجوع بيقول سببه، والكتابة في try/catch بدل ما الاستثناء يوقف كل حاجة.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { num } from '../pricemeta.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('الهاندلر مربوط على الفورم مباشرة ومفحوص', () => {
  assert.ok(/const recf = \$\('#recf', root\);/.test(src), 'الفورم مش متجاب في متغير مفحوص');
  assert.ok(/else recf\.onsubmit = async \(e\) => \{/.test(src), 'الهاندلر مش مربوط مباشرة على onsubmit');
  assert.ok(!/\$\('#recf', root\)\.addEventListener/.test(src), 'لسه مستمع مضاف — بيتضيع لو أي سطر قبله وقع');
});

ok('المعدود بيتقرا برقم حقيقي — والأرقام العربية بتتقرا', () => {
  assert.ok(/const counted = num\(fd\.get\('counted'\)\);/.test(src), 'المعدود لسه بيتبعت خام');
  assert.ok(/if \(!Number\.isFinite\(counted\)\)/.test(src), 'مفيش رفض لخانة مش مقروءة');
  assert.equal(num('١٠٠٠'), 1000, 'الأرقام العربية مش بتتقرا');
  assert.equal(num('1,000'), 1000, 'الفاصل مش بيتشال');
  assert.ok(Number.isNaN(num('')), 'الخانة الفاضية المفروض ترفض');
});

ok('كل مسار بيرجع بيقول سببه', () => {
  assert.ok(/toast\(t\('tr\.pickAccount'\)\)/.test(src), 'حساب غلط بيرجع في سكوت');
  assert.ok(/toast\(t\('tr\.countedRequired'\)\)/.test(src), 'خانة مش مقروءة بترجع في سكوت');
  assert.ok(/toast\(t\('tr\.saveFailed'/.test(src), 'فشل الكتابة بيسكت');
});

ok('التسوية بتتسجل فعلًا وبتتسجل في التشخيص', () => {
  assert.ok(/await db\.put\('reconciliations', rec\);/.test(src), 'مفيش كتابة للتسوية');
  assert.ok(/actionDiag\('reconcile-saved'/.test(src), 'التسوية مش داخلة في التشخيص');
  assert.ok(/actionDiag\('reconcile-error'/.test(src), 'خطأ التسوية مش متسجل');
});

ok('مفيش تحقق متصفح بيسكت قبل الهاندلر', () => {
  assert.ok(/<form id="recf" novalidate>/.test(src), 'الفورم لسه بيستخدم تحقق المتصفح');
});

console.log(`\n✓ ${pass} اختبار ناجح (تسوية الجرد بتقول نتيجتها)`);
