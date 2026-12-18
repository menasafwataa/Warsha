// فاتورة الصيانة بتاخد ضريبة الورشة زي الفواتير العادية
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { invoiceFromOrder } from '../invoice.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const settings = { tax: { enabled: true, rate: 14, number: '123-456-789' }, workshop: { name: 'ورشة' }, branding: {} };
const customer = { id: 'c1', name: 'عميل', taxRegistered: true, taxId: '999' };
const order = { id: 'm1', customerId: 'c1', customer, total: 1000, itemsTotal: 600, extrasTotal: 400, areaM2: 0, deposit: 0, lines: [] };

const withTax = invoiceFromOrder(order, 1, { customer, settings });
const without = invoiceFromOrder(order, 1);

assert.equal(withTax.taxApplies, true, 'الضريبة مش مطبقة');
assert.equal(Math.round(withTax.total), 1140, `الإجمالي ${withTax.total}`);
ok('بإعدادات الورشة: ١٠٠٠ + ١٤٠ ضريبة = ١١٤٠');

assert.ok(without.taxApplies !== true, 'من غير إعدادات الضريبة مش بتتطبق');
ok('من غير إعدادات: مفيش ضريبة (زي الأول)');

// وكل نداء في app.js لازم يبعت settings وcustomer
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const idx = [...app.matchAll(/invoiceFromOrder\(/g)].map((m) => m.index);
const bad = idx.filter((i) => !/settings/.test(app.slice(i, i + 240)));
assert.equal(bad.length, 0, `نداءات من غير settings في المواضع: ${bad.join(', ')}`);
ok(`كل نداءات invoiceFromOrder (${idx.length}) بتبعت settings`);

console.log(`\n✓ ${n} اختبار ناجح (ضريبة فاتورة الصيانة)`);
