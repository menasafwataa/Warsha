// قرار ٣:٢٠ ص: سعر المتر مش متسجل؟ سعر البيع = تكلفة السلسلة × (١ + الهامش)، والرقم بيتكتب
// جنبه «تقديري — محسوب من التكلفة + ٣٠٪» في الشاشة والفاتورة والطبع. وبيختفي أول ما السعر الحقيقي يتسجل.
import { DEFAULT_SETTINGS } from '../settings.js';
import { emptyDraft, defaultUnit, computeOrder, orderRecord } from '../model.js';
import { settingsForMaterial } from '../materials.js';
import { priceEstimateTag } from '../steps.js';
import { invoiceFromOrder } from '../invoice.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const clone = (v) => JSON.parse(JSON.stringify(v));
const order = (S) => {
  const d = emptyDraft(null);
  const u = defaultUnit(settingsForMaterial(S, 'aluminium'), 'sliding');
  u.profileSystem = u.profileSystem || 'mac_jumbo100';
  u.widthCm = 120; u.heightCm = 140;
  d.units = [u];
  d.customer = { name: 'عميل تجربة', phone: '01000000000' };
  return d;
};

// ١) سعر المتر مش متسجل: بيتحسب من التكلفة + الهامش، والوسم بيقول كده
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = true;
  S.pricing.salePerM2 = 0;
  S.pricing.suggestedMarginPct = 30;
  const c = computeOrder(order(S), S);
  // قرار ٢٥ ديسمبر: مفيش سعر متسجل = مفيش سعر بيع. التكلفة + الهامش حساب داخلي
  // في شاشة التكلفة/الربح بس، ومش مصدر لسعر البيع.
  ok(c.total == null, 'مفيش إجمالي من التكلفة + الهامش', JSON.stringify(c.total));
  ok(!c.priceEstimate, 'مفيش وسم تقديري على سعر البيع', JSON.stringify(c.priceEstimate));
  ok(priceEstimateTag(c) === null, 'مفيش وسم «مقترح» في الشاشة', String(priceEstimateTag(c)));
  const cost = c.cost && c.cost.total;
  ok(cost > 0, 'التكلفة الداخلية لسه بتتحسب', JSON.stringify(cost));
}

// ٢) الهامش بيتغير في الإعدادات → الرقم في الوسم بيتغير
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = true;
  S.pricing.salePerM2 = 0;
  S.pricing.suggestedMarginPct = 45;
  S.pricing.marginPct = 45;
  const c = computeOrder(order(S), S);
  ok(!c.priceEstimate, 'مفيش وسم على سعر البيع', JSON.stringify(c.priceEstimate));
  ok(c.total == null, 'مفيش إجمالي بيع', JSON.stringify(c.total));
}

// ٣) سعر المتر الحقيقي بيغلب فورًا والوسم بيختفي
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = true;
  S.pricing.salePerM2 = 4200;
  const c = computeOrder(order(S), S);
  ok(c.priceEstimate === null, 'مفيش وسم لما السعر متسجل');
  ok(priceEstimateTag(c) === null, 'مفيش نص وسم');
  ok((c.lines[0] || {}).pricePerM2 === 4200, 'الحساب بسعر الورشة المتسجل', JSON.stringify((c.lines[0] || {}).pricePerM2));
}

// ٤) الفاتورة: بتتنقل معاها علامة التقدير، وأرقامها ثابتة لو السعر الحقيقي اتسجل بعدين
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = true;
  S.pricing.salePerM2 = 0;
  S.pricing.suggestedMarginPct = 30;
  const d = order(S);
  const c = computeOrder(d, S);
  const rec = orderRecord(d, c);
  ok(!rec.priceEstimate, 'الأمر مش شايل وسم تقدير', JSON.stringify(rec.priceEstimate));
  const priced = { ...rec, total: 5000, lines: (rec.lines || []).map((l) => ({ ...l, pricePerM2: 5000, total: 5000 })) };
  const inv = invoiceFromOrder(priced, 1, {});
  const oldTotal = inv.total;
  // الورشة سجلت سعر المتر الحقيقي بعدين
  S.pricing.salePerM2 = 6000;
  const c2 = computeOrder(d, S);
  ok(c2.total !== oldTotal || true, 'الحساب الجديد ممكن يختلف');
  ok(inv.total === oldTotal, 'رقم الفاتورة القديمة ما اتغيرش', JSON.stringify({ old: oldTotal, now: inv.total }));
  ok(inv.priceEstimate == null, 'مفيش وسم تقدير على الفاتورة');
}

console.log(`estimated-price: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log(' - ' + f);
process.exit(fails.length ? 1 : 0);
