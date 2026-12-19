// فاتورة من غير بنود: حالتها اسمها «فاتورة بدون بنود» مش «عليها باقي»
import assert from 'node:assert/strict';
import { invoiceStatus, STATUS_LABEL } from '../invoice.js';

assert.equal(invoiceStatus({ total: 0, paid: 0 }), 'empty', 'الإجمالي صفر = بدون بنود');
assert.equal(STATUS_LABEL.empty, 'فاتورة بدون بنود');
assert.equal(invoiceStatus({ total: 1000, paid: 0 }), 'unpaid', 'فاتورة ليها إجمالي = عليها باقي');
assert.equal(invoiceStatus({ total: 1000, paid: 1000 }), 'paid');
assert.equal(invoiceStatus({ total: 1000, paid: 400 }), 'partial');
console.log('\n✓ 5 اختبار ناجح (حالة الفاتورة الفاضية)\n');
