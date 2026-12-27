// مرتجع أكبر من المدفوع: الكاش اللي بيطلع من الخزنة = المدفوع بس، والباقي رصيد للعميل.
// كان الكشف والخزنة بياخدوا مبلغ المرتجع كله: فاتورة 14,300 مدفوع منها 3,000، مرتجع 5,000
// كان بيطلّع 5,000 كاش من الخزنة (الصح 3,000) و«كاش اترد 5,000» في كشف العميل.
import assert from 'node:assert/strict';
import { cashRefundOf, saleCashRefunds } from '../returns.js';
import { customerStatement } from '../statement.js';
import { treasuryLedger } from '../treasury.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  \u2713 ' + n); };
const bigReturn = { id: 'r1', kind: 'sale', invoiceId: 'i1', customerId: 'c1', date: '2026-12-26', amount: 5000, cashAmount: 3000, creditAmount: 2000, refund: 'cash', accountId: 'acc-cash' };
const smallReturn = { id: 'r2', kind: 'sale', invoiceId: 'i2', customerId: 'c1', date: '2026-12-26', amount: 800, refund: 'cash', accountId: 'acc-cash' };
const accountReturn = { id: 'r3', kind: 'sale', invoiceId: 'i3', customerId: 'c1', date: '2026-12-26', amount: 900, refund: 'account' };

ok('الكاش المحسوب = cashAmount لو موجود', () => {
  assert.equal(cashRefundOf(bigReturn), 3000);
  assert.equal(cashRefundOf(smallReturn), 800);
  assert.equal(cashRefundOf(accountReturn), 0);
  assert.equal(saleCashRefunds([bigReturn, smallReturn, accountReturn]), 3800);
});

ok('كشف العميل: سطر الكاش اترد = 3,000 مش 5,000', () => {
  const st = customerStatement({
    customer: { id: 'c1', name: 'عميل' },
    invoices: [{ id: 'i1', number: 1, date: '2026-12-20', total: 14300, customerId: 'c1' }],
    payments: [{ id: 'p1', invoiceId: 'i1', date: '2026-12-21', amount: 3000 }],
    returns: [bigReturn], orders: []
  });
  const refundRow = st.rows.find((r) => r.kind === 'refund');
  assert.ok(refundRow, 'مفيش سطر كاش اترد');
  assert.equal(refundRow.debit, 3000, 'سطر الكاش أخد مبلغ المرتجع كله');
  assert.equal(st.totals.refundsCash, 3000, 'إجمالي الكاش المردود غلط');
});

ok('الخزنة: الخارج = 3,000 مش 5,000', () => {
  const led = treasuryLedger({ accounts: [{ id: 'acc-cash', name: 'خزنة', kind: 'خزنة', opening: 0 }] }, { returns: [bigReturn] });
  const acc = (led.accounts || [])[0];
  assert.ok(acc, 'مفيش حساب');
  assert.equal(Math.abs(Number(acc.out || 0)), 3000, 'الخزنة طلعت ' + acc.out);
});

console.log(`\n${pass} tests passed`);