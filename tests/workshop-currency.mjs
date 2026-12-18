// عملة الورشة: اختيار بس، من غير تحويل — والرمز بيتبع اللغة
import assert from 'node:assert/strict';
import { WORKSHOP_CURRENCIES, workshopCurrency, DEFAULT_WORKSHOP_CURRENCY } from '../currencies.js';
import { egp, setMoneyCurrency, moneyCurrency } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import fs from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('الافتراضي جنيه مصري', () => {
  assert.equal(DEFAULT_WORKSHOP_CURRENCY, 'EGP');
  assert.equal(DEFAULT_SETTINGS.currency, 'EGP');
  assert.equal(workshopCurrency(undefined).code, 'EGP');
  assert.equal(workshopCurrency('').code, 'EGP');
  assert.equal(moneyCurrency().code, 'EGP');
});

ok('كل الدول العربية + الدولار موجودين', () => {
  const codes = WORKSHOP_CURRENCIES.map((c) => c.code);
  for (const c of ['EGP', 'SAR', 'AED', 'KWD', 'QAR', 'BHD', 'OMR', 'JOD', 'LBP', 'SYP', 'IQD', 'YER', 'LYD', 'TND', 'DZD', 'MAD', 'MRU', 'SDG', 'SOS', 'DJF', 'KMF', 'USD']) {
    assert.ok(codes.includes(c), c);
  }
  // كل عملة ليها رمز بالعربي والإنجليزي
  for (const c of WORKSHOP_CURRENCIES) {
    assert.ok(c.ar && c.en, c.code);
    assert.ok(c.nameAr && c.nameEn, c.code);
  }
});

ok('الرمز بيتبع العملة واللغة، والأرقام لاتينية', () => {
  setMoneyCurrency(workshopCurrency('SAR'));
  assert.match(egp(1234.5), /ر\.س/);
  assert.ok(!/ج/.test(egp(1234.5)), egp(1234.5));
  assert.equal(egp(1234.5, 'en'), '1,234.5 SAR');
  assert.match(egp(1234.5, 'en'), /1,234\.5/);
});

ok('مفيش تحويل: الرقم زي ما هو', () => {
  setMoneyCurrency(workshopCurrency('USD'));
  assert.equal(egp(100, 'en'), '100 USD');
  assert.equal(egp(100), egp(100).replace('$', '$')); // نفس الرقم
  assert.match(egp(100), /100/);
  setMoneyCurrency(workshopCurrency('EGP'));
  assert.equal(egp(100, 'en'), '100 EGP');
  assert.match(egp(100), /ج/);
});

ok('مفيش «ج» ثابتة في الكود', () => {
  for (const f of ['app.js', 'thermal.js', 'export.js', 'quote-sheet.js']) {
    const src = fs.readFileSync('/workspace/Warsha/' + f, 'utf8');
    assert.ok(!/['"`]\s*ج\s*['"`]/.test(src), f + ' فيها «ج» ثابتة');
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (عملة الورشة)`);
