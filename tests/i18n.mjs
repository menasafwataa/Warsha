import { readFileSync } from 'node:fs';
// الترجمة: كل مفتاح موجود في اللغتين، والأرقام والاتجاه بيتغيروا مع اللغة.
import { t, setLang, getLang, langDir, isRTL, fmtNum, fmtMoney, fmtDate, dictionary, langCodes, hasKey, langInfo } from '../i18n.js';

let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };

// مفتاح زي ما هو
ok('ar default', t('nav.home') === 'الرئيسية');
setLang('en');
ok('en switch', t('nav.home') === 'Home');
ok('dir ltr', langDir() === 'ltr' && isRTL() === false);
setLang('ar');
ok('dir rtl', langDir() === 'rtl' && isRTL() === true);

// كل مفتاح في العربي موجود في الإنجليزي (والعكس) — مفيش نص ناقص
const ar = dictionary('ar');
const en = dictionary('en');
const missingEn = Object.keys(ar).filter((k) => !en[k]);
const missingAr = Object.keys(en).filter((k) => !ar[k]);
ok('no missing en keys', missingEn.length === 0);
ok('no missing ar keys', missingAr.length === 0);
ok('same key count', Object.keys(ar).length === Object.keys(en).length);

// مفتاح مش موجود بيرجع نفسه (عشان يبان في الشاشة وميتكسرش)
ok('unknown key returns key', t('no.such.key') === 'no.such.key');
ok('hasKey', hasKey('nav.home') && !hasKey('no.such.key'));

// تعويض القيم
ok('params', t('backup.stale', { n: 9 }) === 'آخر نسخة كانت من 9 يوم — اعمل نسخة النهاردة.');
setLang('en');
ok('params en', t('backup.stale', { n: 9 }) === 'Last backup was 9 days ago — take one today.');

// الأرقام
ok('en numbers latin', fmtNum(3250) === '3,250');
setLang('ar');
ok('ar numbers arabic digits', /[٠-٩]/.test(fmtNum(3250)));
ok('money en', (() => { setLang('en'); const v = fmtMoney(1200); setLang('ar'); return v === 'EGP 1,200'; })());
ok('money missing', fmtMoney(null) === 'مش متسجل');

// التواريخ
setLang('en');
ok('date en', fmtDate('2026-12-12T09:00:00Z').includes('2026'));
setLang('ar');
ok('date ar not empty', fmtDate('2026-12-12T09:00:00Z').length > 0);
ok('bad date', fmtDate('nonsense') === 'nonsense');

ok('lang codes', langCodes().join(',') === 'ar,en');
ok('lang info locale', langInfo('ar').locale === 'ar-EG');
ok('getLang', getLang() === 'ar');

// أسماء الأنواع موجودة في القاموس في اللغتين
for (const code of ['ar','en']) {
  for (const k of ['sliding','casement','door','kitchen','screen','fixed','leaf_part','frame_part']) {
    ok(`sys.${k} in ${code}`, hasKey('sys.'+k, code));
  }
}
ok('sys name arabic', t('sys.sliding','','ar') === 'شباك سحّاب');
ok('sys name english', t('sys.kitchen','','en') === 'Kitchen unit');

// مفيش اسم نوع بيتطبع بالمفتاح الإنجليزي في الكود
const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok('no raw unit.system render', !/esc\(u\.system\)|esc\(unit\.system\)/.test(appSrc));
ok('systemName helper used', /function systemName\(/.test(appSrc));
ok('guide units named via dictionary', /systemName: systemName\(u\.system\)/.test(appSrc));
ok('stageguide maps display name', /systemName: u\.systemName \|\| u\.system/.test(readFileSync(new URL('../stageguide.js', import.meta.url), 'utf8')));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
