// العملات: الحساب بالجنيه دايمًا، والعملة التانية مسجلة على المستند بس.
import { currenciesOf, currencyOf, rateOf, toBase, fromBase, fxLine, fxLabel, DEFAULT_CURRENCIES, BASE_CODE } from '../currencies.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const S = { currencies: [{ code: 'EGP', name: 'جنيه', symbol: 'ج', rate: 1, base: true }, { code: 'USD', name: 'دولار', symbol: '$', rate: 50 }] };

// ١) القايمة والجنيه أساسي دايمًا
{
  const list = currenciesOf(S);
  ok(list.length === 2, 'عملتين', String(list.length));
  ok(list[0].code === BASE_CODE && list[0].rate === 1, 'الجنيه أول واحد وبسعر ١');
  ok(currenciesOf({}).length === DEFAULT_CURRENCIES.length, 'الافتراضي لو مفيش إعدادات');
  const noBase = currenciesOf({ currencies: [{ code: 'USD', rate: 50 }] });
  ok(noBase.some((c) => c.code === BASE_CODE), 'الجنيه بيتضاف لو مش موجود');
  ok(currencyOf(S, 'usd').code === 'USD', 'الكود مش حساس لحالة الحروف');
}

// ٢) التحويل
{
  ok(rateOf(S, 'USD') === 50, 'سعر الدولار', String(rateOf(S, 'USD')));
  ok(toBase(100, 'USD', S) === 5000, '١٠٠ دولار = ٥٠٠٠ ج', String(toBase(100, 'USD', S)));
  ok(toBase(100, 'EGP', S) === 100, 'الجنيه زي ما هو');
  ok(fromBase(5000, 'USD', S) === 100, 'من الجنيه للدولار', String(fromBase(5000, 'USD', S)));
  const noRate = { currencies: [{ code: 'EGP', rate: 1, base: true }, { code: 'SAR', rate: 0 }] };
  ok(toBase(100, 'SAR', noRate) === null, 'سعر مش مسجل = null مش صفر');
}

// ٣) سطر العملة على المستند
{
  const line = fxLine({ amount: 250, code: 'USD', settings: S });
  ok(line.base === 12500, '٢٥٠ دولار = ١٢٥٠٠ ج', String(line.base));
  ok(line.rate === 50 && line.foreign === 250 && line.code === 'USD', 'بيانات العملة محفوظة');
  ok(line.problems.length === 0, 'سليم');
  ok(fxLine({ amount: 0, code: 'USD', settings: S }).problems.includes('amount'), 'مبلغ صفر');
  ok(fxLine({ amount: 10, code: 'SAR', settings: { currencies: [{ code: 'EGP', rate: 1, base: true }, { code: 'SAR', rate: 0 }] } }).problems.includes('rate'), 'سعر مش مسجل');
  ok(fxLabel(line, (n) => String(n) + ' ج') === '250 USD × 50 = 12500 ج', 'الوصف', fxLabel(line, (n) => String(n) + ' ج'));
  ok(fxLabel({ base: 100, code: 'EGP' }, (n) => String(n) + ' ج') === '100 ج', 'الجنيه من غير تفاصيل');
}

// ٨) توريد المورد بعملة أجنبية: السعر يدخل أجنبي والتخزين بالجنيه + بيانات التحويل
{
  const perKgFx = 2, perBarFx = 3, rate = rateOf(S, 'USD');
  const perKgBase = toBase(perKgFx, 'USD', S);
  const perBarBase = toBase(perBarFx, 'USD', S);
  ok(perKgBase === 100, '٢ دولار/كجم = ١٠٠ ج/كجم', String(perKgBase));
  ok(perBarBase === 150, '٣ دولار/عود = ١٥٠ ج/عود', String(perBarBase));
  const amount = 10 * perBarBase;
  const amountFx = Math.round((amount / rate) * 100) / 100;
  ok(amount === 1500, 'إجمالي التوريد بالجنيه', String(amount));
  ok(amountFx === 30, 'نفس التوريد بالدولار', String(amountFx));
  ok(toBase(amountFx, 'USD', S) === amount, 'الرجوع للجنيه يطابق الإجمالي');
  const S0 = { currencies: [{ code: 'EGP', rate: 1, base: true }, { code: 'SAR', rate: 0 }] };
  ok(toBase(2, 'SAR', S0) === null, 'سعر مش مسجل = مفيش تحويل');
  ok(toBase(2, 'EGP', S0) === 2, 'الجنيه بيعدي زي ما هو');
  const fx = { code: 'USD', rate, pricePerKg: perKgFx, pricePerBar: perBarFx };
  ok(fx.rate === 50 && fx.code === 'USD', 'بيانات التحويل بتتسجل على المستند');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (عملات)`);
