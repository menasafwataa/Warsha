// دفع أكتر من الفاتورة: سطر «رصيد للعميل» بدل رقم سالب
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const vi = app.slice(app.indexOf('function viewInvoice('), app.indexOf('function ', app.indexOf('function viewInvoice(') + 20));
assert.ok(vi.includes("t('inv.creditLine')"), 'الفاتورة مش بتكتب رصيد للعميل');
assert.ok(/due < 0/.test(vi), 'الشرط مش على الرقم السالب');
const vs = app.slice(app.indexOf('function viewCustomerStatement('), app.indexOf('// ===== التقارير', app.indexOf('function viewCustomerStatement(')));
assert.ok(vs.includes("t('st.creditLine')"), 'كشف الحساب مش بيكتب رصيد للعميل');
assert.ok(i18n.includes("'inv.creditLine': 'دفعة زيادة — رصيد للعميل'") && i18n.includes("'inv.creditLine': 'Overpaid — credit for the customer'"), 'مفتاح الفاتورة ناقص');
assert.ok(i18n.includes("'st.creditLine': 'رصيد للعميل (دفع زيادة)'"), 'مفتاح الكشف ناقص');
console.log('\n✓ 5 اختبار ناجح (رصيد الدفع الزيادة)\n');
