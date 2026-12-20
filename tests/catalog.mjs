// كتالوج السوق: قايمة اختيار أوف لاين. كل سعر معلَّم بمصدره، وسعر مينا مابيتداسش عليه،
// وبنود «مفيش سعر» مابتدخلش بسعر، وبنود «سعر بيع للعميل» مابتلمسش تكلفة القطاعات.
import { applyCatalogItem, searchCatalog, catalogFacets, isSaleOnly, isWarned, hasPrice, notFoundList, listedLabel, profileRateFrom, matchProfileKey, catalogDisplay, unitKindOf, loadCatalog } from '../catalogpick.js';
import { CATALOG_ITEMS } from '../market-catalog.js';
import { DEFAULT_SETTINGS } from '../settings.js';

// الكتالوج بقى بيتحمّل عند الحاجة، فالتست بيحمّله الأول.
await loadCatalog();
let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const S = () => {
  const st = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  st.profileSystems.upvc = { name: 'UPVC', material: 'pvc', pricePerM: 300, priceSource: 'estimate', pricePerKg: null };
  return st;
};

// ١) الكتالوج كامل وجاهز أوف لاين
{
  ok(CATALOG_ITEMS.length === 306, 'عدد بنود الكتالوج', String(CATALOG_ITEMS.length));
  const f = catalogFacets();
  ok(f.sections.length >= 4, 'فيه أقسام للفلترة', f.sections.join(','));
  ok(searchCatalog(null, { q: 'UPVC' }).length > 0, 'بحث بالاسم الإنجليزي');
  ok(searchCatalog(null, { q: '10112525116' }).length === 1, 'بحث بالكود');
  ok(searchCatalog(null, { q: 'سيكوريت' }).length > 0, 'بحث بالعربي');
  ok(searchCatalog(null, { q: 'UPVC' }).length < CATALOG_ITEMS.length, 'الفلترة بتضيّق النتايج');
}

// ٢) اختيار بند بيسجل السعر والمصدر صح
{
  const item = searchCatalog().find((i) => /upvc/i.test(String(i.material)) && Number(i.price_per_meter) > 0 && /إطار/.test(String(i.name_ar)));
  const res = applyCatalogItem(item, S(), { date: item.read_date });
  ok(res.result === 'profile', 'اتسجل على قطاع', res.result);
  const p = res.settings.profileSystems[res.key];
  ok(p.priceSource === 'listed', 'معلَّم إنه سعر معلن', p.priceSource);
  ok(p.priceSourceLabel === listedLabel(item.read_date), 'التاريخ في العلامة', p.priceSourceLabel);
  ok(p.priceSourceName && p.priceSourceName.length > 3, 'اسم المصدر مسجّل', p.priceSourceName);
  ok(p.pricePerM === item.price_per_meter, 'السعر هو المنشور بالظبط', `${p.pricePerM} vs ${item.price_per_meter}`);
  ok(p.priceUnit === 'm', 'الوحدة متر');
}

// ٣) سعر مينا مابيتداسش عليه
{
  const st = S();
  st.profileSystems.upvc.priceSource = 'workshop';
  st.profileSystems.upvc.pricePerM = 123.45;
  const item = searchCatalog().find((i) => /upvc/i.test(String(i.material)) && Number(i.price_per_meter) > 0);
  const res = applyCatalogItem(item, st, { date: item.read_date });
  ok(res.result === 'refused' && res.reason === 'user-price', 'اترفض لأن مينا عدّله', res.reason);
  ok(res.settings.profileSystems.upvc.pricePerM === 123.45, 'سعر مينا زي ما هو');
  ok(res.settings.profileSystems.upvc.priceSource === 'workshop', 'المصدر فضل أرقام الورشة');
}

// ٤) بند من غير سعر معلن مابيتحولش لبند بسعر
{
  const noPrice = CATALOG_ITEMS.find((i) => !hasPrice(i));
  ok(!!noPrice, 'فيه بنود من غير سعر في الكتالوج');
  const res = applyCatalogItem(noPrice, S(), { date: '2026-12-12' });
  ok(res.result === 'refused' && res.reason === 'no-price', 'مرفوض من غير سعر', res.reason);
  ok(JSON.stringify(res.settings) === JSON.stringify(S()), 'الإعدادات ماتغيرتش ولا مليم');
  ok(notFoundList().length === 8, 'بنود not_found بتتعرض كمرجع بس', String(notFoundList().length));
}

// ٥) بنود سعر البيع للنظام التام مابتلمسش تكلفة القطاع
{
  const m2 = CATALOG_ITEMS.find((i) => isSaleOnly(i) && hasPrice(i));
  ok(!!m2, 'فيه بنود بالمتر المربع', m2 && m2.name_ar);
  const st = S();
  const before = JSON.stringify(st.profileSystems);
  const res = applyCatalogItem(m2, st, { date: m2.read_date });
  ok(res.result === 'sale', 'راح لأسعار البيع', res.result);
  ok(JSON.stringify(res.settings.profileSystems) === before, 'قطاعات التكلفة ماتلمستش');
  ok(res.settings.saleRefs.length === 1 && res.settings.saleRefs[0].price === m2.price, 'اتسجل في قايمة سعر البيع');
}

// ٦) الوحدات: كيلو ومتر، ومفيش خلط
{
  const kg = profileRateFrom({ unit: 'كيلو', price: 210 });
  const m = profileRateFrom({ unit: 'بار 6 م', price: 650, price_per_meter: 108.33 });
  ok(kg.unit === 'kg' && kg.rate === 210, 'بند بالكيلو');
  ok(m.unit === 'm' && m.rate === 108.33, 'بند بالبار بيتحسب بالمتر');
  ok(profileRateFrom({ unit: 'قطعة', price: 50 }).unit === '', 'بند بالقطعة مابيتحسبش سعر قطاع');
}

// ٧) البنود المعلّمة ⚠ بتفضل معلّمة
{
  const warned = CATALOG_ITEMS.filter((i) => isWarned(i));
  ok(warned.length > 0, 'فيه بنود عليها تحذير', String(warned.length));
  ok(warned.some((i) => /متعارض/.test(String(i.name_ar) + String(i.note))), 'بنود متعارضة معلّمة');
}

// ٨) مطابقة القطاع: بالكود، وبعائلة UPVC
{
  const st = S();
  st.profileSystems.bycode = { name: 'قطاع بكود', code: '10112525116' };
  ok(matchProfileKey(st, { code: '10112525116' }) === 'bycode', 'المطابقة بالكود');
  ok(matchProfileKey(st, { material: 'UPVC', name_ar: 'إطار سحاب' }) === 'upvc', 'المطابقة بعائلة UPVC');
}

// ٩) اللي بيتعرض على الزرار هو نفسه اللي بيتسجل بالظبط (نفس الرقم ونفس الوحدة)
{
  const barItem = CATALOG_ITEMS.find((i) => /بار/.test(String(i.unit)) && Number(i.price_per_meter) > 0);
  ok(!!barItem, 'فيه بند بار بسعر متر');
  const d = catalogDisplay(barItem);
  ok(d.unit === 'm' && Math.abs(d.rate - barItem.price_per_meter) < 0.01, 'المعروض = سعر المتر', String(d.rate));
  ok(d.barLine && d.barLine.price === barItem.price, 'سعر البار سطر صغير لوحده', JSON.stringify(d.barLine));
  const st = S();
  const res = applyCatalogItem(barItem, st, { date: barItem.read_date });
  ok(res.result === 'profile', 'اتسجل على القطاع');
  ok(res.settings.profileSystems[res.key].pricePerM === d.rate, 'المسجل = الرقم اللي على الزرار بالظبط', `${res.settings.profileSystems[res.key].pricePerM} vs ${d.rate}`);
  ok(res.settings.profileSystems[res.key].priceUnit === 'm', 'ونفس الوحدة');
  ok(d.rate !== barItem.price, 'البار مش هو اللي بيتسجل', `${d.rate} vs ${barItem.price}`);
}

// ١٠) ممنوع تحويل صامت: قطاع بالكيلو مايتحطش عليه سعر بالمتر
{
  const st = S();
  st.profileSystems.upvc.pricePerM = null;
  st.profileSystems.upvc.pricePerKg = 210;
  st.profileSystems.upvc.priceUnit = 'kg';
  const mItem = CATALOG_ITEMS.find((i) => /upvc/i.test(String(i.material)) && Number(i.price_per_meter) > 0);
  const res = applyCatalogItem(mItem, st, { date: mItem.read_date });
  ok(res.result === 'refused' && res.reason === 'unit-mismatch', 'اترفض لاختلاف الوحدة', res.reason);
  ok(res.settings.profileSystems.upvc.pricePerKg === 210, 'سعر الكيلو ما اتلمسش');
  ok(res.settings.profileSystems.upvc.pricePerM == null, 'مفيش سعر متر اتحط بالغصب');
}


if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}

// ===== ٢١) السعر بيتعرض بوحدته، ومفيش بند بيظهر بصفر وهو ليه سعر =====
{
  const eq = (a, b, n) => ok(String(a) === String(b), n, `متوقع ${b}، طلع ${a}`);
  const zeroShown = [];
  const lost = [];
  const noUnit = [];
  const madeUp = [];
  for (const it of CATALOG_ITEMS) {
    const d = catalogDisplay(it);
    const stored = Number(it.price) > 0 || Number(it.price_per_meter) > 0;
    if (d.rate === 0) zeroShown.push(it.name_ar);
    if (stored && !(d.rate > 0)) lost.push(it.name_ar);
    if (!stored && d.rate != null) madeUp.push(it.name_ar);
    if (d.rate > 0 && !d.unitLabel) noUnit.push(it.name_ar);
  }
  eq(zeroShown.length, 0, 'مفيش بند بيتعرض بصفر', zeroShown.slice(0, 3).join(' · '));
  eq(lost.length, 0, 'كل بند له سعر معلن بيتعرض بسعره', lost.slice(0, 3).join(' · '));
  eq(madeUp.length, 0, 'مفيش سعر متألّف لبند مش معلن', madeUp.slice(0, 3).join(' · '));
  eq(noUnit.length, 0, 'كل سعر معاه وحدته', noUnit.slice(0, 3).join(' · '));

  const kalon = CATALOG_ITEMS.find((i) => /كالون/.test(i.name_ar) && Number(i.price) > 0);
  const dk = catalogDisplay(kalon);
  eq(dk.rate, Number(kalon.price), 'سعر الكالون زي ما هو');
  eq(dk.unitLabel, 'قطعة', 'الكالون بالقطعة');
  ok(dk.perUnit === true, 'بند بالقطعة مش سعر متر');

  const glass = CATALOG_ITEMS.find((i) => /زجاج سيكوريت/.test(i.name_ar));
  const dg = catalogDisplay(glass);
  eq(dg.rate, Number(glass.price), 'الزجاج بسعره');
  eq(dg.unitLabel, 'م²', 'الزجاج بالمتر المربع');

  const kilo = CATALOG_ITEMS.find((i) => /كيلو/.test(String(i.unit)) && Number(i.price) > 0);
  const dkg = catalogDisplay(kilo);
  eq(dkg.rate, Number(kilo.price), 'الكيلو بسعره');
  eq(dkg.unitLabel, 'كجم', 'الكيلو بالكجم');

  const bar = CATALOG_ITEMS.find((i) => Number(i.price_per_meter) > 0);
  const db = catalogDisplay(bar);
  eq(db.rate, Number(bar.price_per_meter), 'القطاع بسعر المتر');
  eq(db.unitLabel, 'متر', 'القطاع بالمتر');
  ok(db.perUnit === false, 'القطاع سعر متر');

  const none = catalogDisplay({ name_ar: 'بند', unit: 'قطعة', price: 0 });
  ok(none.rate === null, 'بند من غير سعر = null مش صفر');
  eq(unitKindOf('كارت/أنبوبة'), '', 'وحدة مش معروفة مابتتخمّنش');
  eq(unitKindOf('متر مربع'), 'm2', 'متر مربع');
}

console.log(`✓ ${pass} اختبار ناجح (كتالوج السوق)`);
