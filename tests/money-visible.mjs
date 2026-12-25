// الصلاحيات المالية: الشاشة المسموحة مش معناها إن الفلوس اللي جواها تبان
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { canAccess } from '../access.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// الدالة نفسها موجودة وبتتبع نفس قاعدة canAccess('/collections')
assert.ok(/function moneyVisible\(/.test(app), 'مفيش moneyVisible()');
ok('moneyVisible() موجودة');

// الأدوار: صاحب الورشة والمحاسب يشوفوا فلوس، الفني والمخزن لأ
assert.equal(canAccess('owner', '/collections'), true);
assert.equal(canAccess('acc', '/collections'), true);
assert.equal(canAccess('tech', '/collections'), false);
assert.equal(canAccess('store', '/collections'), false);
ok('القاعدة: owner/acc يشوفوا · tech/store لأ');

// كل مكان بيعرض مبلغ لازم يعدّي على moneyVisible
const shop = app.slice(app.indexOf('function viewShop()'), app.indexOf('function viewWorkers'));
assert.ok(/moneyVisible\(\) \? ` · \$\{esc\(t\('hub\.owed'/.test(shop), 'شاشة الورشة لسه بتعرض مستحق الصنايعية لكل الأدوار');
assert.ok(/moneyVisible\(\) \? esc\(t\('hub\.expenses'/.test(shop), 'شاشة الورشة لسه بتعرض مصاريف الشهر لكل الأدوار');
ok('شاشة الورشة: مستحق الصنايعية والمصاريف ورا moneyVisible');

const mats = app.slice(app.indexOf('function viewMaterialsReport('), app.indexOf('function viewMaterialsReport(') + 3000);
assert.ok(/moneyVisible\(\) \? `<div class="sum"><span>تكلفة المواد/.test(mats), 'كارت تكلفة المواد مش محمي');
ok('تكلفة المواد ورا moneyVisible');

const custs = app.slice(app.indexOf('function customersListHTML('), app.indexOf('// ===== قايمة الأوامر ====='));
assert.ok(/const owedParts = !moneyVisible\(\) \? \[\] : codes\.map/.test(custs), 'قايمة العملاء لسه بتعرض الأرصدة لكل الأدوار');
ok('أرصدة العملاء في القايمة ورا moneyVisible');

const custView = app.slice(app.indexOf('function viewCustomer(id) {'), app.indexOf('function viewCustomer(id) {') + 6000);
assert.ok(/moneyVisible\(\) \? curBlocks\.map/.test(custView), 'كارت حساب العميل مش محمي');
ok('كارت حساب العميل ورا moneyVisible');

// القايمة بتمرّر الأمر نفسه (عشان عملته) — الحماية بالدور لسه موجودة
// المبلغ في القايمة لسه ورا moneyVisible، وجوّاها كمان شرط «سعر غير معتمد = —»
assert.ok(/moneyVisible\(\) \? \(o && o\.priceEstimate && !o\.priceApproved \? '—' : egpIn\(o \|\| r, r\.total\)\)/.test(app), 'إجمالي الأمر في القايمة مش محمي');
ok('إجمالي الأمر في القايمة ورا moneyVisible');

assert.ok(/moneyVisible\(\) && canAccess\(session\.role, '\/reports'\)/.test(app), 'كارت الربح مش محمي بالدور المالي');
ok('كارت الربح ورا moneyVisible');

// شاشة الصنايعية: الأجر والرصيد والإجماليات ورا moneyVisible
const workers = app.slice(app.indexOf('function viewWorkers('), app.indexOf('function viewWorkerNew('));
assert.ok(/moneyVisible\(\) \? ` · \$\{esc\(r\.worker\.rate\)\}/.test(workers), 'أجر الصنايعي لسه بيظهر لكل الأدوار');
assert.ok(/moneyVisible\(\) \? `<div class="amt"/.test(workers), 'رصيد الصنايعي لسه بيظهر لكل الأدوار');
assert.ok(/state\.workers\.length && moneyVisible\(\)/.test(workers), 'كارت إجماليات الصنايعية مش محمي');
ok('شاشة الصنايعية: الأجر والرصيد والإجماليات ورا moneyVisible');

console.log(`\n✓ ${n} اختبار ناجح (الفلوس مش بتظهر لكل دور)`);
