// الفاتورة الملغاة: بتفضل في السجل برقمها، وبتخرج من كل رقم — مبيعات، ضريبة، رصيد عميل، أعمار ديون
import assert from 'node:assert/strict';
import { invoicesSummary, customerAccount, nextInvoiceNumber, isLiveInvoice } from '../invoice.js';
import { customerStatement } from '../statement.js';
import { agingReport } from '../aging.js';
import { rangeReport, taxReport } from '../reports.js';

const invoices = [
  { id: 'i1', number: 1, customerId: 'c1', date: '2026-12-02', total: 11200, taxAmount: 1200, paid: 0, currency: 'EGP' },
  { id: 'i2', number: 2, customerId: 'c1', date: '2026-12-05', total: 5000, taxAmount: 500, paid: 0, currency: 'EGP' },
  { id: 'i3', number: 3, customerId: 'c1', date: '2026-12-06', total: 3000, taxAmount: 300, paid: 0, currency: 'EGP', voided: true, voidedAt: '2026-12-07T10:00:00.000Z' }
];

// ١. الفلتر نفسه
assert.equal(isLiveInvoice(invoices[0]), true, 'الفاتورة السارية مش سارية');
assert.equal(isLiveInvoice(invoices[2]), false, 'الملغاة بتبان سارية');

// ٢. الملخص
const sum = invoicesSummary(invoices);
assert.equal(sum.count, 2, 'الملغاة داخلة في عدد الفواتير');
assert.equal(sum.billed, 16200, 'الملغاة داخلة في إجمالي الفواتير');

// ٣. حساب العميل
const acc = customerAccount('c1', [], invoices);
assert.equal(acc.billed, 16200, 'رصيد العميل فيه فاتورة ملغاة');
assert.equal(acc.invoices.length, 2, 'الملغاة ظاهرة في فواتير العميل');

// ٤. كشف الحساب
const st = customerStatement({ customer: { id: 'c1', openingBalance: 0 }, invoices, payments: [], returns: [], orders: [] });
assert.equal(st.totals.invoices, 16200, 'كشف الحساب فيه فاتورة ملغاة');
assert.ok(!st.rows.some((r) => r.refId === 'i3'), 'الملغاة ليها سطر في كشف الحساب');

// ٥. أعمار الديون
const aging = agingReport(invoices, [], '2026-12-31', [], 'EGP');
const agingTotal = (aging.rows || aging).reduce((a, r) => a + (Number(r.total) || 0), 0);
assert.equal(Math.round(agingTotal), 16200, 'الدين فيه فاتورة ملغاة');

// ٦. المبيعات والضريبة في التقرير الدوري
const rep = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, { invoices, payments: [], expenses: [], returns: [], purchases: [], orders: [], supplierMoves: [] });
assert.equal(Math.round(rep.sales), 14500, 'المبيعات فيها فاتورة ملغاة');
const tax = taxReport({ from: '2026-12-01', to: '2026-12-31' }, { invoices, purchases: [], returns: [] }, { tax: { rate: 10 } });
const outTax = Math.round(tax.output ?? 0);
assert.equal(outTax, 1700, 'الضريبة فيها فاتورة ملغاة');

// ٧. الرقم ميتعادش استخدامه: الملغاة بتحمي رقمها
assert.equal(nextInvoiceNumber(invoices, 0), 4, 'رقم الفاتورة الملغاة اتعاد استخدامه');
assert.ok(invoices.some((i) => i.number === 3 && i.voided), 'الملغاة لازم تفضل في السجل برقمها');
console.log('\n✓ 15 اختبار ناجح (إلغاء الفاتورة)\n');

// ===== ٨. الزرار والحماية في الشاشة =====
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/id="voidBtn"/.test(app), 'مفيش زرار إلغاء الفاتورة');
assert.ok(/session\.role === 'owner'/.test(app.slice(app.indexOf('const canVoid'), app.indexOf('const canVoid') + 120)), 'الإلغاء مش بصلاحية المالك');
assert.ok(/t\('inv\.voidBlockPaid', \{ amount: egp\(paidOnInvoice\) \}\)/.test(app), 'مفيش منع إلغاء مع دفعة برسالة فيها المبلغ');
assert.ok(/t\('inv\.voidBlockReturn', \{ amount: egp\(returnedOnInvoice\) \}\)/.test(app), 'مفيش منع إلغاء مع مرتجع');
assert.ok(/voided: true, voidedAt:/.test(app), 'الإلغاء مش بيسجّل العلامة والتاريخ');
assert.ok(/invoiceId: null/.test(app.slice(app.indexOf('const voidBtnEl'), app.indexOf('const voidBtnEl') + 3000)), 'الأمر مش بيتفتح بعد الإلغاء');
assert.ok(/await db\.getAll\('payments'\)/.test(app.slice(app.indexOf('const voidBtnEl'), app.indexOf('const voidBtnEl') + 3000)), 'مفيش فحص دفعة من التخزين قبل الإلغاء');
assert.ok(/t\('inv\.voidedBar'\)/.test(app), 'مفيش شريط «ملغاة» على شاشة الفاتورة');
assert.ok(/i\.voided \? `<b style="color:#b03030">\$\{esc\(t\('inv\.voidedShort'\)\)\}<\/b>/.test(app), 'القايمة مش بتوري الملغاة');
console.log('\n✓ 24 اختبار ناجح (إلغاء الفاتورة)\n');

// ٩. رسالة المنع بنفس تفصيل الشاشة: دفعة + شيك لسه ما اتحصّلش
assert.ok(/inv\.voidBlockPaidAndCheque/.test(app), 'مفيش رسالة تفصّل الدفعة والشيك');
assert.ok(/inv\.voidBlockCheque/.test(app), 'مفيش رسالة للشيك المعلّق لوحده');
assert.ok(/const pendingCheques = /.test(app), 'الشيك المعلّق مش محسوب لوحده');
const i18n2 = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(i18n2.includes("'inv.voidBlockPaidAndCheque': 'مش ينفع تلغي فاتورة عليها دفعة {amount} وشيك {cheque} لسه ما اتحصّلش"), 'الرسالة العربية ناقصة');
assert.ok(i18n2.includes("'inv.voidBlockPaidAndCheque': 'It has a payment of {amount} and an uncleared cheque"), 'الرسالة الإنجليزية ناقصة');

// ١٠. أي بحث عن «فاتورة الأمر» بيتجاهل الملغاة — الأمر يبقى زي غير المفوتر
{
  // كل بحث عن فاتورة أمر: لازم يستثني الملغاة (issues مش فواتير، فمش داخل الحساب)
  const lookups = [...app.matchAll(/invoices[\s\S]{0,40}?\.find\(\(i\) => i\.orderId === ([A-Za-z.]+)\)/g)].map((m) => m[0]);
  assert.deepEqual(lookups, [], 'فيه بحث عن فاتورة الأمر من غير استثناء الملغاة: ' + lookups.join(' | '));
  assert.ok(/\(i\.id === o\.invoiceId \|\| i\.orderId === o\.id\) && i\.voided !== true/.test(app), 'viewOrder لسه بيلاقي الفاتورة الملغاة');
  // والكارت بيستخدم نفس الفاتورة دي — مش بحث تاني باتجاه واحد
  assert.ok(!/const inv = \(state\.invoices \|\| \[\]\)\.find\(\(i\) => i\.id === o\.invoiceId && i\.voided !== true\)/.test(app), 'كارت الفرق لسه بيدوّر باتجاه واحد');
}
