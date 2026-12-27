// قرار ٢٥ ديسمبر: سعر مقترح متولّد (تكلفة + هامش) مش سعر بيع — بيتشال من الأمر،
// والتحويل لفاتورة بيترفض لو السعر مش متسجل.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
let n = 0; const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

assert.ok(/async function migrateSuggestedPrices/.test(app), 'مفيش ترحيل بيشيل السعر المقترح من الأوامر القديمة');
assert.ok(/delete next\.priceEstimate/.test(app), 'الوسم مش بيتشال');
assert.ok(/next\.total = null/.test(app), 'الإجمالي المقترح مش بيتشال');
assert.ok(/pricePerM2: null, total: null, missingPrice: true/.test(app), 'سطور الأمر مش بتتفضّى');
ok('ترحيل: الأمر المقترح بيبقى «سعر المتر مش متسجل» وسعره بيتشال');

assert.ok(/const priceUnknown = !\(Number\(o\.total\) > 0\)/.test(app), 'مفيش بوابة تمنع التحويل بسعر مش متسجل');
assert.ok(/toast\(t\('inv\.fixPrice'\)\)/.test(app), 'رسالة الرفض مش رسالة الإعدادات');
assert.ok(!/inv\.unapprovedAsk/.test(app), 'لسه فيه تحذير + موافقة بدل الرفض');
ok('التحويل لفاتورة بيترفض برسالة «سجّل سعر المتر من الإعدادات»');

console.log(`\n✓ ${n} اختبار ناجح (شيل السعر المقترح)`);
