// تصدير Excel: مفيش تقرير مكرر، والمخزون الدوري موجود
import assert from 'node:assert/strict';
import { datasets } from '../export.js';

const state = { settings: {}, customers: [], orders: [], invoices: [], payments: [], suppliers: [], returns: [], expenses: [] };
const helpers = {
  profitOf: () => null,
  profitByMonth: [{ month: '2026-12', revenue: 1000, netProfit: 200 }],
  taxTotals: { base: 1000, tax: 140, count: 1 },
  stockPeriodRows: [{ profileSystem: 'ref', role: 'frame', color: '', barsIn: 10, barsOut: 4, barsLeft: 6 }],
  reports: { salesRows: [], taxRows: [], stockRows: [] }
};
const list = datasets(state, helpers);
const keys = list.map((d) => d.key);
const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
assert.deepEqual(dup, [], 'مفيش تقرير مكرر في القايمة');
const names = list.map((d) => d.name);
assert.equal(names.filter((n) => n === 'الأرباح').length, 1, 'الأرباح مرة واحدة');
assert.equal(names.filter((n) => n === 'المخزون الدوري').length, 1, 'المخزون الدوري مرة واحدة');
const stock = list.find((d) => d.key === 'stockPeriod');
assert.ok(stock.rows.length > 0, 'المخزون الدوري فيه صفوف مش فاضي');
const profit = list.find((d) => d.key === 'profit');
assert.ok(profit.rows.length > 0, 'الأرباح فيها صفوف');

console.log('\n✓ 6 اختبار ناجح (تقارير التصدير)\n');
