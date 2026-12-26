// أسماء بنود الباقة المدفوعة كانت بتفضل عربي في الوضع الإنجليزي على /subscribe
// وعلى كارت «الباقة المدفوعة» اللي بيقفل شاشة. المصدر واحد: PRO_FEATURES في license.js.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';
import { PRO_FEATURES } from '../license.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const ar = dictionary('ar');
const en = dictionary('en');
const keys = Object.keys(PRO_FEATURES);

ok('كل بند مدفوع ليه مفتاح في القاموس بالعربي والإنجليزي', () => {
  const missing = [];
  for (const k of keys) {
    if (!ar['pro.feature.' + k]) missing.push('ar:' + k);
    if (!en['pro.feature.' + k]) missing.push('en:' + k);
  }
  assert.deepEqual(missing, [], 'مفاتيح ناقصة: ' + missing.join(', '));
});

ok('الاسم العربي في القاموس زي الاسم في license.js', () => {
  for (const k of keys) assert.equal(ar['pro.feature.' + k], PRO_FEATURES[k], k);
});

ok('الاسم الإنجليزي مفيش فيه حروف عربي', () => {
  for (const k of keys) assert.ok(!/[\u0600-\u06FF]/.test(en['pro.feature.' + k]), k);
});

ok('الشاشة وكارت البوابة بياخدوا الاسم من الدالة المشتركة', () => {
  assert.ok(/function proFeatureName\(/.test(app), 'مفيش proFeatureName');
  assert.ok(/proFeatureName\(featureKey\)/.test(app), 'proGate مش بيستخدم الدالة');
  assert.ok(/proFeatureName\(key, name\)/.test(app), 'كارت الباقة مش بيستخدم الدالة');
});

console.log(`\n${pass} tests passed`);
