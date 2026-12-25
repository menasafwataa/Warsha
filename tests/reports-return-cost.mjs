// المرتجع بينزّل المبيعات **والتكلفة** — البضاعة رجعت المخزن مش مصروف بيع.
// العيب اللي اتصلح: التكلفة كانت تفضل كاملة، فالربح ينزل مرتين (مبيعات أقل + تكلفة بضاعة راجعة).
import assert from 'node:assert/strict';
import { rangeReport } from '../reports.js';

const order = (id, date, cost) => ({ id, date, costKnown: true, costTotal: cost, total: 800 });
const invoice = (id, date, orderId, total) => ({ id, date, orderId, total, itemsTotal: total, extrasTotal: 0, lines: [] });
const base = {
  invoices: [invoice('i1', '2026-12-01', 'o1', 800), invoice('i2', '2026-12-02', 'o2', 1000)],
  orders: [order('o1', '2026-12-01', 6079.83), order('o2', '2026-12-02', 6079.83)],
  payments: [], expenses: [], returns: [], purchases: [], supplierMoves: []
};
const range = { from: '2026-12-01', to: '2026-12-31' };

const before = rangeReport(range, base);
assert.equal(before.sales, 1800, 'المبيعات قبل');
assert.equal(before.netSales, 1800, 'الصافي قبل');
assert.equal(before.cost, 12159.66, 'التكلفة قبل');
assert.equal(before.gross, -10359.66, 'الربح قبل');

const after = rangeReport(range, {
  ...base,
  returns: [{ id: 'r1', kind: 'sale', invoiceId: 'i1', date: '2026-12-05', amount: 300, refund: 'account' }]
});
assert.equal(after.sales, 1800, 'المبيعات الإجمالية ما اتغيرتش');
assert.equal(after.netSales, 1500, 'الصافي نزل ٣٠٠');
assert.equal(after.returnedCost, 2279.94, 'تكلفة البضاعة المرتجعة = ٣٧٫٥٪ من ٦٬٠٧٩٫٨٣');
assert.equal(after.cost, 9879.72, 'التكلفة نزلت بالبضاعة المرتجعة');
assert.equal(after.gross, -8379.72, 'الربح = الصافي − التكلفة بعد التنزيل');

// الربح = الصافي − التكلفة، في الحالتين
assert.equal(before.gross, Math.round((before.netSales - before.cost) * 100) / 100, 'قبل: الربح مش الصافي − التكلفة');
assert.equal(after.gross, Math.round((after.netSales - after.cost) * 100) / 100, 'بعد: الربح مش الصافي − التكلفة');

// مرتجع أكبر من الفاتورة ما ينزّلش تكلفة أكتر من تكلفة الفاتورة
const cap = rangeReport(range, {
  ...base,
  returns: [{ id: 'r2', kind: 'sale', invoiceId: 'i1', date: '2026-12-05', amount: 5000, refund: 'account' }]
});
assert.equal(cap.returnedCost, 6079.83, 'السقف = تكلفة الأمر نفسها');

// نسبة الربح بإشارة الربح (سالبة) — نفس شكل كل الشاشات
assert.ok(after.marginPct < 0, 'نسبة الربح لازم تبقى سالبة مع ربح سالب: ' + after.marginPct);

console.log('✓ reports-return-cost: المرتجع بينزّل المبيعات والتكلفة، والربح = الصافي − التكلفة');
