// الفاتورة ما تطبعش سعر مقترح غير معتمد كسعر نهائي
import { readFileSync } from 'node:fs';
import { invoiceFromOrder } from '../invoice.js';
import assert from 'node:assert';
let n = 0; const ok = (m) => { n += 1; console.log('✓ ' + m); };
const order = (extra) => ({
  id: 'o1', date: '2026-12-25', customerId: 'c1', customer: { name: 'عميل', taxRegistered: false },
  lines: [{ name: 'بند', areaM2: 1, pricePerM2: 1000, total: 1000, count: 1 }],
  itemsTotal: 1000, extrasTotal: 0, total: 1000, ...extra
});
const suggested = invoiceFromOrder(order({ priceEstimate: { pct: 30 }, priceApproved: false }), 1, { settings: {} });
assert.strictEqual(suggested.priceApproved, false, 'الفاتورة مش عارفة إن السعر مش معتمد');
assert.strictEqual(suggested.total, 1000, 'الإجمالي اتغيّر');
ok('فاتورة من سعر مقترح غير معتمد بتحمل العلم، والإجمالي زي ما هو');
const approved = invoiceFromOrder(order({ priceEstimate: { pct: 30 }, priceApproved: true }), 2, { settings: {} });
assert.strictEqual(approved.priceApproved, true);
ok('سعر معتمد = معتمد');
const plain = invoiceFromOrder(order({}), 3, { settings: {} });
assert.strictEqual(plain.priceApproved, false);
assert.strictEqual(plain.priceEstimate, null);
ok('فاتورة بسعر مسجل مش بتتعلّم كأنها مقترحة');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/priceUnapproved = !!\(inv\.priceEstimate/.test(app), 'مفيش تنبيه على شاشة الفاتورة');
assert.ok(/inv\.priceApproved === undefined && !!\(order && order\.priceApproved === true\)/.test(app), 'الفاتورة القديمة المعتمدة بتتعلّم غلط');
assert.ok(/const priceUnknown = !\(Number\(o\.total\) > 0\)/.test(app), 'التحويل مش بيرفض السعر غير المعتمد');
ok('الشاشة بتعلّم السعر غير المعتمد، والتحويل بيرفضه');
console.log(`\n✓ ${n} اختبار ناجح (فاتورة بسعر غير معتمد)`);
