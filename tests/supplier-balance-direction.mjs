// رصيد المورد لازم يتقري باتجاهه: الموجب علينا له، والسالب لينا عنده.
// الرقم السالب تحت كلمة «عليه» بيتقري بالعكس — ده اللي اتصلح.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { supplierStatement } from '../payments.js';
import { supplierReturnEffect } from '../returns.js';
import { supplierBalanceLabel } from '../suppliersearch.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// شراء آجل 9,000
const st = supplierStatement({ id: 's1', openingBalance: 0 }, [
  { id: 'm1', kind: 'purchase', amount: 9000, date: '2026-12-15' }
]);
assert.equal(st.balance, 9000);
const due = supplierBalanceLabel(st.balance);
assert.equal(due.dir, 'due');
assert.equal(due.label, 'علينا للمورد');
assert.equal(due.amount, 9000);
ok('شراء آجل 9,000 = علينا للمورد 9,000');

// مرتجع جزئي آجل 300 ثم مرتجع 9,000 → الصافي لينا عنده 300
const eff = supplierReturnEffect(st, [
  { id: 'r1', kind: 'purchase', supplierId: 's1', terms: 'credit', amount: 300 },
  { id: 'r2', kind: 'purchase', supplierId: 's1', terms: 'credit', amount: 9000 }
], 's1');
assert.equal(eff.credit, 9300);
assert.equal(eff.balance, -300);
const credit = supplierBalanceLabel(eff.balance);
assert.equal(credit.dir, 'credit');
assert.equal(credit.label, 'لينا عنده');
assert.equal(credit.amount, 300, 'الرقم بيتعرض موجب مع كلمة «لينا عنده»');
ok('مرتجع 300 + 9,000 على شراء 9,000 = لينا عنده 300 (مش «عليه −300»)');

// مصفّر
const zero = supplierBalanceLabel(0);
assert.equal(zero.dir, 'zero');
assert.equal(zero.label, 'مفيش رصيد مستحق');
ok('الرصيد صفر = مفيش رصيد مستحق، مش رقم');

// الشاشة بتستخدم الدالة، والكلام المعكوس اتشال
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/supplierBalanceLabel\(stNet\.balance\)/.test(app), 'شاشة المورد مش بتستخدم كلام الاتجاه');
assert.ok(!/عليه لنا|ليه عندنا/.test(app), 'لسه فيه كلام معكوس في شاشة الموردين');
ok('شاشة المورد والموردين بيستخدموا نفس الكلام');

console.log(`\n${n} اختبار ناجح (اتجاه رصيد المورد)`);
