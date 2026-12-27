// أرقام السوق التقديرية مرجعية بعملة مصدرها (الجنيه المصري). ممنوع تتعرض بعملة الورشة أو تتحول،
// ولازم كل رقم يكتب عملته صريحة «ج.م» مش «ج» المبهمة. ورشة بالجنيه: مفيش تنبيه زيادة.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { DEFAULT_SETTINGS } from '../settings.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const rows = (DEFAULT_SETTINGS.marketEstimates || {}).rows || [];
assert.ok(rows.length >= 10, 'صفوف السوق ' + rows.length);
// كل قيمة فيها مبلغ لازم تكون مكتوب عليها «ج.م» صريحة
const money = rows.filter((r) => /[0-9]/.test(r.value) && /ج/.test(r.value));
assert.ok(money.length >= 10, 'صفوف فيها مبالغ ' + money.length);
for (const r of money) {
  const bare = r.value.replace(/ج\.م/g, '').replace(/كجم/g, '');
  assert.ok(!/ج/.test(bare), 'رقم بعملة مبهمة «ج»: ' + r.key + ' = ' + r.value);
  assert.ok(/ج\.م/.test(r.value), 'رقم من غير عملة صريحة: ' + r.key + ' = ' + r.value);
}
ok(`${money.length} صف سوق كلهم بعملة صريحة «ج.م»`);

// مفيش تحويل: القيم نصية زي ما هي، مش محسوبة بعملة الورشة
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/est\.currencyNote/.test(app), 'الكارت مش بيعرض تنبيه عملة المصدر');
assert.ok(/toUpperCase\(\) !== 'EGP'/.test(app), 'التنبيه مش مربوط بعملة الورشة');
ok('الكارت بيعرض تنبيه عملة المصدر في غير ورشة الجنيه بس');

console.log(`${n} اختبار ناجح (أرقام السوق بعملة مصدرها)`);
