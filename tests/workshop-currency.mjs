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

// ===== عملة الورشة = أساس التحويل للمستندات =====
import { baseCodeOf, currenciesOf, rateOf, toBase, fxLine, rebaseCurrencies } from '../currencies.js';
const SAR = { currency: 'SAR', currencies: [{ code: 'EGP', name: 'جنيه', symbol: 'ج', rate: 1 }, { code: 'USD', name: 'دولار', symbol: '$', rate: 3.75 }] };

ok('أساس الحساب = عملة الورشة', () => {
  assert.equal(baseCodeOf({ currency: 'SAR' }), 'SAR');
  assert.equal(baseCodeOf({}), 'EGP');
  assert.equal(baseCodeOf(SAR), 'SAR');
  const list = currenciesOf(SAR);
  assert.equal(list.find((c) => c.code === 'SAR').base, true);
  assert.equal(list.find((c) => c.code === 'SAR').rate, 1);
  assert.equal(list.find((c) => c.code === 'EGP').base, false);
});

ok('مستند بالدولار بيتحول من الريال مش من الجنيه', () => {
  // 100 دولار × 3.75 = 375 ريال (مش 375 جنيه)
  assert.equal(rateOf(SAR, 'USD'), 3.75);
  assert.equal(toBase(100, 'USD', SAR), 375);
  const fx = fxLine({ amount: 100, code: 'USD', settings: SAR });
  assert.equal(fx.base, 375);
  assert.equal(fx.rate, 3.75);
});

ok('تغيير العملة بيفضّي أسعار التحويل القديمة (مفيش سعر مخترع)', () => {
  const out = rebaseCurrencies({ currency: 'EGP' }, 'SAR');
  assert.equal(out.find((c) => c.code === 'SAR').rate, 1);
  assert.equal(out.find((c) => c.code === 'SAR').base, true);
  assert.equal(out.find((c) => c.code === 'USD').rate, null);
  // ومفيش تحويل بيحصل بسعر مش متسجل
  const S2 = { currency: 'SAR', currencies: out };
  assert.equal(toBase(100, 'USD', S2), null);
});

ok('نفس العملة = مفيش تغيير في الأسعار', () => {
  const same = rebaseCurrencies(SAR, 'SAR');
  assert.equal(same.find((c) => c.code === 'USD').rate, 3.75);
});

// ===== كل مستند بيتعرض بعملته هو =====
import { egpIn, orderRecord } from '../model.js';
ok('أمر قديم بالجنيه بيفضل جنيه بعد ما الورشة تتحول لدولار', () => {
  setMoneyCurrency(workshopCurrency('USD'));
  assert.match(egpIn({ currency: 'EGP' }, 10902.93), /10,902\.93\s*ج/);
  assert.ok(!/\$/.test(egpIn({ currency: 'EGP' }, 10902.93)));
  assert.match(egpIn({ currency: 'USD' }, 10902.93), /\$/);
  // ومستند من غير عملة بياخد عملة الورشة
  assert.match(egpIn({}, 100), /\$/);
  setMoneyCurrency(workshopCurrency('EGP'));
});

ok('الأمر الجديد بيتحفظ بعملة الورشة وقت إنشائه', () => {
  setMoneyCurrency(workshopCurrency('SAR'));
  const rec = orderRecord({ units: [], customer: {}, extras: [] }, { discount: null, discountAmount: 0, areaM2: 0, itemsTotal: 0, extrasTotal: 0, total: 0, priceLocked: false, missingPrices: [] });
  assert.equal(rec.currency, 'SAR');
  setMoneyCurrency(workshopCurrency('EGP'));
  assert.equal(orderRecord({ units: [], customer: {}, extras: [] }, { discount: null, discountAmount: 0, areaM2: 0, itemsTotal: 0, extrasTotal: 0, total: 0, priceLocked: false, missingPrices: [] }).currency, 'EGP');
});
