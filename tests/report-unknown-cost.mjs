// تقرير الفترة لما تكلفة أمر مش معروفة: الربح **مش معروف**، مش صفر ومش 100٪.
// العيب اللي التست بيمنعه (مقيس على v1120): فاتورة 1,920 وأمر من غير أسعار خامات
// ظهرت في التقرير «التكلفة 0 · الربح 1,000 · 100٪» — رقم يخلّي الورشة تفتكر إنها كسبانة.
import assert from 'node:assert/strict';
import { rangeReport } from '../reports.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const order = { id: 'o1', date: '2026-12-27', total: 1920, costTotal: 0, costKnown: false };
const orderKnown = { id: 'o2', date: '2026-12-27', total: 1920, costTotal: 900, costKnown: true };
const invoice = (id, orderId) => ({ id, orderId, date: '2026-12-28', total: 1920, taxAmount: 0, customerId: 'c1', customer: { name: 'عميل' }, lines: [{ name: 'شباك', total: 1920 }] });
const period = { from: '2026-12-01', to: '2026-12-31' };

ok('أمر من غير تكلفة: التكلفة والربح والهامش = مش معروف', () => {
  const r = rangeReport(period, { invoices: [invoice('inv1', 'o1')], orders: [order], returns: [], settings: DEFAULT_SETTINGS });
  assert.equal(r.costKnown, false);
  assert.equal(r.cost, null);
  assert.equal(r.gross, null);
  assert.equal(r.net, null);
  assert.equal(r.marginPct, null);
  assert.equal(r.missingCost, 1);
  // المبيعات نفسها لسه معروفة — الرقم اللي مش معروف هو التكلفة والربح بس
  assert.equal(r.netSales, 1920);
});

ok('كل التكاليف معروفة: الربح بيتحسب عادي', () => {
  const r = rangeReport(period, { invoices: [invoice('inv2', 'o2')], orders: [orderKnown], returns: [], settings: DEFAULT_SETTINGS });
  assert.equal(r.costKnown, true);
  assert.equal(r.gross, 1020);
  assert.equal(r.net, 1020);
});

console.log(`\n${pass} اختبار ناجح (تقرير الفترة — تكلفة مش معروفة)`);

// نفس العيب في كارت «الربح لكل عميل»: كان بيعرض «بيع 1,920 − تكلفة 0» وربح 1,920.
import { profitBreakdown } from '../reports.js';
const inv = invoice('inv9', 'o1');
ok('الربح لكل عميل: صف التكلفة المجهولة ربحه مش معروف', () => {
  const rows = profitBreakdown(period, { invoices: [inv], orders: [order], returns: [] }, 'customer');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].costKnown, false);
  assert.equal(rows[0].profit, null);
  assert.equal(rows[0].sales, 1920);
});
ok('الربح لكل عميل: التكلفة المعروفة زي ما هي', () => {
  const rows = profitBreakdown(period, { invoices: [invoice('inv10', 'o2')], orders: [orderKnown], returns: [] }, 'customer');
  assert.equal(rows[0].costKnown, true);
  assert.equal(rows[0].profit, 1020);
});
console.log('✓ كارت الربح لكل عميل');
