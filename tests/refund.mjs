// مرتجع البيع: الكاش بيطلع من الخزنة، والحساب بينقص في الحالتين.
// القاعدة اللي بنختبر بيها: الخزنة + مستحق العميل = صافي البضاعة اللي معاه.
import { invoiceFromOrder, customerAccount, withDocumentedPaid } from '../invoice.js';
import { saleReturnRecord, netCustomerOutstanding, saleCashRefunds } from '../returns.js';
import { treasuryLedger } from '../treasury.js';
import { customerStatement } from '../statement.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settings = { accounts: [{ id: 'acc-cash', name: 'خزنة الورشة', kind: 'cash', opening: 0 }] };

function scenario({ total, paid, ret, refund }) {
  const inv = {
    ...invoiceFromOrder({ id: 'o1', customerId: 'c1', total, deposit: 0, date: '2026-12-01', customer: { name: 'عميل' }, units: [] }, 1),
    id: 'inv1'
  };
  const payments = paid ? [{ id: 'p1', date: '2026-12-01', amount: paid, invoiceId: 'inv1', customerId: 'c1', accountId: 'acc-cash' }] : [];
  const returns = ret ? [saleReturnRecord({
    invoiceId: 'inv1', customerId: 'c1', date: '2026-12-05', method: 'cash', refund,
    lines: [{ name: 'مرتجع فاتورة 1', qty: 1, amount: ret }]
  })] : [];
  const shown = withDocumentedPaid(inv, payments);
  const acc = customerAccount('c1', [], [inv], 0, payments);
  const net = netCustomerOutstanding(acc, returns, 'c1');
  const ledger = treasuryLedger(settings, { payments, returns });
  const st = customerStatement({ customer: { id: 'c1' }, invoices: [shown], payments, returns, orders: [] });
  return {
    cash: ledger.accounts[0].balance,
    balance: net.outstanding,
    statementClosing: st.closing,
    refundsCash: st.totals.refundsCash,
    goods: total - (ret || 0),
    sum: Math.round((ledger.accounts[0].balance + net.outstanding) * 100) / 100
  };
}

// ١) آجل بلا دفع + مرتجع على الحساب
{
  const r = scenario({ total: 1000, paid: 0, ret: 200, refund: 'account' });
  ok(r.cash === 0, '١ الخزنة', String(r.cash));
  ok(r.balance === 800, '١ رصيد العميل', String(r.balance));
  ok(r.sum === r.goods, '١ الخزنة + الرصيد = صافي البضاعة', `${r.sum} vs ${r.goods}`);
  ok(r.statementClosing === r.balance, '١ الكشف = الرصيد', String(r.statementClosing));
  ok(r.refundsCash === 0, '١ مفيش كاش اترد');
}

// ٢) آجل مدفوع جزئي + مرتجع كاش
{
  const r = scenario({ total: 1000, paid: 300, ret: 200, refund: 'cash' });
  ok(r.cash === 100, '٢ الخزنة نزلت بالكاش اللي اترد', String(r.cash));
  ok(r.balance === 700, '٢ رصيد العميل', String(r.balance));
  ok(r.sum === r.goods, '٢ الخزنة + الرصيد = صافي البضاعة', `${r.sum} vs ${r.goods}`);
  ok(r.statementClosing === r.balance, '٢ الكشف = الرصيد', String(r.statementClosing));
  ok(r.refundsCash === 200, '٢ الكشف بيوضّح الكاش اللي اترد', String(r.refundsCash));
}

// ٣) آجل مدفوع جزئي + مرتجع خصم من الحساب
{
  const r = scenario({ total: 1000, paid: 300, ret: 200, refund: 'account' });
  ok(r.cash === 300, '٣ الخزنة مابتتحركش في الخصم', String(r.cash));
  ok(r.balance === 500, '٣ رصيد العميل نقص بقيمة المرتجع', String(r.balance));
  ok(r.sum === r.goods, '٣ الخزنة + الرصيد = صافي البضاعة', `${r.sum} vs ${r.goods}`);
  ok(r.statementClosing === r.balance, '٣ الكشف = الرصيد', String(r.statementClosing));
}

// ٤) كاش مدفوع بالكامل + مرتجع كاش
{
  const r = scenario({ total: 1000, paid: 1000, ret: 200, refund: 'cash' });
  ok(r.cash === 800, '٤ الخزنة', String(r.cash));
  ok(r.balance === 0, '٤ العميل ماعليهوش ولا له', String(r.balance));
  ok(r.sum === r.goods, '٤ الخزنة + الرصيد = صافي البضاعة', `${r.sum} vs ${r.goods}`);
  ok(r.statementClosing === 0, '٤ الكشف = صفر', String(r.statementClosing));
}

// ٥) الافتراضي: المرتجع من غير تحديد = خصم من الحساب (مش كاش)
{
  const r = saleReturnRecord({ invoiceId: 'i', customerId: 'c', lines: [{ name: 'بند', amount: 100 }] });
  ok(r.refund === 'account', 'الافتراضي خصم من الحساب', String(r.refund));
  ok(saleCashRefunds([r]) === 0, 'ومابيطلعش كاش من الخزنة');
  const cash = saleReturnRecord({ invoiceId: 'i', customerId: 'c', lines: [{ name: 'بند', amount: 100 }], refund: 'cash' });
  ok(saleCashRefunds([cash]) === 100, 'الكاش بيتحسب', String(saleCashRefunds([cash])));
}

// ٦) مرتجع شراء نقدي: الفلوس بترجع للخزنة (مش بتطلع)
{
  const ledger = treasuryLedger(settings, { returns: [{ id: 'pr', kind: 'purchase', terms: 'cash', amount: 500 }] });
  ok(ledger.accounts[0].balance === 500, 'مرتجع شراء نقدي بيدخل الخزنة', String(ledger.accounts[0].balance));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مرتجعات وكاش)`);
