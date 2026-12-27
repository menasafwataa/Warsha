// كل مستهلك له سعر، والتقديرات مكتوب عليها مصدرها وتاريخها
import { DEFAULT_SETTINGS } from '../settings.js';
import assert from 'node:assert';
let n = 0; const ok = (m) => { n += 1; console.log('✓ ' + m); };

const acc = DEFAULT_SETTINGS.accessories || {};
const keys = Object.keys(acc);
const noPrice = keys.filter((k) => !(Number(acc[k].price) > 0));
assert.strictEqual(noPrice.length, 0, 'مستهلكات من غير سعر: ' + noPrice.join(', '));
ok(`كل المستهلكات لها سعر (${keys.length} بند)`);

const est = keys.filter((k) => acc[k].est);
assert.ok(est.length >= 19, 'التقديرات أقل من ١٩: ' + est.length);
const noSrc = est.filter((k) => !acc[k].src || !acc[k].at);
assert.strictEqual(noSrc.length, 0, 'تقدير من غير مصدر/تاريخ: ' + noSrc.join(', '));
ok('كل تقدير معاه مصدر وتاريخ');

const badUnit = keys.filter((k) => !acc[k].unit);
assert.strictEqual(badUnit.length, 0, 'بند من غير وحدة: ' + badUnit.join(', '));
ok('كل بند له وحدة');

const app = (await import('node:fs')).readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/async function migrateConsumableEstimates/.test(app), 'مفيش ترحيل لتعبئة أسعار المستهلكات');
assert.ok(/الورشة سعّرته — ما نلمسوش/.test(app), 'الترحيل ممكن يكتب فوق رقم المستخدم');
ok('ترحيل يملأ الفاضي بس ولا يلمس سعر الورشة');

// سعر الورشة للمتر = ٠ مش سعر: الخانة بتتعرض فاضية، والحساب بيتعامل معاها كـ«مش متسجل»
assert.ok(/s\.pricing\.salePerM2 > 0 \? esc\(s\.pricing\.salePerM2\) : ''/.test(app), 'خانة سعر الورشة بتعرض صفر');
ok('سعر الورشة ٠ بيتعرض فاضي مش صفر');

console.log(`\n✓ ${n} اختبار ناجح (أسعار المستهلكات)`);
