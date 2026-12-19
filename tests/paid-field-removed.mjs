// قرار ١٩ ديسمبر: مفيش حقل paid مخزّن على الفاتورة — المصدر الوحيد مستندات الدفعات
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { invoiceFromOrder, withDocumentedPaid, paidFromDocs } from '../invoice.js';

const order = { id: 'o9', customerId: 'c1', total: 5000, date: '2026-12-01', customer: { name: 'عميل' }, units: [] };
const inv = invoiceFromOrder(order, 7);
assert.ok(!('paid' in inv), 'الفاتورة الجديدة مفيهاش paid');
assert.ok(!('remaining' in inv), 'ولا remaining مخزّن');

// فاتورة قديمة فيها paid غلط (0) ودفعات 5000: الشاشة بتقرا 5000
const old = { id: 'inv-old', number: 3, date: '2026-12-02', total: 5000, paid: 0, remaining: 5000 };
const payments = [{ id: 'p1', invoiceId: 'inv-old', amount: 5000, method: 'cash' }];
assert.equal(paidFromDocs('inv-old', payments), 5000);
const shown = withDocumentedPaid(old, payments, []);
assert.equal(shown.paid, 5000, 'المدفوع من المستندات مش من الحقل');
assert.equal(shown.remaining, 0);
assert.equal(shown.status, 'paid');

// شيك معلّق مش فلوس
const pending = [{ id: 'p2', invoiceId: 'inv-old', amount: 5000, method: 'cheque', chequeStatus: 'pending' }];
assert.equal(withDocumentedPaid(old, pending, []).paid, 0, 'الشيك المعلّق مش مدفوع');

// مفيش كتابة على paid في أي ملف غير invoice.js
for (const f of ['app.js', 'model.js', 'payments.js']) {
  const src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.ok(!/\.paid\s*=[^=]/.test(src), `${f}: ممنوع الكتابة على .paid`);
}

console.log('\n✓ 7 اختبار ناجح (حقل المدفوع اتشال)\n');
