// بند ٧: البحث بيفلتر في مكانه — مفيش إعادة رسم للشاشة أثناء الكتابة (كانت بتاكل حروف)
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const orders = app.slice(app.indexOf('function viewOrders('), app.indexOf('function viewCustomers('));
const custs = app.slice(app.indexOf('function viewCustomers('), app.indexOf('function viewCustomerNew('));

assert.ok(/id="ordList"/.test(orders), 'قايمة الأوامر مالهاش حاوية بتتحدّث لوحدها');
assert.ok(/computeRows\(/.test(orders), 'مفيش دالة فلترة بتاخد نص البحث');
assert.ok(!/addEventListener\('input',[\s\S]{0,200}viewOrders\(\)/.test(orders), 'البحث لسه بيعيد رسم الشاشة كل ضغطة');
ok('بحث الأوامر بيفلتر القايمة في مكانها');

assert.ok(/id="custList"/.test(custs), 'قايمة العملاء مالهاش حاوية بتتحدّث لوحدها');
assert.ok(!/addEventListener\('input',[\s\S]{0,260}viewCustomers\(\)/.test(custs), 'بحث العملاء لسه بيعيد رسم الشاشة كل ضغطة');
ok('بحث العملاء بيفلتر القايمة في مكانها');

// الحقل نفسه ما يتلمسش: الحاوية اللي بتتغيّر مش الحقل
assert.ok(/const box = \$\('#ordList'\)/.test(orders) && /const box = \$\('#custList'\)/.test(custs), 'التحديث مش على حاوية القايمة');
ok('التحديث على حاوية القايمة مش على الشاشة');

console.log(`\n✓ ${n} اختبار ناجح (البحث ما بياكلش حروف)`);
