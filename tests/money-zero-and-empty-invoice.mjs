// ١٩ ديسمبر: «-0 EGP» في الكشف الإنجليزي، وفاتورة من غير بنود بتطلع «مدفوعة»
import assert from 'node:assert/strict';
import { egp, egpIn, egpMinus } from '../model.js';
import { invoiceStatus } from '../invoice.js';

// سالب صفر ما يتطبعش كـ«-0» في أي لغة
assert.equal(egp(-0, 'en'), '0 EGP');
assert.equal(egp(-0, 'ar').includes('−'), false, 'عربي: مفيش سالب');
assert.equal(egpIn({ currency: 'USD' }, -0, 'en'), '0 USD');
assert.equal(egp(0, 'en'), '0 EGP');
assert.ok(!egpMinus(0).includes('−'), 'egpMinus(0) مفيش سالب');

// فاتورة من غير بنود: مش مدفوعة
assert.equal(invoiceStatus({ total: 0, paid: 0 }), 'unpaid');
assert.equal(invoiceStatus({ total: 0 }), 'unpaid');
// والحالات العادية زي ما هي
assert.equal(invoiceStatus({ total: 1000, paid: 1000 }), 'paid');
assert.equal(invoiceStatus({ total: 1000, paid: 400 }), 'partial');
assert.equal(invoiceStatus({ total: 1000, paid: 0 }), 'unpaid');

console.log('\n✓ 9 اختبار ناجح (سالب صفر وفاتورة فاضية)\n');
