// «فرق التعديل» قبل الحفظ لازم يبان: المحرر بيجيب الفاتورة المرتبطة من المخزن
// أول ما يفتح، مش يستنى حد يفتح شاشة الفواتير.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/const invFor = \(o\) => \{/.test(app) && /let editorInvoice = invFor\(existing\);/.test(app), 'المحرر مش بيجيب الفاتورة المرتبطة');
assert.ok(/db\.getAll\('invoices'\)/.test(app), 'مفيش قراءة للفواتير من المخزن');
assert.ok(/i\.orderId === o\.id/.test(app), 'البحث بالـorderId ناقص');
assert.ok(/const inv = editorInvoice \|\| invFor\(existing\)/.test(app), 'سطر الفرق مش بيستخدم الفاتورة المجلوبة');
// الورقة نفسها لسه مربوطة بالحفظ
assert.ok(/'ord\.deltaMake': 'حدّث الفاتورة بالفرق'/.test(readFileSync(new URL('../i18n.js', import.meta.url), 'utf8')), 'كارت الفرق على صفحة الأمر اختفى');
console.log('✓ 4 اختبار ناجح (فرق التعديل قبل الحفظ)');
