// تكلفة التقرير لازم تساوي مجموع تكلفة جدول العملاء — رقم واحد على الشاشة، مش رقمين.
// الحالة اللي كشفت العيب: أمر واحد عليه أكتر من فاتورة سارية (أو فواتير مربوطة بأوامر
// مش في قايمة الفترة) — الإجمالي كان بيتجمع من الأوامر مرة، والجدول من الفواتير مرة لكل فاتورة.
import assert from 'node:assert/strict';
import { rangeReport, profitBreakdown } from '../reports.js';

const order = { id: 'o1', number: 18, date: '2026-12-01', costTotal: 1000, costKnown: true };
const order2 = { id: 'o2', number: 19, date: '2026-12-05', costTotal: 500, costKnown: true };
const docs = {
  invoices: [
    { id: 'i1', date: '2026-12-02', total: 3000, orderId: 'o1', customerId: 'c1', customer: { id: 'c1', name: 'عميل أ' } },
    { id: 'i2', date: '2026-12-03', total: 2000, orderId: 'o1', customerId: 'c1', customer: { id: 'c1', name: 'عميل أ' } },
    { id: 'i3', date: '2026-12-06', total: 1500, orderId: 'o2', customerId: 'c2', customer: { id: 'c2', name: 'عميل ب' } }
  ],
  orders: [order, order2],
  returns: [],
  payments: [], expenses: [], purchases: [], supplierMoves: []
};
const range = { from: '2026-12-01', to: '2026-12-31' };
const r = rangeReport(range, docs);
const rows = profitBreakdown(range, docs, 'customer');
const tableCost = Math.round(rows.reduce((a, x) => a + Number(x.cost || 0), 0) * 100) / 100;
const tableProfit = Math.round(rows.reduce((a, x) => a + Number(x.profit || 0), 0) * 100) / 100;

assert.equal(tableCost, 2500, 'جدول العملاء: ١٠٠٠ + ١٠٠٠ (فاتورتين على نفس الأمر) + ٥٠٠');
assert.equal(r.cost, tableCost, 'تكلفة التقرير = مجموع تكلفة الجدول');
assert.equal(r.gross, tableProfit, 'ربح التقرير = مجموع ربح الجدول');
assert.equal(r.cost, 2500, 'تكلفة التقرير ٢٥٠٠');
assert.equal(r.gross, 4000, 'الربح = ٦٥٠٠ − ٢٥٠٠');

// مرتجع على فاتورة برّه الفترة: يتسمّى في التقرير بدل ما يبقى فرق مجهول
const nov = rangeReport({ from: '2026-11-01', to: '2026-11-30' }, {
  ...docs,
  returns: [{ id: 'r1', kind: 'sale', date: '2026-11-20', invoiceId: 'i1', amount: 1500 }]
});
assert.equal(nov.crossMonthReturnCost, 500, 'نص الفاتورة رجع: ٥٠٠ من تكلفة ١٠٠٠');
assert.equal(nov.cost, -500, 'نوفمبر: تكلفة سالبة بنص المرتجع');
console.log('✓ report-cost-matches-table: تكلفة التقرير = مجموع جدول العملاء');
