import { rangeReport, taxReport, stockPeriodReport, taxIncluded, taxRate } from '../reports.js';
import { egp, pctLabel } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const near = (a, b, t = 0.01) => Math.abs(Number(a) - Number(b)) <= t;

const docs = {
  invoices: [
    { id: 'i1', date: '2026-12-01', total: 11400, paid: 5000 },
    { id: 'i2', date: '2026-12-20', total: 2280, paid: 0 },
    { id: 'i3', date: '2026-11-15', total: 9999, paid: 0 }
  ],
  orders: [
    { id: 'o1', date: '2026-12-01', costTotal: 7000 },
    { id: 'o2', date: '2026-12-20', costTotal: 1500 }
  ],
  payments: [
    { id: 'p1', date: '2026-12-02', amount: 5000 },
    { id: 'p2', date: '2026-11-02', amount: 1000 }
  ],
  expenses: [{ id: 'e1', date: '2026-12-05', amount: 1200 }],
  returns: [
    { id: 'r1', kind: 'sale', date: '2026-12-10', amount: 1400 },
    { id: 'r2', kind: 'purchase', date: '2026-12-11', amount: 500 }
  ],
  purchases: [{ id: 'pu1', date: '2026-12-03', amount: 5000, bars: 10 }],
  supplierMoves: [{ id: 'm1', kind: 'payment', date: '2026-12-04', amount: 2000 }]
};
const range = { from: '2026-12-01', to: '2026-12-31' };

{
  const r = rangeReport(range, docs);
  ok(near(r.sales, 13680), 'المبيعات في الفترة = ١١٤٠٠ + ٢٢٨٠ = ١٣٦٨٠', String(r.sales));
  ok(near(r.saleReturns, 1400), 'مرتجع بيع ١٤٠٠');
  ok(near(r.netSales, 12280), 'صافي المبيعات ١٢٢٨٠');
  ok(near(r.cost, 8500), 'التكلفة من الأوامر ٨٥٠٠');
  ok(near(r.gross, 3780), 'الربح الإجمالي ٣٧٨٠', String(r.gross));
  ok(near(r.expenses, 1200), 'المصاريف ١٢٠٠');
  ok(near(r.net, 2580), 'الربح الصافي ٢٥٨٠', String(r.net));
  ok(near(r.collections, 5000), 'التحصيل في الفترة ٥٠٠٠ (مش نوفمبر)');
  ok(near(r.purchasesTotal, 5000), 'المشتريات ٥٠٠٠');
  ok(r.counts.invoices === 2, 'فاتورتين في الفترة');
  ok(r.counts.orders === 2, 'أمرين في الفترة');
}

{
  // شهر مفيهوش حاجة
  const r = rangeReport({ from: '2026-01-01', to: '2026-01-31' }, docs);
  ok(r.sales === 0 && r.net === 0, 'فترة فاضية: أصفار');
  ok(r.marginPct === null, 'هامش الفترة الفاضية مش متسجل');
}

{
  const settings = { ...DEFAULT_SETTINGS, tax: { rate: 14 } };
  ok(taxRate(settings) === 14, 'نسبة الضريبة من الإعدادات');
  ok(near(taxIncluded(11400, 14), 1400), 'ضريبة مدمجة في ١١٤٠٠ بـ١٤٪ = ١٤٠٠', String(taxIncluded(11400, 14)));
  const t = taxReport(range, docs, settings);
  // الضريبة بقت على مستوى العميل: مفيش فاتورة هنا عليها ضريبة، فالمخرجات صفر
  ok(near(t.salesTotal, 0), 'الوعاء الخاضع صفر: مفيش فواتير عليها ضريبة', String(t.salesTotal));
  ok(near(t.purchasesTotal, 4500), 'صافي المشتريات ٤٥٠٠');
  ok(near(t.output, 0), 'ضريبة المخرجات صفر: مفيش فاتورة عليها ضريبة', String(t.output));
  ok(t.invoicesWithTax === 0 && t.invoicesWithoutTax === 2, 'فاتورتين في الفترة، ولا واحدة عليها ضريبة');
  ok(near(t.input, 552.63, 0.05), 'ضريبة المدخلات (تقديري)', String(t.input));
  ok(t.inputEstimated === true, 'المدخلات معلّمة إنها تقديرية');
  ok(near(t.payable, t.output - t.input, 0.02), 'الصافي = مخرجات − مدخلات');

  // فاتورة عليها ضريبة + مرتجع بضريبة
  const taxed = {
    invoices: [{ id: 'i1', date: '2026-12-02', total: 1140, taxAmount: 140, taxRate: 14 }],
    returns: [{ id: 'r1', date: '2026-12-05', kind: 'sale', amount: 114, taxAmount: 14 }],
    purchases: []
  };
  const t2 = taxReport(range, taxed, settings);
  ok(near(t2.output, 126), 'مخرجات ١٤٠ ناقص ١٤ مرتجع = ١٢٦', String(t2.output));
  ok(near(t2.salesTotal, 900), 'الوعاء ١٠٠٠ ناقص ١٠٠ = ٩٠٠', String(t2.salesTotal));
  ok(t2.invoicesWithTax === 1, 'فاتورة واحدة عليها ضريبة');
  const rr2 = rangeReport(range, taxed);
  ok(near(rr2.sales, 1000) && near(rr2.salesTax, 140), 'المبيعات في تقرير الربح قبل الضريبة', String(rr2.sales));
}

{
  const stockDocs = {
    deliveries: [
      { date: '2026-11-20', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 20 },
      { date: '2026-12-02', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10 }
    ],
    issues: [{ date: '2026-12-05', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 6 }] }],
    returns: [{ kind: 'purchase', date: '2026-12-06', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 2 }] }],
    adjustments: [{ date: '2026-12-07', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: -1 }]
  };
  const s = stockPeriodReport(range, stockDocs);
  const row = s.rows[0];
  ok(row.opening === 20, 'أول المدة ٢٠', String(row.opening));
  ok(row.in === 10, 'الوارد ١٠');
  ok(row.out === 9, 'المنصرف ٦ + ٢ + ١ = ٩', String(row.out));
  ok(row.closing === 21, 'آخر المدة ٢١', String(row.closing));
  ok(s.totals.closing === 21, 'إجمالي آخر المدة');
}


// الأرقام السالبة والنسب: القوسين بدل علامة الطرح اللي بتطلع في آخر الرقم في العربي
ok(egp(-4707) === '(٤,٧٠٧ ج)', 'سالب بين قوسين');
ok(egp(14300) === '١٤,٣٠٠ ج', 'موجب زي ما هو');
ok(pctLabel(-32.2) === '(٣٢.٢٪)', 'نسبة سالبة بين قوسين');
ok(pctLabel(15) === '١٥٪', 'نسبة موجبة');
ok(pctLabel(0) === '٠٪', 'صفر');
ok(pctLabel(null) === '', 'مفيش نسبة');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تقارير)`);
