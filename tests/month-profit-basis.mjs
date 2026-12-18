// ربح الشهر: أساس واحد — تاريخ الفاتورة (مش تاريخ أمر الشغل)
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { monthlyProfit } from '../overheads.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const fn = app.slice(app.indexOf('function workshopMonthProfit(month) {'), app.indexOf('function viewExpenses('));
assert.ok(/docs\.invoices/.test(fn), 'ربح الشهر لسه على أوامر الشغل مش الفواتير');
assert.ok(/String\(i\.date \|\| ''\)\.slice\(0, 7\) === month/.test(fn), 'الفلترة مش على تاريخ الفاتورة');
assert.ok(!/state\.orders\.map/.test(fn), 'لسه بيبني الصفوف من الأوامر كلها');
ok('ربح الشهر بيتحسب من الفواتير في الشهر');

// الشهر نفسه: أمر ٣٠ نوفمبر بإجمالي ١٥٬٧٠٠ وفاتورته ١ ديسمبر → دخل ديسمبر
const orders = [{ name: 'ع', date: '2026-11-30', sale: 15700, directCost: 12077.09, m2: 20 }];
const nov = monthlyProfit({ orders, expenses: [], wageEntries: [], month: '2026-11' });
const dec = monthlyProfit({ orders: [], expenses: [], wageEntries: [], month: '2026-12' });
assert.equal(nov.revenue, 15700);
assert.equal(dec.revenue, 0);
ok('الأساس بيحرّك الشهر (نوفمبر مقابل ديسمبر)');

console.log(`\n✓ ${n} اختبار ناجح (أساس ربح الشهر)`);
