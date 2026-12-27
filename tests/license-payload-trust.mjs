// الترخيص بيتحقق من الكود الموقّع عند كل فتح، والـpayload المخزّن بيتملى من الكود.
// العيب اللي اتصلح: تعديل تاريخ الانتهاء في المخزّن كان بيمدّد الاشتراك (٢٠٢٧ ← ٢٠٩٩).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { licenseState } from '../license.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('التحقق بيعيد كتابة payload من الكود الموقّع دايمًا (مش بس لما verified ناقص)', () => {
  const i = src.indexOf('async function recheckLicense()');
  assert.ok(i > 0, 'مفيش recheckLicense');
  const body = src.slice(i, i + 900);
  assert.ok(/state\.settings\.license = \{ \.\.\.lic, verified: true, payload: chk\.payload, why: null \}/.test(body),
    'التحقق مش بيعيد كتابة payload من الكود');
  assert.ok(!/verified !== true/.test(body), 'لسه بيعيد الكتابة بس لما verified ناقص');
});

ok('الكود المنتهي ما بيفتحش مدفوع حتى لو المخزّن فيه تاريخ بعيد', () => {
  const expired = licenseState({ license: { code: 'x', payload: { plan: 'pro', exp: '2020-01-01', features: ['*'] }, verified: true } });
  assert.equal(expired.pro, false);
  assert.equal(expired.expired, true);
});

console.log(pass + ' اختبار عدّى');
