// فاتورة شراء آجل بتتحسب مرة واحدة: حركة المورد مربوطة بفاتورتها بالـid.
// العيب اللي اتصلح (مراجعة #١٣): الحركة كانت بتتكتب بـ sourcePurchaseId والتقرير
// بيدوّر على purchaseId، فالفواتير كانت تتحسب مرتين (١٬٦٠٠ بدل ١٬٠٠٠).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rangeReport } from '../reports.js';

const P = (id, date, amount) => ({ id, date, amount, currency: 'EGP', lines: [] });
const base = (moves) => ({
  baseCurrency: 'EGP',
  purchases: [P('pu1', '2026-12-01', 400), P('pu2', '2026-12-02', 600)],
  supplierMoves: moves, invoices: [], orders: [], payments: [], expenses: [], returns: []
});
const range = { from: '2026-12-01', to: '2026-12-31' };

// ١) مربوط بالـid → الإجمالي ١٠٠٠ ومفيش حركة «بدون فاتورة»
{
  const r = rangeReport(range, base([
    { id: 'm1', kind: 'purchase', date: '2026-12-01', amount: 400, purchaseId: 'pu1' },
    { id: 'm2', kind: 'purchase', date: '2026-12-02', amount: 600, purchaseId: 'pu2' },
    { id: 'm3', kind: 'payment', date: '2026-12-01', amount: 400 }
  ]));
  assert.equal(r.purchasesTotal, 1000, 'الإجمالي = الفواتير بس');
  assert.equal(r.purchasesOrphans, 0, 'مفيش حركة بدون فاتورة');
  assert.equal(r.supplierPaid, 400, 'المدفوع للموردين ما اتغيّرش');
}

// ٢) بيانات قديمة بالربط القديم sourcePurchaseId → برضه ١٠٠٠
{
  const r = rangeReport(range, base([
    { id: 'm1', kind: 'purchase', date: '2026-12-01', amount: 400, sourcePurchaseId: 'pu1' },
    { id: 'm2', kind: 'purchase', date: '2026-12-02', amount: 600, sourcePurchaseId: 'pu2' }
  ]));
  assert.equal(r.purchasesTotal, 1000, 'الربط القديم بيتقرا');
  assert.equal(r.purchasesOrphans, 0);
}

// ٣) حركة بلا أي ربط تفضل «بدون فاتورة» وتتضاف (سلوك صح لحركة شراء حقيقية مش مربوطة)
{
  const r = rangeReport(range, base([
    { id: 'm1', kind: 'purchase', date: '2026-12-01', amount: 400, purchaseId: 'pu1' },
    { id: 'm2', kind: 'purchase', date: '2026-12-02', amount: 600, purchaseId: 'pu2' },
    { id: 'm9', kind: 'purchase', date: '2026-12-03', amount: 250 }
  ]));
  // القاعدة (٢٥ ديسمبر): الإجمالي = الفواتير الحقيقية بس؛ الحركة غير المربوطة تتعرض في سطر تحذير
  assert.equal(r.purchasesTotal, 1000, 'الإجمالي ما بيتغيّرش بحركة بدون فاتورة');
  assert.equal(r.purchasesOrphans, 1, 'ومتعدّ واحدة بدون فاتورة');
  assert.equal(r.purchasesOrphanTotal, 250, 'وقيمتها في سطر التحذير');
}

// ٤) الكود بيكتب الربط بالـid في التلات مواضع اللي بتنشئ حركة شراء
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const writes = app.split('kind: \'purchase\'').length - 1;
  assert.ok(writes >= 3, 'عدد مواضع كتابة حركة الشراء اتغير: ' + writes);
  assert.ok(/purchaseId: inv\.id,/.test(app), 'فاتورة الشراء بتكتب purchaseId');
  assert.ok(/purchaseId: inv\.id \};/.test(app) || /workshopId: wid\(\), purchaseId: inv\.id/.test(app), 'شراء الزجاج بيكتب purchaseId');
  assert.ok(/\.\.\.\(purchaseInv \? \{ purchaseId: purchaseInv\.id \} : \{\}\)/.test(app), 'التوريد بيربط حركة المورد بفاتورته');
}

console.log('✓ purchase-credit-once: الشراء الآجل بيتحسب مرة واحدة (١٬٠٠٠ مش ١٬٦٠٠)');
