// تقرير المشتريات: العمود يقول رقم المستند بعملته، مش المعادل بالجنيه.
// العلّة: فاتورة شراء ١٠٠ $ (١ $ = ٥٠ ج) كانت تظهر ٥٠٠٠ $ تحت عمود USD.
import assert from 'node:assert/strict';
import { rangeReport, taxReport } from '../reports.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const usdPurchase = { id: 'p1', number: 1, date: '2026-12-10', currency: 'USD', amountIn: 100, amount: 5000, fx: { rate: 50, code: 'USD' } };
const egpPurchase = { id: 'p2', number: 2, date: '2026-12-11', currency: 'EGP', amountIn: 3000, amount: 3000 };
const docs = {
  baseCurrency: 'EGP',
  invoices: [], payments: [], expenses: [], returns: [], orders: [], supplierMoves: [], wages: [],
  purchases: [usdPurchase, egpPurchase]
};

ok('عمود الدولار بيقول ١٠٠ $ مش ٥٠٠٠', () => {
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs);
  assert.equal(r.mixed, true, 'المفروض التقرير يتقسم بعملات');
  assert.equal(r.byCurrency.USD.purchasesTotal, 100, 'دولار غلط: ' + r.byCurrency.USD.purchasesTotal);
});

ok('عمود الجنيه بيفضل بالجنيه', () => {
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, docs);
  assert.equal(r.byCurrency.EGP.purchasesTotal, 3000, 'جنيه غلط: ' + r.byCurrency.EGP.purchasesTotal);
});

ok('تقرير الضريبة بيمشي على نفس القاعدة', () => {
  const t = taxReport({ from: '2026-12-01', to: '2026-12-31' }, docs, { tax: { rate: 14 } });
  const usd = t.byCurrency && t.byCurrency.USD;
  assert.ok(usd, 'مفيش قسم دولار في تقرير الضريبة');
  // مدخلات الضريبة بتتحسب من ١٠٠ دولار مش من ٥٠٠٠
  assert.ok(usd.purchasesTotal <= 100.01, 'ضريبة الدولار مبنية على الرقم الغلط: ' + usd.purchasesTotal);
});

ok('فاتورة بعملة واحدة من غير تحويل ما بتتغيرش', () => {
  const one = { ...docs, purchases: [egpPurchase] };
  const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, one);
  assert.equal(r.purchasesTotal, 3000, 'الرقم اتغيّر وهو بعملة واحدة');
});

console.log(`\n✓ ${pass} اختبار ناجح (مشتريات بعملات)`);
