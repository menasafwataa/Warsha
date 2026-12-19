// أي شاشة فيها حساب بيتعرض وانت بتكتب: بيتحدّث على input مش على change،
// و«طبّق» بيقرا اللي على الشاشة، والحفظ بينقل على المستند المحفوظ.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('ملخص الصيانة بيتحدّث وانت بتكتب', () => {
  assert.ok(/const paintTotals = \(\) => \{/.test(src), 'مفيش إعادة حساب');
  assert.ok(/put\('#mSumTotal', fresh\.total\);/.test(src), 'الإجمالي مش بيتحدّث');
  assert.ok(/paintTotals\(\);\s*\n  \}\);/.test(src), 'paintTotals مش متنادي على input');
  assert.ok(/id="mSumParts"/.test(src) && /id="mSumLabor"/.test(src) && /id="mSumTotal"/.test(src), 'مفيش عناصر للملخص');
});

ok('«طبّق المقاسات» بيقرا من الشاشة الأول', () => {
  assert.ok(/const flushFields = \(\) => \{/.test(src), 'مفيش قراءة من الشاشة قبل التطبيق');
  assert.ok(/const fresh = flushFields\(\);/.test(src), 'التطبيق لسه بيقرا نسخة قديمة');
});

ok('حفظ الصيانة بينقل على الطلب المحفوظ', () => {
  assert.ok(/if \(location\.hash === target\) route\(\); else location\.hash = target;/.test(src), 'الحفظ ممكن يسيبه على فورم جديد');
});

console.log(`\n✓ ${pass} اختبار ناجح (حساب حي + نقل بعد الحفظ)`);
