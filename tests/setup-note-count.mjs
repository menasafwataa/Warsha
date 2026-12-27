// كارت «جهّز ورشتك» على الرئيسية: النص لازم يقول عدد النواقص الحقيقي.
// قبل كده كان مكتوب «3 خطوات … قبل أول أمر شغل» حتى لو فيه نقص واحد، وحتى لو الورشة
// شغالة وفيها أوامر. الكارت اللي بيقول رقم غلط أو كلام عن «أول أمر» بعد أول أمر = عيب.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

assert.ok(!/3 خطوات تخلي الأرقام مظبوطة قبل أول أمر شغل/.test(i18n), 'النص القديم لسه موجود');
assert.ok(!/قبل أول أمر شغل/.test(i18n), 'لسه بيتكلم عن «أول أمر شغل»');
assert.ok(/gaps\.length === 1 \? 'setup\.note1' : gaps\.length === 2 \? 'setup\.note2' : gaps\.length <= 10 \? 'setup\.noteFew' : 'setup\.noteMany'/.test(app), 'الكارت مش بيحسب عدد النواقص');
for (const k of ['setup.note1', 'setup.note2', 'setup.noteFew', 'setup.noteMany']) {
  assert.ok(new RegExp(`'${k}':`).test(i18n), 'مفتاح ناقص: ' + k);
}
assert.ok(/'setup\.noteFew': '\{n\} حاجات ناقصة/.test(i18n), 'صيغة الجمع غلط');
console.log('✓ 5 اختبار ناجح (نص كارت التجهيز بعدد النواقص)');
