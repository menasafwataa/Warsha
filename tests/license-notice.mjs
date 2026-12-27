// تنبيه الباقة: السبب الصح + تذكير قبل الانتهاء.
// العيب اللي اتصلح: كود خلص كان بيقول «مش متطابق مع الجهاز» — تشخيص غلط.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { licenseDaysLeft } from '../license.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const at = (d) => new Date(d + 'T12:00:00Z');

ok('حساب الأيام الباقية', () => {
  assert.equal(licenseDaysLeft('2027-12-31', at('2027-12-21')), 10);
  assert.equal(licenseDaysLeft('2027-12-31', at('2027-12-31')), 0);
  assert.equal(licenseDaysLeft('2027-12-31', at('2028-01-05')), -5);
  assert.equal(licenseDaysLeft(null), null);
  assert.equal(licenseDaysLeft('مش تاريخ'), null);
});

ok('السبب بيتقرا من الكود (lic.why) مش من licenseState', () => {
  assert.ok(/const expired = lic\.why === 'expired' \|\| st\.expired === true;/.test(src), 'licenseNotice مش بيقرا lic.why');
  assert.ok(/expired \? t\('lic\.expiredNote'\)/.test(src), 'نص «خلص» مش مربوط بالسبب الصح');
});

ok('تذكير قبل الانتهاء ١٤ يوم أو أقل', () => {
  assert.ok(/left !== null && left >= 0 && left <= 14/.test(src), 'شرط التذكير مش موجود');
  assert.ok(/t\(key, \{ date: st\.exp, d: arDigits\(left\) \}\)/.test(src), 'نص التذكير مش مستخدم');
  assert.ok(/lic\.expToday/.test(src) && /lic\.expSoonFew/.test(src), 'صيغ الجمع مش مستخدمة');
});

console.log(pass + ' اختبار عدّى');
