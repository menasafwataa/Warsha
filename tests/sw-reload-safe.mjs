// تحديث البرنامج ممنوع ياخد اللي المستخدم بيكتبه في الهوا.
// controllerchange كان بيعمل reload على طول، فالخانة اللي بتتكتب تفضل فاضية من غير رسالة.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = fs.readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('التحديث بيستنى لو فيه كتابة', () => {
  assert.ok(/const typingNow = \(\) => \{/.test(src), 'مفيش فحص للكتابة');
  assert.ok(/if \(typingNow\(\)\) \{\s*swReloadPending = true;/.test(src), 'التحديث لسه بيعمل reload على طول');
});

ok('التحديث المؤجل بيتنفذ لما الشاشة تتغيّر', () => {
  assert.ok(/if \(swReloadPending && !\(String\(location\.hash \|\| ''\)\.startsWith\('#\/order\/'\) && state\.draft\)\) \{/.test(src), 'التحديث المؤجل مش بيتنفذ');
});

ok('المستخدم بيتقاله إن فيه نسخة جديدة', () => {
  assert.ok(/toast\(t\('app\.updateReady'\), TOAST_MS_BLOCK\)/.test(src), 'مفيش رسالة');
  assert.equal((i18n.match(/'app\.updateReady'/g) || []).length, 2, 'النص ناقص في القاموس');
});

ok('محرر الأمر نفسه محسوب «كتابة»', () => {
  assert.ok(/startsWith\('#\/order\/'\) && !!state\.draft/.test(src), 'محرر الأمر مش محسوب');
});

console.log(`\n✓ ${pass} اختبار ناجح (التحديث ما ياخدش الكتابة)`);
