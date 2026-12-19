// «أمر جديد» كان واقف على «السلسلة تقديرية» وزرار «التالي» بيدوس وما بيحصلش حاجة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

ok('«التالي» بيوّدي على تأكيد السلاسل لما الخطوة مستنية إعداد', () => {
  // الشرط ممكن يبقى تحذير على خطوة «تمام» (سلسلة تقديرية) مش في الخطوة المفتوحة
  assert.ok(/sum\.flatMap\(\(x\) => x\.warn\)\)\.find\(\(m\) => m\.fix === 'profileSetup'\)/.test(src), 'مفيش كشف لشرط الإعداد في التحذيرات');
  assert.ok(/const needsSetup = !!setupItem;/.test(src), 'needsSetup مش مربوط بالتحذير');
  assert.ok(/if \(d === '1' && needsSetup\) \{ location\.hash = '#\/settings\/profile-setup'; return; \}/.test(src), 'الزرار لسه بيدوس وما بيحصلش حاجة');
  assert.ok(/needsSetup \? t\('steps\.goSetup'\) : t\('steps\.next'\)/.test(src), 'نص الزرار مش بيقول السبب');
  // الزرار ما يبقاش معطّل وهو عنده حاجة يقولها
  assert.ok(/\(!needsSetup && idx === ORDER_STEPS\.length - 1\) \? 'disabled'/.test(src), 'الزرار بيتعطّل حتى لما فيه إعداد ناقص');
});

ok('شرايط الفلاتر بتتلف بدل ما تتقص', () => {
  const m = css.match(/\.tabs \{[^}]*\}/);
  assert.ok(m, 'مفيش قاعدة .tabs');
  assert.ok(/flex-wrap:\s*wrap/.test(m[0]), 'الشرايط لسه سطر واحد بيتقص');
  assert.ok(!/overflow-x:\s*auto/.test(m[0]), 'لسه بيعتمد على السكرول من غير إشارة');
});

console.log(`\n✓ ${pass} اختبار ناجح (المعالج والشرايط)`);
