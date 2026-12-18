// متجر الورشة: منتج، طلب، سعر متجمّد، وطرق دفع من الإعدادات.
import { storeProduct, storeOrder, paymentMethods } from '../store.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

ok(storeProduct({ name: 'شباك', price: 2500 }).ok, 'منتج باسم وسعر');
ok(storeProduct({ price: 100 }).ok === false, 'من غير اسم مرفوض');
ok(storeProduct({ name: 'x', price: 'abc' }).ok === false, 'سعر مش رقم مرفوض');
ok(storeProduct({ name: 'x', price: -5 }).ok === false, 'سعر سالب مرفوض');

const p = storeProduct({ name: 'شباك ١٠٠×١٢٠', price: 2500, desc: 'أبيض' }).product;
const o = storeOrder(p, { qty: 3 }).order;
ok(o.total === 7500, 'الطلب: ٣ × ٢٥٠٠ = ٧٥٠٠');
ok(o.price === 2500, 'السعر بيتجمّد في الطلب');

// تغيير سعر المنتج بعد الطلب مايغيّرش الطلب القديم
const p2 = { ...p, price: 9999 };
ok(o.total === 7500 && storeOrder(p2, { qty: 1 }).order.total === 9999, 'الطلب القديم محفوظ بسعره');

ok(storeOrder(null, {}).ok === false, 'طلب لمنتج مش موجود مرفوض');
ok(storeOrder(p, { qty: 0 }).order.qty === 1, 'كمية صفر = ١');

ok(paymentMethods({ store: { payments: 'فودافون كاش، إنستاباي\nكاش' } }).length === 3, 'طرق الدفع من الإعدادات');
ok(paymentMethods({}).length === 0, 'من غير طرق دفع = قايمة فاضية');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
