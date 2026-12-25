// مرتجع في شهر غير شهر الفاتورة: التكلفة تتبع تاريخ المرتجع زي المبيعات.
// العيب: المرتجع كان بيتاخد بتاريخه، والتكلفة بتتحسب على الأوامر المفوترة في الشهر،
// فتكلفة البضاعة المرتجعة كانت تختفي من الشهرين.
import assert from 'node:assert/strict';
import { rangeReport } from '../reports.js';

const order = { id: 'o1', date: '2026-12-20', costKnown: true, costTotal: 6079.83, total: 800 };
const inv = { id: 'i1', date: '2026-12-25', orderId: 'o1', total: 800, itemsTotal: 800, extrasTotal: 0, lines: [] };
const ret = { id: 'r1', kind: 'sale', invoiceId: 'i1', date: '2026-11-25', amount: 100, refund: 'account' };
const docs = { baseCurrency: 'EGP', invoices: [inv], orders: [order], payments: [], expenses: [], returns: [ret], purchases: [], supplierMoves: [] };
const DEC = { from: '2026-12-01', to: '2026-12-31' };
const NOV = { from: '2026-11-01', to: '2026-11-30' };

const dec = rangeReport(DEC, docs);
const nov = rangeReport(NOV, docs);
const decNoReturn = rangeReport(DEC, { ...docs, returns: [] });

// ١) ديسمبر زي ما هو قبل المرتجع (الفاتورة وتكلفتها في شهرها)
assert.equal(dec.cost, 6079.83, 'تكلفة ديسمبر');
assert.equal(dec.cost, decNoReturn.cost, 'ديسمبر ما اتغيّرش بالمرتجع');
assert.equal(dec.returnedCost, 0, 'مفيش تنزيل في ديسمبر');

// ٢) نوفمبر: المرتجع وتكلفته في نفس الشهر
assert.equal(nov.sales, 0, 'مبيعات نوفمبر');
assert.equal(nov.saleReturns, 100, 'مرتجعات نوفمبر');
assert.equal(nov.netSales, -100, 'صافي نوفمبر');
assert.equal(nov.returnedCost, 759.98, 'تكلفة البضاعة المرتجعة = ١٢٫٥٪ × ٦٬٠٧٩٫٨٣');
assert.equal(nov.cost, -759.98, 'تكلفة نوفمبر سالبة — البضاعة رجعت ومصروفها مش في الشهر ده');
assert.equal(nov.gross, Math.round((nov.netSales - nov.cost) * 100) / 100, 'ربح نوفمبر = الصافي − التكلفة');

// ٣) مجموع التكلفة في الشهرين = تكلفة الفاتورة − تكلفة البضاعة المرتجعة (مش ناقصة ولا مكررة)
const sum = Math.round((dec.cost + nov.cost) * 100) / 100;
assert.equal(sum, Math.round((6079.83 - 759.98) * 100) / 100, 'مجموع التكلفة');
assert.equal(sum, 5319.85);

// ٤) مرتجع في نفس شهر الفاتورة يفضل زي ما كان (تنزيل في نفس الشهر)
{
  const same = rangeReport(DEC, { ...docs, returns: [{ ...ret, date: '2026-12-26' }] });
  assert.equal(same.cost, 5319.85, 'مرتجع في نفس الشهر: التكلفة نزلت في ديسمبر');
  assert.equal(same.netSales, 700);
  assert.equal(same.gross, Math.round((same.netSales - same.cost) * 100) / 100);
}

console.log('✓ cross-month-return: التكلفة بتتبع تاريخ المرتجع، والشهرين بيتجمعوا صح');
