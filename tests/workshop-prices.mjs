// أسعار القطاعات: تقديرية بتسجيل مصدرها وتاريخها، وأرقام الورشة لما تيجي بتغلب،
// والأوامر الشغالة بتتحسب بالسعر الجديد من غير ما الأمر نفسه يتغيّر، والوحدات مابتتخلطش.
import { applyWorkshopPrices, priceSourceLabel, normName, WORKSHOP_PRICES, PROVISIONAL_PRICES, PROVISIONAL_LABEL, WORKSHOP_PRICE_LABEL } from '../workshop-prices.js';
import { profileCost } from '../profiles.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { computeOrder, emptyDraft, defaultUnit } from '../model.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settings = () => {
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const base = JSON.parse(JSON.stringify(S.profileSystems.mac_jumbo100));
  S.profileSystems.test_ps = { ...base, name: 'قطاع تجربة كيلو', vendor: '', source: 'estimate', pricePerKg: 210, pricePerM: null };
  S.profileSystems.test_plain = { ...base, name: 'قطاع تجربة متر', vendor: '', source: 'estimate', pricePerKg: null, pricePerM: null };
  return S;
};

// ١) القايمة الحقيقية فاضية عن قصد — مفيش سعر مخترع باسم الورشة
{
  ok(Array.isArray(WORKSHOP_PRICES.items) && WORKSHOP_PRICES.items.length === 0, 'قايمة أرقام الورشة فاضية لحد ما تيجي الأرقام');
  ok(WORKSHOP_PRICES.items.length === 0, 'مفيش سعر متحط من عندنا');
}

// ٢) الأسعار المنشورة: PS مطبخ ١٨٥، والباقي ٢١٠، وكل واحد بمصدره
{
  const items = PROVISIONAL_PRICES.items;
  const find = (n) => items.find((x) => normName(x.name) === normName(n));
  ok(items.length === 6, '٦ قطاعات في القايمة المنشورة', String(items.length));
  ok(find('PS مطبخ ١٫٨ مم').price === 185, 'PS مطبخ ١٨٥ ج/كجم', String(find('PS مطبخ ١٫٨ مم').price));
  for (const n of ['تكنو', 'كاليبسو', 'السعد', 'Maxim مطابخ', 'مكسم']) {
    ok(find(n).price === 210, n + ' ٢١٠ ج/كجم', String(find(n).price));
  }
  ok(items.every((x) => x.unit === 'kg'), 'كلها بالكيلو');
  ok(items.every((x) => x.sourceName && x.sourceName.length > 5), 'كل سعر جنبه اسم مصدره');
  ok(!items.some((x) => /upvc|pvc/i.test(x.name)), 'UPVC وPVC مش في القايمة — بياخدوا سعر الكتالوج');
  const res = applyWorkshopPrices(settings(), { prices: PROVISIONAL_PRICES, source: 'listed', label: PROVISIONAL_LABEL });
  const real = res.settings.profileSystems.ps_kitchen18;
  ok(real.pricePerKg === 185, 'PS مطبخ اتحدّث لـ١٨٥', String(real.pricePerKg));
  ok(real.priceSource === 'listed' && real.priceSourceLabel === PROVISIONAL_LABEL, 'المصدر سعر معلن', real.priceSourceLabel);
  ok(real.priceSourceName && real.priceSourceName.length > 5, 'اسم المصدر على القطاع', real.priceSourceName);
  ok(real.priceAsOf === '2026-12-12', 'التاريخ مسجّل');
  ok(priceSourceLabel(real) === PROVISIONAL_LABEL, 'الوصف اللي بيتعرض');
}

// ٣) أرقام الورشة الحقيقية بتغلب التقديري
{
  const S = settings();
  const est = applyWorkshopPrices(S, { prices: { asOf: '2026-12-12', items: [{ name: 'قطاع تجربة متر', unit: 'm', price: 250 }] }, source: 'listed', label: PROVISIONAL_LABEL });
  const real = applyWorkshopPrices(est.settings, { prices: { asOf: '2027-01-05', items: [{ name: 'قطاع تجربة متر', unit: 'm', price: 280 }] } });
  const p = real.settings.profileSystems.test_plain;
  ok(p.pricePerM === 280, 'السعر الحقيقي غلب', String(p.pricePerM));
  ok(p.priceSource === 'workshop' && priceSourceLabel(p) === WORKSHOP_PRICE_LABEL, 'المصدر بقى أرقام الورشة');
  ok(p.priceAsOf === '2027-01-05', 'تاريخ أرقام الورشة', String(p.priceAsOf));
  ok(real.changed.length === 1 && real.changed[0].from === 250 && real.changed[0].to === 280, 'التغيير مسجّل من كام لكام');
}

// ٤) مفيش لمس لأي حاجة تانية + مفيش اختراع
{
  const S = settings();
  const before = JSON.parse(JSON.stringify(S));
  const res = applyWorkshopPrices(S, { prices: { items: [{ name: 'قطاع تجربة متر', unit: 'm', price: 120 }] } });
  const touched = Object.keys(before).filter((k) => k !== 'profileSystems' && k !== 'priceUpdates' && JSON.stringify(before[k]) !== JSON.stringify(res.settings[k]));
  ok(touched.length === 0, 'باقي الإعدادات زي ما هي', touched.join(','));
  ok(JSON.stringify(before.profileSystems.test_ps) === JSON.stringify(res.settings.profileSystems.test_ps), 'القطاع اللي مش في القايمة ماتلمسش');
  const bad = applyWorkshopPrices(settings(), { prices: { items: [
    { name: 'قطاع مش موجود خالص', unit: 'm', price: 100 },
    { name: 'قطاع تجربة متر', unit: 'm', price: 0 },
    { name: 'قطاع تجربة متر', unit: 'باكيت', price: 50 }
  ] } });
  ok(bad.changed.length === 0 && bad.skipped.length === 3, 'اسم غلط وسعر صفر ووحدة غريبة بيترفضوا');
  ok(bad.settings.priceUpdates == null, 'مفيش إشعار ترحيل كداب');
}

// ٥) الوحدات مابتتخلطش: بالمتر = كمية × سعر المتر، بالكيلو = كمية × وزن المتر × سعر الكيلو
{
  const byM = profileCost({ pricePerM: 250, pricePerKg: 999, weights: { frame: 2 } }, 'frame', 4);
  ok(byM.basis === 'meter', 'قطاع بالمتر بيحسب بالمتر', byM.basis);
  ok(byM.cost === 1000, '٤ متر × ٢٥٠ = ١٠٠٠ (سعر الكيلو ماتلغبطش فيه)', String(byM.cost));
  const byKg = profileCost({ pricePerM: null, pricePerKg: 210, weights: { frame: 1.5 } }, 'frame', 4);
  ok(byKg.basis === 'kg', 'قطاع بالكيلو بيحسب بالكيلو', byKg.basis);
  ok(byKg.kg === 6 && byKg.cost === 1260, '٤ متر × ١٫٥ كجم/م × ٢١٠ = ١٢٦٠', `${byKg.kg}/${byKg.cost}`);
  const none = profileCost({ pricePerM: null, pricePerKg: null, weights: { frame: 1.5 } }, 'frame', 4);
  ok(none.cost === null && none.missing.length > 0, 'من غير سعر = مفيش رقم ومكتوب ناقص إيه');
}

// ٦) المطلوب الرابع: أمر شغال على سعر تقديري — بعد الترحيل التكلفة بالجديد والأمر ما اتغيرش
{
  const S = settings();
  const unit = { ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'test_ps' };
  const order = { ...emptyDraft(null, 'aluminium'), id: 'o1', customer: { name: 'عميل تجربة' }, units: [unit] };
  const orderBefore = JSON.parse(JSON.stringify(order));
  const before = computeOrder(order, S).cost.total;
  ok(before > 0, 'التكلفة القديمة محسوبة', String(before));
  const res = applyWorkshopPrices(S, { prices: { asOf: '2026-12-12', items: [{ name: 'قطاع تجربة كيلو', unit: 'kg', price: 260 }] } });
  const after = computeOrder(order, res.settings).cost.total;
  ok(after > before, 'التكلفة زادت بالسعر الجديد', `${before} → ${after}`);
  ok(JSON.stringify(order) === JSON.stringify(orderBefore), 'الأمر نفسه ما اتغيرش ولا مليم');
}

// ٧) المطابقة: أرقام عربية/لاتينية وهمزات ومسافات
{
  ok(normName('PS مطبخ ١٫٨ مم') === normName('PS  مطبخ 1.8 مم'), 'نفس الاسم يتطابق');
  ok(normName('إزّاي') === normName('ازاي'), 'الهمزة والتشكيل');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (أسعار القطاعات)`);
