// دفع لمورد أكبر من رصيد الخزنة: البرنامج ما بيمنعش (قاعدة «لا نمنع السالب»)،
// بس بيسأل قبل الحفظ ويقول الرصيد الناتج — عشان الغلطة تبان قبل الحفظ مش بعده.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i = app.indexOf("kind === 'payment' && rec.method && rec.method !== 'cheque'");
assert.ok(i > 0, 'مفيش سؤال تأكيد قبل سند الدفع');
const block = app.slice(i, i + 1200);
assert.ok(/const after = Math\.round\(\(before - amount\)/.test(block), 'السؤال مش بيحسب الرصيد الناتج');
assert.ok(/if \(after < 0\)/.test(block), 'السؤال مش مربوط بالرصيد السالب');
assert.ok(/confirmSheet\(/.test(block), 'مفيش شيت تأكيد');
assert.ok(/if \(!okPay\) return;/.test(block), 'الإلغاء مش بيمنع الحفظ');
// الشيك معلّق مش بيخصم من البنك على طول، فمالوش سؤال
assert.ok(/rec\.method !== 'cheque'/.test(block), 'الشيك داخل في السؤال');
// لسه مش منع: مفيش throw ولا blockSave في المسار
assert.ok(!/blockSave\(/.test(block) && !/throw /.test(block), 'بقى منع مش تحذير');
console.log('✓ 7 اختبار ناجح (تأكيد الدفع قبل الحفظ)');
