// ترحيل العربون: خطة قبل/بعد، تنفيذ بزرار، تسجيل في النشاط، وتشغيل تاني بأمان.
import { planDepositMigration, applyDepositMigration, migrationLogEntry, addActivity, docsPaidOf } from '../paymigrate.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const invoices = [
  { id: 'inv1', number: 1, date: '2026-12-11', total: 14300, paid: 6250, customerId: 'c1', customer: { name: 'وليد عادل' } },
  { id: 'inv2', number: 2, date: '2026-12-12', total: 5000, paid: 5000, customerId: 'c2', customer: { name: 'محمود' } },
  { id: 'inv3', number: 3, date: '2026-12-13', total: 2000, paid: 0, customerId: 'c3', customer: {} }
];
const payments = [
  { id: 'p1', invoiceId: 'inv1', amount: 3250, date: '2026-12-11' },
  { id: 'p2', invoiceId: 'inv2', amount: 5000, date: '2026-12-12' }
];

const plan = planDepositMigration({ invoices, payments });
ok(plan.count === 1, 'فاتورة واحدة محتاجة ترحيل', String(plan.count));
ok(plan.totalDiff === 3000, 'الفرق الكلي ٣٠٠٠', String(plan.totalDiff));
ok(plan.rows[0].invoiceId === 'inv1', 'الفاتورة الصح');
ok(plan.rows[0].stored === 6250 && plan.rows[0].docs === 3250, 'قبل/بعد');
ok(plan.anomalies.length === 0, 'مفيش شاذ في الأول');

const result = applyDepositMigration({ invoices, payments }, { accountId: 'acc-cash', workshopId: 'w1' });
ok(result.created.length === 1, 'مستند واحد اتعمل');
ok(result.created[0].amount === 3000, 'المبلغ ٣٠٠٠');
ok(result.created[0].date === '2026-12-11', 'تاريخ الفاتورة');
ok(result.created[0].note.includes('عربون'), 'الملاحظة مكتوبة');
ok(result.created[0].accountId === 'acc-cash', 'الحساب الافتراضي');

// تشغيل تاني: الفرق بقى صفر ومفيش مستند مكرر
const after = [...payments, ...result.created];
const plan2 = planDepositMigration({ invoices, payments: after });
ok(plan2.count === 0 && plan2.totalDiff === 0, 'التشغيل التاني مش بيعمل حاجة');
ok(docsPaidOf('inv1', after) === 6250, 'المستندات بقت مساوية للمخزّن');

// حالة شاذة: مستندات أكتر من المخزّن — بتتعرض ومبتتلمسش
const odd = planDepositMigration({ invoices, payments: [...payments, { id: 'px', invoiceId: 'inv1', amount: 9000 }] });
ok(odd.anomalies.length === 1, 'الحالة الشاذة ظاهرة');
ok(odd.actionable.length === 0, 'ومش داخلة التنفيذ');

const entry = migrationLogEntry(result, '2026-12-12T03:00:00.000Z');
ok(entry.kind === 'deposit-migration' && entry.totalDiff === 3000, 'سطر النشاط');
ok(entry.created === 1 && entry.name === 'ترحيل العربون', 'اسم العملية في السجل');
const log = addActivity([], entry);
ok(log.length === 1 && log[0].id === entry.id, 'السجل بيحفظ');
ok(addActivity(log, migrationLogEntry(result, '2026-12-12T04:00:00.000Z'))[0].at === '2026-12-12T04:00:00.000Z', 'الأحدث فوق');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (ترحيل العربون)`);
