// تصدير Excel: الأرقام في الملف لازم تساوي الشاشة — سعر العميل مش فاضي، والمدفوع من مستندات الدفع
import { datasets } from '../export.js';
import { workOrderRows } from '../thermal.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const state = {
  orders: [{ id: 'o1', date: '2026-12-18', customer: { name: 'عميل' }, areaM2: 9.6, total: 38388.75, status: 'new' }],
  invoices: [{ id: 'i1', date: '2026-12-18', customer: { name: 'عميل' }, total: 38388.75, paid: 0 }],
  payments: [{ id: 'p1', invoiceId: 'i1', amount: 500 }]
};
const ds = datasets(state, {});
const orders = ds.find((d) => d.key === 'orders');
const invoices = ds.find((d) => d.key === 'invoices');

ok(orders.rows[0].sale === 38388.75, 'سعر العميل في ملف الأوامر = إجمالي الأمر (مش فاضي)');
ok(invoices.rows[0].paid === 500, 'المدفوع في ملف الفواتير = مستندات الدفع (500)');
ok(invoices.rows[0].remaining === 37888.75, 'الباقي = الإجمالي − المدفوع (37,888.75)');

// الحرارية: بالقرش زي الورقة
const rows = workOrderRows({ lines: [{ name: 'شباك', size: '240 × 200', count: 2, areaM2: 9.6, total: 38398.75 }], discountAmount: 10, total: 38388.75 }, {});
const money = rows.map((r) => [r.text || '', r.amount || ''].join(' ')).join(' | ');
ok(/38,388\.75 ج/.test(money), 'الحرارية بتطبع الإجمالي بالقرش (38,388.75) مش مقرّب');
ok(!/38,388 ج(\s|$|\|)/.test(money), 'مفيش رقم مقرّب للجنيه على الحرارية');
ok(/38,398\.75 ج/.test(money), 'بند الشغل على الحرارية بالقرش كمان');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
