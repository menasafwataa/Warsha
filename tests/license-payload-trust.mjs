// الترخيص بيتحقق من الكود الموقّع عند كل فتح، والـpayload المخزّن بيتملى من الكود.
// العيب اللي اتصلح: تعديل تاريخ الانتهاء في المخزّن كان بيمدّد الاشتراك (٢٠٢٧ ← ٢٠٩٩).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { licenseState } from '../license.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('الفتح بيعيد كتابة payload من الكود الموقّع دايمًا (مش بس لما verified ناقص)', () => {
  assert.ok(/const payloadSame = JSON\.stringify\(state\.settings\.license\.payload/.test(src), 'مفيش مقارنة payload بالكود');
  assert.ok(/if \(state\.settings\.license\.verified !== true \|\| !payloadSame\) \{\s*\n\s*state\.settings\.license = \{ \.\.\.state\.settings\.license, verified: true, payload: chk\.payload, why: null \}/.test(src),
    'الفتح مش بيعيد كتابة payload من الكود');
  assert.ok(!/else if \(state\.settings\.license\.verified !== true\) \{/.test(src), 'الشرط القديم (verified ناقص بس) لسه موجود');
});

ok('الكود المنتهي ما بيفتحش مدفوع حتى لو المخزّن فيه تاريخ بعيد', () => {
  const expired = licenseState({ license: { code: 'x', payload: { plan: 'pro', exp: '2020-01-01', features: ['*'] }, verified: true } });
  assert.equal(expired.pro, false);
  assert.equal(expired.expired, true);
});

console.log(pass + ' اختبار عدّى');
