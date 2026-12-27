// كشف الحساب بيعرض نفس أرقام الفاتورة بالحرف: الإجمالي − المرتجعات = الصافي، والمستحق = الصافي − المدفوع.
import { customerStatement } from '../statement.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const inv = { id: 'i1', number: 1, date: '2026-12-14', total: 16006.95 };
// المدفوع من مستند الدفعة، مش من رقم على الفاتورة
const pay5000 = { id: 'p1', invoiceId: 'i1', amount: 5000, date: '2026-12-14', method: 'cash' };
const ret = { id: 'r1', kind: 'sale', invoiceId: 'i1', date: '2026-12-14', amount: 2000, refund: 'account' };

const st = customerStatement({ customer: { id: 'c1' }, invoices: [inv], payments: [pay5000], returns: [ret], orders: [] });
ok(st.totals.invoices === 16006.95, 'إجمالي الفواتير', String(st.totals.invoices));
ok(st.totals.returns === 2000, 'المرتجعات', String(st.totals.returns));
ok(st.totals.net === 14006.95, 'الصافي = الإجمالي − المرتجعات', String(st.totals.net));
ok(st.closing === 9006.95, 'المستحق = الصافي − المدفوع', String(st.closing));

// مرتجع بكاش: بيتسجل على الحساب تاني (الفلوس طلعت من الدرج)
const cash = customerStatement({ customer: {}, invoices: [inv], payments: [pay5000], returns: [{ ...ret, refund: 'cash' }], orders: [] });
ok(cash.totals.net === 14006.95, 'الصافي مش بيتأثر بنوع رد الفلوس', String(cash.totals.net));
// الدفعة 5000: 16006.95 − 5000 − 2000 + 2000 (كاش رجع للعميل) = 11006.95
ok(cash.closing === 11006.95, 'الكاش بيرجع على الحساب', String(cash.closing));

// بلا مرتجعات: الصافي = الإجمالي
const plain = customerStatement({ customer: {}, invoices: [inv], payments: [], returns: [], orders: [] });
ok(plain.totals.net === 16006.95, 'من غير مرتجعات الصافي = الإجمالي', String(plain.totals.net));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (صافي كشف الحساب)`);
