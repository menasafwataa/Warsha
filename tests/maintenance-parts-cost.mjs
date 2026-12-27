// قطع الصيانة: بتخرج من المخزون بمستند صرف، وتكلفتها تدخل التكلفة — والأجرة تفضل مبيعات.
// قرار مينا ٢٦ ديسمبر: الربح = إجمالي الفاتورة − تكلفة القطع اللي خرجت من المخزون.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { rangeReport, invoiceCostOf } from '../reports.js';
import { accessoryIssueRecord, accessoryIssueCost } from '../accessories.js';
import { maintenanceTotals } from '../model.js';
import { maintenancePartsIssue } from '../maintenance-invoice.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) تكلفة الصرف = الكمية × متوسط تكلفة التوريد
const deliveries = [{ itemId: 'ac1', qty: 10, unitCost: 25, date: '2026-12-01' }];
const issue = accessoryIssueRecord({ orderId: 'mt1', date: '2026-12-26', lines: [{ itemId: 'ac1', qty: 2 }] });
const c = accessoryIssueCost({ deliveries }, issue);
assert.equal(c.known, true);
assert.equal(c.amount, 50);
ok('٢ قطعة × ٢٥ ج = ٥٠ ج تكلفة صرف');

// ٢) التقرير: تكلفة فاتورة الصيانة = تكلفة القطع، والأجرة تفضل مبيعات
const inv = {
  id: 'mi1', number: 24, kind: 'maintenance', date: '2026-12-26', customerId: 'c1',
  customer: { id: 'c1', name: 'عميل' }, total: 798, taxAmount: 98,
  partsCost: 50, partsCostKnown: true,
  lines: [{ name: 'صيانة', total: 500 }, { name: 'سلك', total: 200 }]
};
const docs = { invoices: [inv], orders: [], returns: [], purchases: [], expenses: [], payments: [], deliveries: [], issues: [], adjustments: [], settings: {} };
const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs);
assert.equal(r.sales, 700);
assert.equal(r.maintenanceCost, 50);
assert.equal(r.cost, 50);
assert.equal(r.gross, 650);
ok('الربح = المبيعات ٧٠٠ − تكلفة القطع ٥٠ = ٦٥٠');

// ٣) فاتورة قطعها من غير سعر: بتتعدّ وتتعلم — مش صفر
const inv2 = { ...inv, id: 'mi2', partsCost: null, partsCostKnown: false };
const r2 = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, { ...docs, invoices: [inv, inv2] });
assert.equal(r2.maintenanceCost, 50);
assert.equal(r2.maintenanceCostUnknown, 1);
ok('فاتورة تكلفتها مش معروفة بتتعلم من غير ما تتحسب صفر');

// ٤) invoiceCostOf بترجع نفس الرقم اللي التقرير بيجمعه
const ic = invoiceCostOf({ invoice: inv });
assert.equal(ic.cost, 50);
assert.equal(ic.known, true);
ok('invoiceCostOf = ٥٠ لفاتورة الصيانة');

// ٤ب) ملخص الصيانة بيحافظ على ربط القطعة بالصنف (من غيره المخزون ما بيتلمسش)
const tot = maintenanceTotals({ labor: 500, parts: [{ name: 'سلك', qty: 2, price: 100, itemId: 'ac1' }, { name: 'شريط', qty: 1, price: 30 }] });
assert.equal(tot.parts[0].itemId, 'ac1');
assert.equal(tot.parts[1].itemId, null);
assert.equal(tot.total, 730);
ok('ملخص الصيانة بيحافظ على ربط القطعة بالصنف');

// ٤ج) مسار التحويل كامل (دالة نقيّة): مستند صرف + تكلفة القطعة
const mt = { id: 'mt1', labor: 500, parts: [{ name: 'سلك', qty: 2, price: 100, itemId: 'ac1' }, { name: 'شريط', qty: 1, price: 30 }] };
const out = maintenancePartsIssue({ maintenance: mt, date: '2026-12-26', docs: { deliveries }, labels: { label: 'صيانة', note: 'قطع صيانة' } });
assert.ok(out.issue, 'المستند اتعمل');
assert.equal(out.issue.lines.length, 1);
assert.equal(out.issue.lines[0].itemId, 'ac1');
assert.equal(out.issue.lines[0].qty, 2);
assert.equal(out.partsCost, 50);
assert.equal(out.partsCostKnown, true);
ok('التحويل بيطلع مستند صرف بند واحد (القطعة المربوطة بس) وتكلفته ٥٠');

// ٤د) قطعة مش مربوطة = مفيش مستند ومفيش تكلفة (سطر في الفاتورة بس)
const out2 = maintenancePartsIssue({ maintenance: { id: 'mt2', parts: [{ name: 'شريط', qty: 1, price: 30 }] }, date: '2026-12-26', docs: { deliveries } });
assert.equal(out2.issue, null);
assert.equal(out2.partsCost, null);
ok('قطعة من غير ربط = مفيش صرف');

// ٥) الكود: التحويل بينشئ مستند صرف وبيحفظ التكلفة على الفاتورة
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i = app.indexOf("if (b.id === 'mToInvoice')");
assert.ok(i > 0, 'لقيت هاندلر التحويل');
const block = app.slice(i, i + 4000);
assert.ok(/maintenancePartsIssue\(/.test(block), 'التحويل بينشئ مستند صرف');
assert.ok(/db\.put\('accessoryIssues'/.test(block), 'المستند بيتحفظ');
assert.ok(/partsCost/.test(block), 'التكلفة بتتحفظ على الفاتورة');
ok('التحويل لفاتورة بينشئ مستند صرف وبيسجّل تكلفة القطع');

// ٦) شاشة الصيانة بتسمح بربط القطعة بصنف من المخزون
assert.ok(/data-f="itemId"/.test(app), 'خانة ربط القطعة بالصنف موجودة');
ok('شاشة الصيانة فيها ربط القطعة بصنف من المخزون');

console.log(`\n✓ ${n} اختبار ناجح (قطع الصيانة والتكلفة)`);
