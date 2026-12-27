// رمز العملة في الوضع الإنجليزي كان بيطلع «EGP.م» — قاعدة الوحدة «ج» كانت بتاخد الجيم
// وتسيب «.م» من «ج.م». اتشافت على شاشة الاشتراك: «50 EGP.م per month».
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enNormalize } from '../en-extra.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('«50 ج.م في الشهر» بتطلع EGP كاملة', () => {
  assert.equal(enNormalize('50 ج.م في الشهر'), '50 EGP في الشهر');
});

ok('مفيش «.م» سايبة بعد الرمز', () => {
  for (const s of ['1 ج.م', '1,500 ج.م', '2,000 ج.م · مدفوع']) {
    const out = enNormalize(s);
    assert.ok(!/EGP\.م/.test(out), `لسه مكسورة: ${s} → ${out}`);
    assert.ok(/EGP/.test(out), `الرمز مش اتترجم: ${s} → ${out}`);
  }
});

ok('باقي رموز العملات المركّبة بتتحوّل كوحدة واحدة', () => {
  assert.equal(enNormalize('100 ر.س'), '100 SAR');
  assert.equal(enNormalize('100 د.إ'), '100 AED');
  assert.equal(enNormalize('100 د.ك'), '100 KWD');
});

ok('«ج» لوحدها (جنيه) لسه بتتحوّل EGP', () => {
  assert.equal(enNormalize('500 ج'), '500 EGP');
  assert.equal(enNormalize('182–196 ج/كجم'), '182–196 EGP/kg');
});

ok('سعر الباقة في القاموس الإنجليزي مكتوب بالعملة من غير رمز عربي', () => {
  assert.ok(!/pro\.priceMonthly': '\{p\} \{c\}/.test(app));
  assert.ok(app.includes("t('pro.priceMonthly'"), 'سطر سعر الباقة مش موجود');
});

console.log(`\n${pass} tests passed`);
