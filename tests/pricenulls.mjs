// سعر مش متسجل = مش متسجل. مش صفر، ومش «ببلاش».
// العيب اللي مينا شافه: حقول أسعار الأنواع في الإعدادات كانت بتتعرض «٠» وتتحفظ ٠،
// وده بيخلي أي تسعير يطلع صفر كأن الورشة بتشتغل ببلاش.
import { DEFAULT_SETTINGS } from '../settings.js';
import { computeOrder, emptyDraft, defaultUnit } from '../model.js';
import { priceOrNull, priceFieldValue } from '../pricemeta.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const base = () => {
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  S.pricing.salePerM2 = null;      // سعر الورشة العام مش متسجل
  for (const k of Object.keys(S.systems)) S.systems[k].pricePerM2 = null;
  return S;
};
const draftWith = (S, size = { w: 120, h: 140 }) => {
  const d = emptyDraft(null);
  const u = defaultUnit(S, 'sliding');
  u.profileSystem = 'mac_jumbo100';
  u.widthCm = size.w; u.heightCm = size.h;
  d.units = [u];
  return d;
};

// ١) مفيش أي سعر متسجل: الإجمالي «مش معروف» مش صفر
{
  const S = base();
  const c = computeOrder(draftWith(S), S);
  // قرار ٣:٢٠ ص: مفيش سعر متسجل → تقدير من التكلفة + الهامش، معلّم، مش صفر
  ok(c.total != null && c.total > 0 && !!c.priceEstimate, 'مفيش سعر متسجل = تقدير معلّم مش صفر', JSON.stringify({ total: c.total, est: c.priceEstimate }));
  // بعد ما الورشة بقى عندها أسعار افتراضية كاملة (كاوتش ٨٥/كجم + وزن المتر)، مفيش بند
  // «سعر ناقص» — العلامة بقت إن السعر **تقديري** (priceEstimate)، وده اللي لازم يبان.
  ok(!!c.priceEstimate || (c.missingPrices || []).length > 0 || c.lines.some((l) => l.missingPrice), 'فيه علامة إن السعر تقديري أو ناقص');
  ok(c.error == null || typeof c.error === 'string', 'مفيش انفجار');
}

// ٢) سعر النوع متسجل: بيتحسب بيه
{
  const S = base();
  S.systems.sliding.pricePerM2 = 4200;
  const c = computeOrder(draftWith(S), S);
  ok(c.total != null && c.total > 0, 'السعر المتسجل بيتحسب', JSON.stringify(c.total));
  ok(c.lines[0].pricePerM2 === 4200, 'سعر المتر جاي من النوع', JSON.stringify(c.lines[0].pricePerM2));
}

// ٣) صفر متخزن بالغلط مابيتحسبش كأنه سعر
{
  const S = base();
  S.systems.sliding.pricePerM2 = 0;
  const c = computeOrder(draftWith(S), S);
  ok((c.total != null && !!c.priceEstimate) || c.lines[0].missingPrice, 'الصفر مش سعر — الحساب تقديري معلّم', JSON.stringify({ total: c.total, est: c.priceEstimate }));
}

// ٤) سعر الورشة العام بيلقط لما النوع مش متسجل
{
  const S = base();
  S.pricing.salePerM2 = 4000;
  const c = computeOrder(draftWith(S), S);
  ok(c.total != null && c.lines[0].pricePerM2 === 4000, 'سعر الورشة العام بديل', JSON.stringify(c.lines[0] && c.lines[0].pricePerM2));
}

// ٥) الحفظ والعرض: «٠» و«فاضي» = مش متسجل، مش صفر
{
  ok(priceOrNull('') === null, 'فاضي = مش متسجل');
  ok(priceOrNull('٠') === null, 'صفر عربي = مش متسجل');
  ok(priceOrNull('0') === null, 'صفر لاتيني = مش متسجل');
  ok(priceOrNull(null) === null, 'null = مش متسجل');
  ok(priceOrNull('٤٢٠٠') === 4200, 'الرقم العربي بيتحفظ صح');
  ok(priceFieldValue(null) === '', 'الخانة فاضية لما مش متسجل');
  ok(priceFieldValue(0) === '', 'الخانة مش بتعرض ٠');
  ok(priceFieldValue(4200) === 4200, 'الخانة بتعرض السعر المتسجل');
}

console.log(`price-nulls: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log(' - ' + f);
process.exit(fails.length ? 1 : 0);
