// العملة اللي المستخدم بيختارها في «توريد جديد» كانت بتضيع: المستند يتسجل EGP دايمًا،
// فيبقى رقم باليورو معروض كأنه جنيه، وإجمالي المشتريات يجمع عملتين في رقم واحد.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { purchasesSummary, invoiceAmountView } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('التوريد بيسجّل العملة اللي اتاختارت', () => {
  const i = src.indexOf("$('#dlvf', root).addEventListener('submit'");
  const body = src.slice(i, i + 4000);
  assert.ok(/rec\.currency = code;/.test(body), 'عملة التوريد مش بتتحفظ');
  assert.ok(/rec\.amountIn = rec\.amountFx;/.test(body), 'المبلغ بعملة المستخدم مش متسجل');
});

ok('فاتورة الشراء بتاخد نفس العملة والمبلغ', () => {
  assert.ok(/purchaseInv\.currency = rec\.currency/.test(src), 'فاتورة الشراء مش بتاخد العملة');
  assert.ok(/purchaseInv\.amountIn = rec\.amountIn;/.test(src), 'فاتورة الشراء مش بتاخد المبلغ بعملة المستخدم');
});

ok('الإجمالي ما بيجمعش عملتين', () => {
  const mixed = purchasesSummary([
    { id: 'a', date: '2026-12-01', amount: 100, currency: 'EGP' },
    { id: 'b', date: '2026-12-02', amount: 200, currency: 'EUR' }
  ]);
  assert.equal(mixed.total, null, 'لسه بيجمع عملتين في رقم');
  assert.equal(mixed.mixed, true);
  assert.deepEqual(mixed.byCurrency.map((c) => c.code).sort(), ['EGP', 'EUR']);

  const one = purchasesSummary([
    { id: 'a', date: '2026-12-01', amount: 100, currency: 'EGP' },
    { id: 'b', date: '2026-12-02', amount: 50, currency: 'EGP' }
  ]);
  assert.equal(one.total, 150);
  assert.equal(one.mixed, false);
});

ok('شاشة المشتريات بتعرض كل عملة لوحدها', () => {
  const i = src.indexOf('function viewPurchases()');
  const body = src.slice(i, i + 1400);
  assert.ok(/byCurrency\.map/.test(body), 'الشاشة لسه بتعرض رقم واحد');
  assert.ok(/egpIn\(/.test(body), 'الشاشة مش بتعرض عملة المستند');
});

ok('سعر الصرف ظاهر وقابل للتعديل، والمستخدم اللي بيحدده هو اللي بيتحسب', () => {
  const i = src.indexOf("$('#dlvf', root).addEventListener('submit'");
  const body = src.slice(i, i + 2500);
  assert.ok(/const typedRate = pnum\(f\.get\('fxRate'\)\);/.test(body), 'السعر المكتوب مش بيتقرا');
  assert.ok(/typedRate > 0 \? typedRate : rateOf/.test(body), 'السعر المكتوب مش هو اللي بيتحسب');
  // التحويل نفسه لازم يستخدم نفس السعر — قبل كده كان بيحوّل بسعر الإعدادات
  assert.ok(/Math\.round\(kIn \* rate \* 100\) \/ 100/.test(body), 'التحويل لسه بسعر الإعدادات مش السعر المكتوب');
  assert.ok(/id="dlvFxRate"/.test(src), 'مفيش خانة لسعر الصرف في الفورم');
});

ok('إجمالي كل عملة من مبلغها هي، مش من المعادل', () => {
  const r = purchasesSummary([
    { id: 'a', date: '2026-12-01', amount: 10000, amountIn: 200, currency: 'USD', fx: { code: 'USD', rate: 50 } },
    { id: 'b', date: '2026-12-02', amount: 400, amountIn: 400, currency: 'USD' }
  ]);
  assert.equal(r.total, 600, 'الإجمالي بيجمع المعادل مش المبلغ الأصلي');
});

ok('الإجمالي = مجموع اللي معروض على السطور، لكل عملة', () => {
  const invoices = [
    { id: 'a', date: '2026-12-01', amount: 10000, amountIn: 200, currency: 'USD', fx: { code: 'USD', rate: 50 } },
    { id: 'b', date: '2026-12-02', amount: 200, currency: 'EGP' },
    { id: 'c', date: '2026-12-03', amount: 400, amountIn: 400, currency: 'USD' }
  ];
  const sum = purchasesSummary(invoices, { fallbackCode: 'USD' });
  const shown = {};
  for (const i of invoices) {
    const v = invoiceAmountView(i, 'USD');
    shown[v.code] = (shown[v.code] || 0) + v.amount;
  }
  for (const row of sum.byCurrency) assert.equal(row.total, shown[row.code], 'إجمالي ' + row.code + ' مش مجموع السطور');
});

ok('سطر التحويل ما يظهرش على فاتورة بالعملة الأساسية ولا بسعر صفر', () => {
  const base = invoiceAmountView({ currency: 'EGP', amount: 200 }, 'EGP');
  assert.equal(base.converted, false, 'فاتورة أساسية بتظهر كأنها محوّلة');
  const zero = invoiceAmountView({ currency: 'USD', amount: 200, amountIn: 200, fx: { code: 'USD', rate: 0 } }, 'EGP');
  assert.equal(zero.converted, false, 'سعر صفر بيتعرض كتحويل');
  const real = invoiceAmountView({ currency: 'USD', amount: 10000, amountIn: 200, fx: { code: 'USD', rate: 50 } }, 'EGP');
  assert.equal(real.converted, true);
  assert.equal(real.amount, 200);
});

console.log(`\n✓ ${pass} اختبار ناجح (عملة المشتريات)`);
