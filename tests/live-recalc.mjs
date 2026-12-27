// أي شاشة فيها حساب بيتعرض وانت بتكتب: بيتحدّث على input مش على change،
// و«طبّق» بيقرا اللي على الشاشة، والحفظ بينقل على المستند المحفوظ.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('ملخص الصيانة بيتحدّث وانت بتكتب', () => {
  assert.ok(/const paintTotals = \(\) => \{/.test(src), 'مفيش إعادة حساب');
  assert.ok(/totEl\.textContent = fresh\.total > 0 \? egp\(fresh\.total\) : 'لسه متسعّرش';/.test(src), 'الإجمالي مش بيتحدّث');
  assert.ok(/paintTotals\(\);\s*\n  \}\);/.test(src), 'paintTotals مش متنادي على input');
  assert.ok(/id="mSumParts"/.test(src) && /id="mSumLabor"/.test(src) && /id="mSumTotal"/.test(src), 'مفيش عناصر للملخص');
});

ok('«طبّق المقاسات» بيقرا من الشاشة الأول', () => {
  assert.ok(/const flushFields = \(\) => \{/.test(src), 'مفيش قراءة من الشاشة قبل التطبيق');
  assert.ok(/const fresh = flushFields\(\);/.test(src), 'التطبيق لسه بيقرا نسخة قديمة');
});

ok('حفظ الصيانة بينقل على الطلب المحفوظ ومستحيل يتكرر', () => {
  assert.ok(/b\.disabled = true; b\.textContent = t\('mt\.saved'\);/.test(src), 'الزرار مش بيتقفل بعد الحفظ');
  assert.ok(/el\.value = '';/.test(src), 'القيم مش بتتفرّغ');
  assert.ok(/location\.hash = target;/.test(src), 'مفيش نقل على الطلب المحفوظ');
});

ok('زرار «طبّق» مش بيتشال ويعاد بناؤه مع كل حفظ', () => {
  const i = src.indexOf("const saveField = async (key, patch)");
  const body = src.slice(i, i + 1400);
  assert.equal(/viewOrderField\(id\);/.test(body), false, 'الحفظ لسه بيعيد رسم الشاشة (الزرار بيتشال)');
});

console.log(`\n✓ ${pass} اختبار ناجح (حساب حي + نقل بعد الحفظ)`);
