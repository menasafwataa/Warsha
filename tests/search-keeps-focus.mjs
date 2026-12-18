// بند ٧: البحث بيفلتر في مكانه — مفيش إعادة رسم للشاشة أثناء الكتابة (كانت بتاكل حروف)
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const orders = app.slice(app.indexOf('function viewOrders('), app.indexOf('// ===== العملاء ====='));
const custs = app.slice(app.indexOf('function viewCustomers('), app.indexOf('function viewCustomerNew('));

// ١) القايمة ليها حاوية بتتحدّث لوحدها
assert.ok(/id="ordList"/.test(orders), 'قايمة الأوامر مالهاش حاوية بتتحدّث لوحدها');
assert.ok(/id="custList"/.test(custs), 'قايمة العملاء مالهاش حاوية بتتحدّث لوحدها');
ok('القوايم ليها حاويات بتتحدّث لوحدها');

// ٢) الرسم والبحث من نفس الكود (مفيش نسختين من الماركب)
assert.ok(/ordersListHTML\(/.test(orders), 'قايمة الأوامر مش بتترسم من ordersListHTML');
assert.ok(/customersListHTML\(/.test(custs), 'قايمة العملاء مش بتترسم من customersListHTML');
ok('الرسم والفلترة من نفس الدالة');

// ٣) مستمع واحد على المستند، مش مربوط بالحقل وقت الرسم
assert.ok(/function bindListSearch\(/.test(app), 'مفيش bindListSearch');
assert.ok(/document\.addEventListener\('input'/.test(app.slice(app.indexOf('function bindListSearch('), app.indexOf('function ordersListRows('))), 'البحث مش مستمع على المستند');
assert.ok(/listSearchBound/.test(app), 'المستمع مش متسجل مرة واحدة');
ok('البحث مستمع واحد على المستند');

// ٤) مفيش إعادة رسم للشاشة من جوه البحث
assert.ok(!/addEventListener\('input',[\s\S]{0,200}viewCustomers\(\)/.test(custs), 'بحث العملاء لسه بيعيد رسم الشاشة');
assert.ok(!/addEventListener\('input',[\s\S]{0,200}viewOrders\(\)/.test(orders), 'بحث الأوامر لسه بيعيد رسم الشاشة');
ok('مفيش إعادة رسم للشاشة أثناء الكتابة');

// ٥) الفلترة نفسها موجودة في الدالة المشتركة
assert.ok(/function ordersListRows\(/.test(app), 'مفيش ordersListRows');
assert.ok(/digitsOf\(/.test(app), 'مفيش تطبيع أرقام التليفون في البحث');
ok('الفلترة المشتركة موجودة');

console.log(`\n✓ ${n} اختبار ناجح (البحث ما بياكلش حروف)`);
