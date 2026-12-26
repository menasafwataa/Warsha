// مرتجع شراء في البروفايل التجريبي كان من غير `kind`، فكان **بيختفي** من كشف المورد:
// الرصيد كان 1,500 والصح 1,250 (2,500 مشتريات - 1,000 مدفوع - 250 مرتجع).
// القاعدة: أي مستند بيحرّك رصيد لازم يبان في الكشف — والنوع الغايب بيتعرف من طرفه.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isPurchaseReturn, isSaleReturn, supplierReturnEffect } from '../returns.js';
import { supplierStatement } from '../payments.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  \u2713 ' + n); };

const sup = { id: 's1', openingBalance: 0 };
const moves = [
  { id: 'm1', kind: 'purchase', date: '2026-12-02', amount: 2500 },
  { id: 'm2', kind: 'payment', date: '2026-12-25', amount: 1000 }
];
const bareReturn = { id: 'r1', supplierId: 's1', date: '2026-12-03', terms: 'credit', amount: 250, lines: [{ bars: 1 }] };

ok('مرتجع من غير نوع وليه مورد = مرتجع شراء', () => {
  assert.equal(isPurchaseReturn(bareReturn), true);
  assert.equal(isSaleReturn(bareReturn), false);
});

ok('مرتجع من غير نوع وليه عميل = مرتجع بيع', () => {
  assert.equal(isSaleReturn({ id: 'r2', customerId: 'c1', amount: 100 }), true);
  assert.equal(isPurchaseReturn({ id: 'r2', customerId: 'c1', amount: 100 }), false);
});

ok('كشف المورد فيه سطر المرتجع والرصيد 1,250 مش 1,500', () => {
  const st = supplierStatement(sup, moves, { returns: [bareReturn], supplierId: 's1' });
  assert.equal(st.rows.length, 3, 'سطر المرتجع مش في الكشف');
  assert.ok(st.rows.some((r) => r.kind === 'purchaseReturn'), 'مفيش سطر مرتجع');
  assert.equal(st.balance, 1250);
});

ok('رصيد المورد بعد المرتجع بنفس الدالة', () => {
  const eff = supplierReturnEffect({ balance: 1500 }, [bareReturn], 's1');
  assert.equal(eff.balance, 1250);
});

ok('البروفايل التجريبي بيكتب نوع المرتجع', () => {
  const at = app.indexOf("id: 'demo-ret1'");
  assert.ok(at > 0, 'المرتجع التجريبي مش موجود');
  assert.ok(/kind: 'purchase'/.test(app.slice(at, at + 200)), 'المرتجع التجريبي من غير kind');
});

console.log(`\n${pass} tests passed`);
