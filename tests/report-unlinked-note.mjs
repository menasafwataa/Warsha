// ملاحظة «مش داخل في الجدول» في /reports لازم تسمّي كل سبب حقيقي للفرق:
// تلف وعجز، دهان على دفعة مش متعمولة على أمر، قطع صيانة من غير أمر، مرتجع على فاتورة شهر تاني.
// قبل v1052 كان فيه مفتاح واحد بيعرض «تلف وعجز ٠» جنب فرق ١٦٠ ج.م — سبب صفري لفرق مش صفر.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { rangeReport, profitBreakdown } from '../reports.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const order = { id: 'o1', date: '2026-12-27', customerId: 'c1', customer: { name: 'وليد عادل' }, costTotal: 9859.5, costKnown: true, lines: [] };
const invoice = { id: 'i1', date: '2026-12-27', customerId: 'c1', customer: { name: 'وليد عادل' }, orderId: 'o1', total: 7200, taxAmount: 0 };
const paint = {
  id: 'pnt-1', kind: 'paintingBatch', orderId: null, date: '2026-12-04',
  pricePerBar: 40, lines: [{ profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض', bars: 4, barLengthMm: 6000 }]
};
const docs = (paintings) => ({
  invoices: [invoice], orders: [order], payments: [], expenses: [], returns: [], purchases: [],
  supplierMoves: [], deliveries: [], issues: [], adjustments: [], paintings, paintingReturns: [], settings: {}
});

// ١) دفعة دهان مش متعمولة على أمر: التكلفة بتحمّلها، والفرق اللي في الجدول = ١٦٠ بالحرف
const a = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs([paint]));
assert.equal(a.paintingUnlinked, 160, 'الدهان غير المربوط = 160');
assert.equal(a.cost, 10019.5, 'التكلفة = 9,859.5 + 160');
assert.equal(a.gross, 7200 - 10019.5, 'الربح الإجمالي = المبيعات − التكلفة');
const rows = profitBreakdown({ from: '2026-12-01', to: '2026-12-31' }, docs([paint]), 'customer');
const tableProfit = rows.reduce((s, r) => s + r.profit, 0);
assert.equal(Math.round((a.gross - tableProfit) * 100) / 100, -160, 'الفرق بين التقرير والجدول = −160');
assert.equal(a.shrinkage, 0, 'مفيش تلف وعجز — يعني مش هو سبب الفرق');
ok('الدهان غير المربوط هو سبب الفرق، والتلف والعجز صفر');

// ٢) مفيش دفعة دهان: الفرق بيختفي (يعني الملاحظة مش هتظهر)
const b = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs([]));
assert.equal(b.paintingUnlinked, 0, 'من غير دفعة: صفر');
const rowsB = profitBreakdown({ from: '2026-12-01', to: '2026-12-31' }, docs([]), 'customer');
const gapB = Math.round((b.gross - rowsB.reduce((s, r) => s + r.profit, 0)) * 100) / 100;
assert.equal(gapB, 0, 'من غير دفعة مفيش فرق');
ok('من غير دفعة دهان مفيش فرق، فالملاحظة مش بتظهر');

// ٣) الشاشة بتقرأ paintingUnlinked وبتسمّي كل جزء بمفتاحه
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
for (const k of ['rep.notInTableShrink', 'rep.notInTablePaint', 'rep.notInTableMaint', 'rep.notInTableCrossMonth', 'rep.notInTableList']) {
  assert.ok(app.includes(`t('${k}'`), `الشاشة مش بتستخدم ${k}`);
}
assert.ok(/per\.paintingUnlinked/.test(app), 'الشاشة مش بتقرأ paintingUnlinked');
ok('الشاشة بتسمّي الدهان غير المربوط وقطع الصيانة والمرتجع');

// ٤) المفاتيح موجودة بالعربي والإنجليزي، والمفتاح القديم اللي كان بيسمّي سبب صفري اتشال
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
for (const k of ['rep.notInTableShrink', 'rep.notInTablePaint', 'rep.notInTableMaint', 'rep.notInTableCrossMonth', 'rep.notInTableOther', 'rep.notInTableList']) {
  const hits = i18n.split(`'${k}':`).length - 1;
  assert.equal(hits, 2, `${k} لازم يكون بالعربي والإنجليزي (لقيت ${hits})`);
}
assert.ok(!i18n.includes("'rep.notInTable':"), 'المفتاح القديم لسه موجود');
ok('المفاتيح بالعربي والإنجليزي والمفتاح القديم اتشال');

console.log(`${n} اختبار ناجح (ملاحظة «مش داخل في الجدول» بتسمّي السبب الصح)`);
