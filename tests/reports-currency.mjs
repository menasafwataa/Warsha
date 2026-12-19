// قرار محاسبي: الإجماليات ما تجمعش عملتين في رقم واحد، وما تعملش تحويل صامت.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { rangeReport, taxReport, splitByCurrency } from '../reports.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const docs = {
  baseCurrency: 'EGP',
  invoices: [
    { id: 'i1', date: '2026-03-01', total: 1000, taxAmount: 0, currency: 'EGP', orderId: 'o1' },
    { id: 'i2', date: '2026-03-02', total: 200, taxAmount: 0, currency: 'USD', orderId: 'o2' }
  ],
  orders: [
    { id: 'o1', date: '2026-03-01', costTotal: 600, currency: 'EGP' },
    { id: 'o2', date: '2026-03-02', costTotal: 120, currency: 'USD' }
  ],
  payments: [{ id: 'p1', date: '2026-03-03', amount: 300, currency: 'USD' }],
  purchases: [{ id: 'pu1', date: '2026-03-04', amount: 400, currency: 'EGP' }],
  expenses: [{ id: 'e1', date: '2026-03-05', amount: 50, currency: 'EGP' }]
};

ok('عملة واحدة: نفس الأرقام زي الأول', () => {
  const r = rangeReport({ from: '2026-03-01', to: '2026-03-31' }, { ...docs, invoices: [docs.invoices[0]], orders: [docs.orders[0]], payments: [], purchases: [], expenses: [] });
  assert.equal(r.mixed, false);
  assert.equal(r.sales, 1000);
  assert.equal(r.cost, 600);
});

ok('أكتر من عملة: مفيش جمع ومفيش رقم إجمالي', () => {
  const r = rangeReport({ from: '2026-03-01', to: '2026-03-31' }, docs);
  assert.equal(r.mixed, true);
  assert.equal(r.sales, null, 'الإجمالي اتجمع رغم اختلاف العملة');
  assert.equal(r.net, null);
  assert.equal(r.byCurrency.EGP.sales, 1000);
  assert.equal(r.byCurrency.USD.sales, 200);
  assert.equal(r.byCurrency.USD.collections, 300);
  assert.deepEqual(Object.keys(r.byCurrency).sort(), ['EGP', 'USD']);
});

ok('المستند اللي مالهوش عملة بياخد عملة الورشة', () => {
  const g = splitByCurrency({ invoices: [{ total: 10 }, { total: 20, currency: 'USD' }] }, 'EGP');
  assert.equal(g.get('EGP').invoices.length, 1);
  assert.equal(g.get('USD').invoices.length, 1);
});

ok('تقرير الضريبة كذلك لكل عملة', () => {
  const taxed = { ...docs, invoices: docs.invoices.map((i) => ({ ...i, taxAmount: 14 })) };
  const t = taxReport({ from: '2026-03-01', to: '2026-03-31' }, taxed, { currency: 'EGP', tax: { rate: 14 } });
  assert.equal(t.mixed, true);
  assert.equal(t.payable, null);
  assert.ok(t.byCurrency.EGP && t.byCurrency.USD);
  // العدادات بتتجمع من العملات — كانت بتطلع صفر رغم وجود فواتير
  assert.equal(t.invoicesWithTax, 2, 'عداد الفواتير اللي عليها ضريبة غلط');
  assert.equal(t.invoicesWithoutTax, 0);
});

ok('الشاشة بتعرض قسم لكل عملة ومكتوب إن مفيش جمع', () => {
  assert.ok(/r\.mixed \? `<p class="note" style="color:#8a4b00">\$\{esc\(t\('rep\.mixedNote'\)\)\}<\/p>`/.test(src), 'مفيش تنبيه اختلاط العملات');
  assert.ok(/curKeys\.map\(\(code\) => \(r\.mixed \? head\(code\) : ''\)/.test(src), 'مفيش قسم لكل عملة');
  assert.ok(/inCur\(code, v\)/.test(src), 'الأرقام لسه بعملة الورشة');
});

console.log(`\n✓ ${pass} اختبار ناجح (التقارير بعملاتها)`);
