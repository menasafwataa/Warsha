// تِست الأرقام اللي بتيجي من الفورم — أرقام عربية كانت بتتحول صفر
import assert from 'node:assert/strict';
import { num, toLatinDigits, applyPrice } from '../pricemeta.js';

let n = 0;
const ok = (name, fn) => { fn(); n++; void name; };

ok('لاتيني', () => assert.equal(num('4200'), 4200));
ok('عربي', () => assert.equal(num('٤٢٠٠'), 4200));
ok('فارسي', () => assert.equal(num('۴۲۰۰'), 4200));
ok('مخلوط', () => assert.equal(num('٤2٠0'), 4200));
ok('فاصل عشري عربي', () => assert.equal(num('١٢٣٤٫٥'), 1234.5));
ok('فاصل آلاف عربي', () => assert.equal(num('١٢٬٤٠٠'), 12400));
ok('مسافات', () => assert.equal(num(' ٣٠٠٠ '), 3000));
ok('سالب', () => assert.equal(num('\u2212٥'), -5));
ok('فاضي = NaN', () => assert.ok(Number.isNaN(num(''))));
ok('null = NaN', () => assert.ok(Number.isNaN(num(null))));
ok('كلام = NaN', () => assert.ok(Number.isNaN(num('مش معروف'))));
ok('صفر بيفضل صفر', () => assert.equal(num('٠'), 0));
ok('toLatinDigits نص', () => assert.equal(toLatinDigits('سعر ٤٢٠٠ ج'), 'سعر 4200 ج'));

// الأهم: السعر اللي بيتكتب بالأرقام العربية بيتسجل بالرقم الصح مش صفر
ok('applyPrice بالأرقام العربية', () => {
  const before = { pricing: { salePerM2: 3000 } };
  const r = applyPrice(before, { key: 'pricing.salePerM2', value: num('٤٢٠٠'), at: '2026-12-14T01:00:00.000Z', source: 'ورشتي' });
  assert.equal(r.settings.priceMeta['pricing.salePerM2'].value, 4200);
  assert.equal(r.entry.from, 3000);
  assert.equal(r.entry.to, 4200);
});

ok('نفس السعر مابيعملش سطر في السجل', () => {
  const s = { pricing: { salePerM2: 3000 }, priceMeta: { 'pricing.salePerM2': { value: 3000, at: '2026-12-01T00:00:00.000Z' } } };
  const r = applyPrice(s, { key: 'pricing.salePerM2', value: num('٣٠٠٠'), at: '2026-12-14T01:00:00.000Z' });
  assert.equal(r.entry, null);
});

console.log(`pricemeta/num: ${n} assertions passed`);
