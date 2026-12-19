// فاتورة من أمر: الضريبة بتتحسب من رقم الورشة اللي المستخدم دخّله
import assert from 'node:assert/strict';
import { invoiceFromOrder } from '../invoice.js';

const settings = { tax: { rate: 14, number: '123-456-789' }, currency: 'EGP' };
const customer = { id: 'c1', name: 'أحمد', taxRegistered: true, taxId: '555-777' };
const order = { id: 'o1', customerId: 'c1', customer, total: 3000, date: '2026-12-19', currency: 'EGP', lines: [], extras: [] };

const inv = invoiceFromOrder(order, 1, { customer, settings });
assert.equal(inv.taxAmount, 420, 'الضريبة مش ٤٢٠');
assert.equal(inv.taxRate, 14, 'النسبة مش ١٤');
assert.equal(inv.total, 3420, 'الإجمالي مش ٣٤٢٠');
assert.equal(inv.taxWorkshopNumber, '123-456-789', 'رقم الورشة مش على الفاتورة');

// نفس الأمر لعميل مش مسجل ضريبيًا: مفيش ضريبة
const plain = invoiceFromOrder({ ...order, customer: { id: 'c2', name: 'س' } }, 2, { customer: { id: 'c2' }, settings });
assert.equal(Number(plain.taxAmount) || 0, 0, 'عميل مش مسجل أخد ضريبة');
assert.equal(plain.total, 3000, 'إجمالي العميل العادي اتغيّر');

// عميل مسجل بس الورشة من غير رقم: مفيش ضريبة والسبب متسجل
const noWs = invoiceFromOrder(order, 3, { customer, settings: { tax: { rate: 14, number: '' } } });
assert.equal(Number(noWs.taxAmount) || 0, 0, 'ضريبة من غير رقم ورشة');
assert.equal(noWs.taxReason, 'no-workshop-number', 'السبب مش متسجل');
console.log('\n✓ 7 اختبار ناجح (ضريبة الفاتورة من الأمر)\n');
