import { customerStatement, statementText } from '../statement.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const near = (a, b, t = 0.01) => Math.abs(Number(a) - Number(b)) <= t;

const customer = { id: 'c1', name: 'أحمد', openingBalance: 500 };
// المدفوع مصدره مستندات الدفعات (الفاتورة مش بتخزّن paid — الهجرة بتشيله)
const invoices = [
  { id: 'i1', number: 1, date: '2026-12-01', total: 10000, customerId: 'c1' },
  { id: 'i2', number: 2, date: '2026-12-05', total: 3000, customerId: 'c1' }
];
const payments = [
  { id: 'p0', date: '2026-12-01', amount: 4000, invoiceId: 'i1', method: 'cash' },
  { id: 'p1', date: '2026-12-06', amount: 1000, invoiceId: null, note: 'تحصيل نقدي' }
];
const returns = [{ id: 'r1', kind: 'sale', date: '2026-12-07', amount: 500, reason: 'عيب' }];
const orders = [{ id: 'o1', invoiceId: 'i1' }, { id: 'o2', invoiceId: null }];

{
  const st = customerStatement({ customer, invoices, payments, returns, orders });
  ok(st.rows[0].kind === 'opening', 'أول سطر: الرصيد الافتتاحي');
  ok(near(st.totals.invoices, 13000), 'إجمالي الفواتير ١٣٠٠٠', String(st.totals.invoices));
  ok(near(st.totals.paid, 4000), 'المدفوع ٤٠٠٠');
  ok(near(st.totals.collections, 1000), 'تحصيل مستقل ١٠٠٠');
  ok(near(st.totals.returns, 500), 'مرتجعات ٥٠٠');
  ok(near(st.closing, 500 + 13000 - 4000 - 1000 - 500), 'الرصيد الختامي = ٨٠٠٠', String(st.closing));
  ok(st.totals.uninvoiced === 1, 'فيه أمر واحد لسه من غير فاتورة');
}

{
  const st = customerStatement({ customer, invoices, payments, returns, orders });
  const dates = st.rows.filter((r) => r.date).map((r) => r.date);
  const sorted = [...dates].sort();
  ok(JSON.stringify(dates) === JSON.stringify(sorted), 'الصفوف مرتبة بالتاريخ');
  const last = st.rows[st.rows.length - 1];
  ok(near(last.balance, st.closing), 'الرصيد الجاري في آخر سطر = الختامي');
}

{
  // عميل من غير أي حركة
  const st = customerStatement({ customer: { name: 'جديد' }, invoices: [], payments: [], returns: [], orders: [] });
  ok(st.rows.length === 0 && st.closing === 0, 'عميل جديد: كشف فاضي ورصيد صفر');
}

{
  const st = customerStatement({ customer, invoices, payments, returns, orders });
  const txt = statementText(customer, st, 'ورشتي');
  ok(txt.includes('كشف حساب — أحمد'), 'نص الواتساب فيه اسم العميل');
  ok(txt.includes('الإجمالي المستحق'), 'وفيه الإجمالي');
  ok(!txt.includes('undefined'), 'مفيش undefined في النص');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (كشف حساب عميل)`);
