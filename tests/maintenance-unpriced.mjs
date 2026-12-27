// طلب صيانة من غير سعر: العميل بيتصل، الطلب بيتسجل، والسعر بعدين.
// العيب اللي الملف ده بيمنعه: الحفظ كان بيرفض الطلب لحد ما تكتب أجرة أو قطعة،
// وصاحب الورشة يتسجّل الطلب في ورقة. دلوقتي بيتحفظ، والشاشة بتقول «لسه متسعّرش» مش ٠.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

assert.ok(!/toast\('اكتب أجرة يد أو قطعة'\)/.test(app), 'الحفظ لسه بيرفض طلب من غير سعر');
assert.ok(/const unpriced = !\(t3\.total > 0\);/.test(app), 'الحفظ مش بيسجّل إن الطلب من غير سعر');
assert.ok(/total: t3\.total, unpriced, workshopId/.test(app), 'الطلب بيتحفظ من غير علامة «لسه متسعّرش»');
assert.ok(/tot\.total > 0 \? egp\(tot\.total\) : 'لسه متسعّرش'/.test(app), 'القايمة أو الشاشة لسه بتقول ٠');
assert.ok(/fresh\.total > 0 \? egp\(fresh\.total\) : 'لسه متسعّرش'/.test(app), 'الملخص الحي لسه بيقول ٠');
// الفاتورة لسه محمية: طلب من غير سعر مايتحولش لفاتورة صفر
assert.ok(/حدّد أجرة اليد أو القطع الأول — الفاتورة مش بتطلع صفر/.test(app), 'التحويل لفاتورة من غير سعر مش محمي');
console.log('✓ 6 اختبار ناجح (طلب صيانة من غير سعر)');
