// كشف حساب العميل: صف لكل عملة، ومفيش جمع بين عملتين
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { statementCurrencies } from '../statement.js';

const customer = { id: 'c1', name: 'أحمد', openingBalance: 1000 };
const invoices = [
  { id: 'i1', number: 1, customerId: 'c1', date: '2026-12-01', total: 11200, currency: 'EGP' },
  { id: 'i2', number: 2, customerId: 'c1', date: '2026-12-05', total: 200, currency: 'USD' }
];
const payments = [{ id: 'p1', customerId: 'c1', date: '2026-12-06', amount: 8500, currency: 'EGP' }];
const blocks = statementCurrencies({ customer, invoices, payments, returns: [], orders: [] }, 'EGP');
assert.equal(blocks.length, 2, 'بلوك لكل عملة');
const egp = blocks.find((b) => b.currency === 'EGP');
const usd = blocks.find((b) => b.currency === 'USD');
assert.equal(egp.statement.totals.invoices, 11200, 'إجمالي الجنيه لوحده');
assert.equal(usd.statement.totals.invoices, 200, 'إجمالي الدولار لوحده');
assert.equal(egp.statement.closing, 1000 + 11200 - 8500, 'المستحق بالجنيه من مستنداته');
assert.equal(usd.statement.closing, 200, 'المستحق بالدولار من مستنداته');
// الرصيد الافتتاحي رقم واحد بعملة الورشة — مايتكررش على الدولار
assert.equal(usd.statement.rows.filter((r) => r.kind === 'opening').length, 0, 'الافتتاحي مااتكررش');

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewCustomerStatement(');
const body = app.slice(start, app.indexOf('// ===== التقارير', start));
assert.ok(!/groupMoney|docsCurrency/.test(body), 'الشاشة مش بتجمع عملات ولا بتكتب «عملات مختلطة»');
assert.ok(body.includes('statementCurrencies'), 'الشاشة بتستخدم التقسيم على العملات');
assert.ok(/arDate\(r\.date\)/.test(body), 'تاريخ الحركة مقروء مش ISO');
console.log('\n✓ 9 اختبار ناجح (كشف حساب بعملاته)\n');
