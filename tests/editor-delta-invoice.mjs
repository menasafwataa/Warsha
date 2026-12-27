// «فرق التعديل» قبل الحفظ لازم يبان: المحرر بيجيب الفاتورة المرتبطة من المخزن
// أول ما يفتح، مش يستنى حد يفتح شاشة الفواتير.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/let editorInvoice = existing && existing\.invoiceId/.test(app), 'المحرر مش بيجيب الفاتورة المرتبطة');
assert.ok(/db\.get\('invoices', existing\.invoiceId\)/.test(app), 'مفيش قراءة للفاتورة من المخزن');
assert.ok(/const inv = editorInvoice \|\| \(existing && existing\.invoiceId/.test(app), 'سطر الفرق مش بيستخدم الفاتورة المجلوبة');
// الورقة نفسها لسه مربوطة بالحفظ
assert.ok(/'ord\.deltaMake': 'حدّث الفاتورة بالفرق'/.test(readFileSync(new URL('../i18n.js', import.meta.url), 'utf8')), 'كارت الفرق على صفحة الأمر اختفى');
console.log('✓ 4 اختبار ناجح (فرق التعديل قبل الحفظ)');
