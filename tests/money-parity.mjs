// فلوس العميل = مستندات الدفعات = الداخل في الخزنة. أي اختلاف بين التلاتة عيب حرج.
import { invoiceFromOrder, withDocumentedPaid, paidFromDocs } from '../invoice.js';
import { depositRecord } from '../payments.js';
import { customerStatement } from '../statement.js';
import { treasuryLedger } from '../treasury.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const order = (total, deposit) => ({ id: 'o1', customerId: 'c1', total, deposit, date: '2026-12-01', customer: { name: 'عميل' }, units: [] });
const settings = { accounts: [{ id: 'acc-cash', name: 'خزنة الورشة', kind: 'cash', opening: 0 }] };

function scenario(name, total, deposit, laterPayments) {
  const inv = { ...invoiceFromOrder(order(total, deposit), 1), id: 'inv1' };
  const payments = [];
  const dep = depositRecord(inv, { accountId: 'acc-cash', amount: deposit });
  if (dep) payments.push(dep);
  for (const amount of laterPayments) {
    payments.push({ id: 'p' + payments.length, date: '2026-12-02', amount, invoiceId: 'inv1', customerId: 'c1', accountId: 'acc-cash' });
  }
  const shown = withDocumentedPaid(inv, payments);
  const st = customerStatement({ customer: { id: 'c1' }, invoices: [shown], payments, returns: [], orders: [] });
  const ledger = treasuryLedger(settings, { payments });
  const docsTotal = paidFromDocs('inv1', payments);
  ok(st.totals.paid === docsTotal, `${name}: كشف الحساب = المستندات`, `${st.totals.paid} vs ${docsTotal}`);
  ok(ledger.accounts[0].in === docsTotal, `${name}: الخزنة = المستندات`, `${ledger.accounts[0].in} vs ${docsTotal}`);
  ok(shown.remaining === Math.round((total - docsTotal) * 100) / 100, `${name}: الباقي`, `${shown.remaining}`);
  return { shown, st, ledger };
}

scenario('فاتورة بلا دفعة', 10000, 0, []);
scenario('عربون', 10000, 3000, []);
scenario('دفعة جزئية', 10000, 0, [2000]);
scenario('دفعة كاملة', 10000, 0, [10000]);
const over = scenario('دفعة أكبر من الإجمالي', 10000, 0, [12000]);
ok(over.shown.remaining === -2000, 'زيادة عن الإجمالي بتظهر سالب مش بتتصفّر');
ok(over.shown.status === 'overpaid', 'دفعة أكبر من الإجمالي = زيادة دفع');

// العربون بيدخل الخزنة زي أي دفعة
const s1 = scenario('عربون + دفعة', 10000, 3000, [1000]);
ok(s1.st.totals.paid === 4000, 'مجموع العربون والدفعة', String(s1.st.totals.paid));
ok(s1.ledger.accounts[0].in === 4000, 'الخزنة شافت الاتنين', String(s1.ledger.accounts[0].in));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تطابق الفلوس)`);
