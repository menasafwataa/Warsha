// مستندات الفلوس من مصدر واحد: كل شاشة بتقرا الفواتير والمدفوعات والمرتجعات
// من نفس المكان. قبل كده كان فيه ٩ أماكن بيكتبوا الأقلام بإيديهم.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/function billingDocs\(\)/.test(app), 'فيه billingDocs()');
ok(/function invPaid\(/.test(app), 'فيه invPaid() للفاتورة بعد المدفوع والمرتجع');
ok(/function agingOf\(/.test(app), 'فيه agingOf() لأعمار الديون');
ok(/function customerNet\(/.test(app), 'فيه customerNet() لصافي حساب العميل');

// مفيش حد بينادي الدوال الأساسية بأقلام مكتوبة بإيده
ok(!/agingReport\(state\.invoices/.test(app), 'مفيش agingReport بأقلام بإيد');
ok(!/withDocumentedPaid\([^)]*state\.payments/.test(app), 'مفيش withDocumentedPaid بأقلام بإيد');
ok(!/netCustomerOutstanding\(customerAccount\([^;]*state\.payments/.test(app), 'مفيش customerAccount+netCustomerOutstanding بإيد');

// وكل الأماكن اللي بتعرض فلوس بتقرا من الدوال
const invPaidUses = (app.match(/invPaid\(/g) || []).length;
ok(invPaidUses >= 4, 'invPaid مستخدمة في الأماكن اللي بتعرض الفواتير', String(invPaidUses));
ok((app.match(/agingOf\(\)/g) || []).length >= 3, 'agingOf مستخدمة في كل مكان');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مصدر واحد لمستندات الفلوس)`);
