// «المدفوع» مصدره مستندات الدفعات بس.
// الاختبار ده بيفشل لو أي ملف (غير invoice.js) كتب على invoice.paid بإيده،
// وبيقارن رقم الشاشة برقم المستندات في نفس السيناريو.
import { readFileSync } from 'node:fs';
import { invoiceFromOrder, customerAccount, withDocumentedPaid, applyDocumentedPaid, paidFromDocs } from '../invoice.js';
import { depositRecord } from '../payments.js';
import { customerStatement } from '../statement.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) فحص الكود: ممنوع كتابة مباشرة على paid خارج invoice.js
const files = ['app.js', 'statement.js', 'thermal.js', 'share.js', 'video.js', 'reports.js', 'treasury.js', 'payments.js'];
const writeRe = /\.paid\s*(=(?!=)|\+=|-=)/;
for (const f of files) {
  let src = '';
  try { src = readFileSync(new URL('../' + f, import.meta.url), 'utf8'); } catch { continue; }
  const lines = src.split('\n');
  const bad = lines.map((l, i) => ({ l, i: i + 1 }))
    .filter((x) => writeRe.test(x.l) && !/^\s*\/\//.test(x.l));
  ok(bad.length === 0, `${f}: مفيش كتابة مباشرة على paid`, bad.map((b) => `سطر ${b.i}: ${b.l.trim()}`).join(' · '));
}

// ٢) أمر فيه عربون: الفاتورة بتتولد بمدفوع صفر، والعربون مستند
const order = { id: 'o1', customerId: 'c1', total: 10000, deposit: 3000, date: '2026-12-01', customer: { name: 'عميل' }, units: [] };
const inv = { ...invoiceFromOrder(order, 1), id: 'inv1' };
// قرار ١٩ ديسمبر: الحقل نفسه مبقاش موجود — مفيش رقم مخزّن يتعارض مع الدفعات
ok(!('paid' in inv), 'الفاتورة الجديدة مفيهاش حقل paid خالص', Object.keys(inv).filter((k) => k === 'paid').join());
ok(Number(withDocumentedPaid(inv, [], []).paid) === 0, 'العربون مش مخبوز في الفاتورة (المدفوع من المستندات = 0)');
const dep = depositRecord(inv, { accountId: 'acc-cash', amount: order.deposit });
ok(!!dep && Number(dep.amount) === 3000, 'العربون بقى مستند دفعة', JSON.stringify(dep && dep.amount));

// ٣) فاتورة قديمة عليها مدفوع مخزّن أكبر من المستندات: الشاشة تتبع المستندات
const stale = { ...inv, paid: 6250, remaining: 3750, status: 'partial' };
const docs = [dep, { id: 'p2', date: '2026-12-02', amount: 1000, invoiceId: 'inv1', customerId: 'c1' }];
const shown = withDocumentedPaid(stale, docs);
ok(shown.paid === 4000, 'withDocumentedPaid بتتجاهل المخزّن', String(shown.paid));
ok(shown.remaining === 6000, 'الباقي من المستندات', String(shown.remaining));
ok(applyDocumentedPaid(stale, docs).paid === 4000, 'applyDocumentedPaid نفس الرقم', String(applyDocumentedPaid(stale, docs).paid));
ok(paidFromDocs('inv1', docs) === 4000, 'paidFromDocs', String(paidFromDocs('inv1', docs)));

// ٤) حساب العميل: 14300 إجمالي، مستندات 6250، مخزّن 9000 → لازم يقول 6250
const invBig = { id: 'inv9', number: 1, date: '2026-12-11', customerId: 'c1', total: 14300, paid: 9000, remaining: 5300, status: 'partial' };
const pays = [
  { id: 'd1', date: '2026-12-11', amount: 3000, invoiceId: 'inv9', customerId: 'c1' },
  { id: 'd2', date: '2026-12-11', amount: 3250, invoiceId: 'inv9', customerId: 'c1' }
];
const acc = customerAccount('c1', [], [invBig], 0, pays);
ok(acc.paid === 6250, 'حساب العميل = المستندات', String(acc.paid));
ok(acc.outstanding === 8050, 'مستحق العميل', String(acc.outstanding));
ok(acc.invoices[0].paid === 6250, 'فاتورة العميل بتعرض المستندات', String(acc.invoices[0].paid));
ok(acc.invoices[0].status === 'partial', 'حالة الفاتورة من المستندات', acc.invoices[0].status);

// ٥) كشف الحساب بيطابق نفس الرقم
const st = customerStatement({ customer: { id: 'c1' }, invoices: acc.invoices, payments: pays, returns: [], orders: [] });
ok(st.totals.paid === 6250, 'كشف الحساب = المستندات', String(st.totals.paid));
ok(st.closing === 8050, 'آخر رصيد في الكشف = المستحق', String(st.closing));

// ٦) صفر: فاتورة من غير مستندات بتظهر صفر حتى لو مخزّن عليها رقم
const zero = customerAccount('c1', [], [{ ...invBig, paid: 5000 }], 0, []);
ok(zero.paid === 0 && zero.outstanding === 14300, 'مفيش مستندات = مفيش مدفوع', `${zero.paid}/${zero.outstanding}`);

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مصدر المدفوع)`);
