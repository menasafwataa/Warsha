// شاشة العميل: «الباقي عليه» من نفس مصدر القايمة وكشف الحساب (بعد المرتجعات)
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { customerAccount, withDocumentedPaid } from '../invoice.js';
import { netCustomerOutstanding } from '../returns.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const vs = app.indexOf('function viewCustomer(id) {');
const view = app.slice(vs, app.indexOf('\nfunction ', vs + 10));
const list = app.slice(app.indexOf('function customersListHTML('), app.indexOf('// ===== قايمة الأوامر ====='));

// الرصيد من مصدر واحد: كشف الحساب (customerStatement.closing) — صفحة العميل والقايمة
assert.ok(/customerStatement\(/.test(view), 'شاشة العميل مش بتقرا من كشف الحساب');
assert.ok(!/egp\(acc\.outstanding\)/.test(view), 'شاشة العميل لسه بتعرض acc.outstanding');
ok('شاشة العميل بتحسب الباقي من كشف الحساب');

assert.ok(/customerStatement\(/.test(list) && /st2\.closing/.test(list), 'قايمة العملاء مش بتقرا من كشف الحساب');
ok('قايمة العملاء بتعرض نفس رقم كشف الحساب');

// الأرقام: فاتورة ١٧٬٦٧٠٫٢٥ − دفعة ٥٬٠٠٠ − مرتجع ١٬٠٠٠ = ١١٬٦٧٠٫٢٥
const inv = { id: 'inv1', customerId: 'c1', total: 17670.25, date: '2026-12-01', number: 1 };
const pay = { id: 'p1', invoiceId: 'inv1', amount: 5000, date: '2026-12-05' };
const ret = { id: 'r1', kind: 'sale', customerId: 'c1', invoiceId: 'inv1', amount: 1000, date: '2026-12-06' };
const acc = customerAccount('c1', [], [withDocumentedPaid(inv, [pay], [ret])], 0, [pay]);
const net = netCustomerOutstanding(acc, [ret], 'c1');
assert.equal(Math.round(net.outstanding * 100) / 100, 11670.25);
ok('الرصيد الصافي = ١١٬٦٧٠٫٢٥ (مش ١٢٬٦٧٠٫٢٥)');

console.log(`\n✓ ${n} اختبار ناجح (الباقي على العميل بعد المرتجعات)`);
