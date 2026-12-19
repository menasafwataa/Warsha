// التفعيل بكود لازم يفتح الباقة في نفس اللحظة — مش بعد reload.
// licenseState بيطلب verified === true؛ التفعيل كان بيحفظ الكود والـpayload بس.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { licenseState, hasPro } from '../license.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('التحقق بيرفض ترخيص من غير verified', () => {
  assert.equal(licenseState({ license: { code: 'x', payload: { plan: 'pro', features: ['*'] } } }).pro, false);
  assert.equal(licenseState({ license: { code: 'x', payload: { plan: 'pro' }, verified: true } }).pro, true);
});

ok('التفعيل بيحفظ verified: true', () => {
  assert.ok(/state\.settings\.license = \{ code, payload: res\.payload, verified: true, why: null, at:/.test(src),
    'التفعيل مش بيحفظ verified — الباقة تفضل مقفولة لحد reload');
});

ok('التحقق عند الفتح بيصلّح ترخيص متحقق منه', () => {
  assert.ok(/state\.settings\.license = \{ \.\.\.state\.settings\.license, verified: true, payload: chk\.payload, why: null \};/.test(src),
    'التحقق عند الفتح مش بيحفظ verified');
});

ok('البوابة بتفتح بعد التفعيل', () => {
  const st = { license: { code: 'x', payload: { plan: 'pro', features: ['*'] }, verified: true } };
  assert.equal(hasPro(st, 'profits'), true);
});

console.log(`\n✓ ${pass} اختبار ناجح (تفعيل الباقة)`);
