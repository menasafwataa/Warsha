// الحفظ ما يقعش لو تحديث الشاشة وقع: مرجع عنصر فاضي كان بيوقف الحفظ كله.
// ده اللي كان بيخلي «حفظ الأمر» يسكت والأمر ما يتكتبش (Cannot set properties of null).
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (name, fn) => { fn(); pass += 1; console.log('  ✓ ' + name); };

ok('تحديث الشاشة جوه الحفظ محمي', () => {
  assert.ok(/try \{ refreshEditor\(\); \} catch/.test(src), 'refreshEditor مش محمي — أي عنصر ناقص بيوقف الحفظ');
});

ok('الشريط في refresh بيتفحص قبل الكتابة', () => {
  assert.ok(/const totalEl = \$\('#total', root\);\s*\n\s*if \(totalEl\)/.test(src), '#total بيتكتب من غير فحص');
  assert.ok(/const saveBtnTxt = \$\('#save', root\);\s*\n\s*if \(saveBtnTxt\)/.test(src), '#save بيتكتب من غير فحص');
  assert.ok(/if \(cutLink\) \{/.test(src), '#cutBtn بيتستخدم من غير فحص');
  assert.ok(/if \(w\) \{ if \(msgs.length\)/.test(src), '#warn بيتكتب من غير فحص');
});

ok('مفيش كتابة مباشرة على مرجع ممكن يكون فاضي في مسار حفظ الأمر', () => {
  const bad = /\$\('#(total|save|cutBtn|warn|estPriceTag)', ?root\)\.(textContent|innerHTML|setAttribute|hidden)\s*=/.exec(src);
  assert.equal(bad, null, 'لسه فيه كتابة مباشرة: ' + (bad && bad[0]));
});

console.log(`\n✓ ${pass} اختبار ناجح (حفظ مقاوم لعنصر ناقص)`);
