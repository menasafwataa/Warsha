// رقم الورشة الضريبي من بيانات الورشة بيفعّل الضريبة على الفاتورة
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { taxApplies, computeTax } from '../tax.js';

const customer = { taxRegistered: true, taxId: '123-456-789' };
// الحالة الأصلية: الرقم في بيانات الورشة مش في الإعدادات
assert.equal(taxApplies({ customer, settings: { tax: { rate: 14, number: '' } } }).applies, false);

// الحل: الإعدادات بتتكمّل من بيانات الورشة (نفس اللي بيعمله boot)
const settings = { tax: { rate: 14, number: '123-456-789' } };
const tx = computeTax({ base: 3000, customer, settings });
assert.equal(tx.applies, true, 'الضريبة لسه مش بتتفعّل');
assert.equal(tx.amount, 420, 'الضريبة مش ٤٢٠ على ٣٠٠٠');
assert.equal(tx.total, 3420, 'الإجمالي مش ٣٤٢٠');

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/wsCur\.taxId/.test(app), 'التحميل مش بيقرا رقم الورشة');
assert.ok(/w\.settings\.tax = \{ \.\.\.\(\(w\.settings \|\| \{\}\)\.tax \|\| \{\}\), number: w\.taxId\.trim\(\) \}/.test(app), 'حفظ بيانات الورشة مش بيكمّل الإعدادات');
console.log('\n✓ 6 اختبار ناجح (الرقم الضريبي للورشة)\n');
