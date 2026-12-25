// الخزنة: شراء نقدي لازم يطلع من الخزنة بنفس عملة المستند — حتى لو من غير مورد.
// العلّة: حركة المورد للنقدي كانت بتتسجل بس لو فيه مورد، فشراء نقدي من غير مورد
// كان بيدخل «فواتير الشراء» وماينزلش من الخزنة خالص (٦٠٠٠ $ دخل ومخرجش).
import assert from 'node:assert/strict';
import { treasuryLedger } from '../treasury.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const S = {
  currency: 'EGP',
  treasury: { accounts: [{ id: 'cash', name: 'الخزنة', kind: 'cash', opening: 0, currency: 'USD' }], defaultAccountId: 'cash' }
};

ok('شراء نقدي بالدولار بينزل من خزنة الدولار', () => {
  const ledger = treasuryLedger(S, {
    payments: [],
    supplierMoves: [
      { id: 'mv1', kind: 'payment', supplierId: '', amount: 6000, currency: 'USD', amountIn: 6000, date: '2026-12-19' }
    ]
  });
  const acc = ledger.accounts.find((a) => a.id === 'cash');
  assert.equal(acc.out, 6000, 'الخروج مش متسجل: ' + acc.out);
  assert.equal(acc.balance, -6000, 'الرصيد مش اتأثر: ' + acc.balance);
});

ok('دخل ١٠٩٠٠ وخروج ٦٠٠٠ = رصيد ٤٩٠٠', () => {
  const ledger = treasuryLedger(S, {
    payments: [{ id: 'p1', amount: 10900, currency: 'USD', date: '2026-12-18', method: 'cash', accountId: 'cash' }],
    supplierMoves: [{ id: 'mv1', kind: 'payment', supplierId: '', amount: 6000, currency: 'USD', date: '2026-12-19', accountId: 'cash' }]
  });
  const acc = ledger.accounts.find((a) => a.id === 'cash');
  assert.equal(acc.in, 10900, 'الداخل غلط: ' + acc.in);
  assert.equal(acc.out, 6000, 'الخارج غلط: ' + acc.out);
  assert.equal(acc.balance, 4900, 'الرصيد غلط: ' + acc.balance);
});

console.log(`\n✓ ${pass} اختبار ناجح (الخزنة والعملات)`);

// المسار الحقيقي مش الخزنة: شاشة «فاتورة شراء» كانت بتعمل حركة الدفع جوه شرط
// «فيه مورد»، فالشراء النقدي من غير مورد كان بيدخل الفواتير وماينزلش من الخزنة.
// الخزنة كانت سليمة والمسار هو اللي ناقص — فالتست بيمسك الاتنين.
import { readFileSync } from 'node:fs';
const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok('فاتورة الشراء بتسجل الدفع النقدي برّه شرط المورد', () => {
  const at = appSrc.indexOf('فاتورة شراء ${inv.number}');
  assert.ok(at > 0, 'بلوك فاتورة الشراء مش موجود');
  const block = appSrc.slice(Math.max(0, at - 900), at + 1200);
  assert.ok(/const owedTotal = purchaseTotalOf\(inv\);/.test(block), 'البلوك مش بيحسب إجمالي الفاتورة مع الضريبة');
  assert.ok(/if \(owedTotal > 0\) \{/.test(block), 'البلوك لسه مربوط بشرط المورد');
  assert.ok(/if \(inv\.supplierId\) \{/.test(block), 'حركة رصيد المورد لازم تفضل بشرط المورد');
  assert.ok(/if \(inv\.terms === 'cash'\) \{/.test(block), 'حركة الكاش مش موجودة');
  const cashAt = block.indexOf("if (inv.terms === 'cash')");
  const supAt = block.indexOf('if (inv.supplierId)');
  assert.ok(cashAt > supAt, 'حركة الكاش جوه شرط المورد — ده بالظبط العيب');
  assert.ok(/sourcePurchaseId/.test(block), 'الحركة مش مربوطة بالفاتورة');
});
