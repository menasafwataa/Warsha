// عرض السعر بيحتفظ بالإعدادات اللي طلعت على الورقة وقت إنشائه:
// مدة التنفيذ ونسبة الضريبة كانت بتتقرا من الأمر/الإعدادات الحالية،
// فورقة وافق عليها العميل كانت بتتغيّر بعده في السكوت.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { quoteVersion, approveQuote } from '../quotes.js';

const v = quoteVersion(
  { id: 'o1', deliveryDays: 15, terms: { name: 'كاش' } },
  { sale: 1000, lines: [{ name: 'شباك', total: 1000, pricePerM2: 500 }] },
  { version: 1, snapshot: { taxRate: 14, taxApplies: true, currency: 'EGP', deliveryDays: 15 } }
);
assert.equal(v.deliveryDays, 15, 'مدة التنفيذ لازم تتحفظ على النسخة');
assert.equal(v.snapshot.taxRate, 14, 'نسبة الضريبة وقت الإنشاء لازم تتحفظ');
assert.equal(v.snapshot.taxApplies, true, 'هل الضريبة بتنطبق وقت الإنشاء لازم يتحفظ');

// الموافقة بتحافظ على اللقطة: تعديل الأمر بعدين ما بيلمسش النسخة المعتمدة
const a = approveQuote(v, { by: 'العميل', channel: 'واتساب' });
assert.equal(a.deliveryDays, 15);
assert.equal(a.snapshot.taxRate, 14);
assert.equal(v.deliveryDays, 15, 'النسخة الأصلية ما اتغيّرتش');

// أمر من غير مدة تنفيذ: النسخة بتسجل null مش صفر
const v2 = quoteVersion({ id: 'o2' }, { sale: 10, lines: [] }, {});
assert.equal(v2.deliveryDays, null, 'من غير مدة = null');

// الورقة المطبوعة بتقرا من النسخة، مش من الأمر
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/src\.deliveryDays != null \? Number\(src\.deliveryDays\) : Number\(order\.deliveryDays\)/.test(app),
  'طباعة العرض لسه بتقرا مدة التنفيذ من الأمر الحالي');
assert.ok(/const snap = \(src && src\.snapshot\) \|\| null;/.test(app), 'الضريبة على الورقة مش من لقطة النسخة');
assert.ok(/, snapshot \}\)/.test(app), 'إنشاء النسخة مش بيمرر اللقطة');
console.log('✓ اختبارات لقطة عرض السعر ناجحة');
