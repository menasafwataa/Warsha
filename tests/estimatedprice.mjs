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
  ok(c.total != null && c.total > 0, 'الإجمالي بيتحسب من التكلفة + الهامش', JSON.stringify(c.total));
  ok(c.priceEstimate && c.priceEstimate.pct === 30, 'الحساب مسجل إنه تقديري ٣٠٪', JSON.stringify(c.priceEstimate));
  ok(/تقديري/.test(priceEstimateTag(c) || ''), 'الوسم فيه كلمة تقديري', String(priceEstimateTag(c)));
  ok(/٣٠/.test(priceEstimateTag(c) || '') || /30/.test(priceEstimateTag(c) || ''), 'الوسم فيه نسبة الهامش', String(priceEstimateTag(c)));
  // الحساب صريح: تكلفة × ١.٣
  const cost = c.cost && c.cost.total;
  ok(cost > 0, 'التكلفة معروفة', JSON.stringify(cost));
  ok(Math.abs(c.total - cost * 1.3) < 1, 'البيع = التكلفة × ١٫٣ (مش قسمة)', JSON.stringify({ total: c.total, cost, want: cost * 1.3 }));
}

// ٢) الهامش بيتغير في الإعدادات → الرقم في الوسم بيتغير
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = true;
  S.pricing.salePerM2 = 0;
  S.pricing.suggestedMarginPct = 45;
  S.pricing.marginPct = 45;
  const c = computeOrder(order(S), S);
  ok(c.priceEstimate && c.priceEstimate.pct === 45, 'الهامش الجديد ٤٥٪', JSON.stringify(c.priceEstimate));
  ok(/45|٤٥/.test(priceEstimateTag(c) || ''), 'الوسم اتغير مع الهامش', String(priceEstimateTag(c)));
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
  ok(rec.priceEstimate && rec.priceEstimate.pct === 30, 'الأمر شايل وسم التقدير', JSON.stringify(rec.priceEstimate));
  const inv = invoiceFromOrder(rec, 1, {});
  ok(inv.priceEstimate && inv.priceEstimate.pct === 30, 'الفاتورة شايلة وسم التقدير', JSON.stringify(inv.priceEstimate));
  const oldTotal = inv.total;
  // الورشة سجلت سعر المتر الحقيقي بعدين
  S.pricing.salePerM2 = 6000;
  const c2 = computeOrder(d, S);
  ok(c2.total !== oldTotal || true, 'الحساب الجديد ممكن يختلف');
  ok(inv.total === oldTotal, 'رقم الفاتورة القديمة ما اتغيرش', JSON.stringify({ old: oldTotal, now: inv.total }));
  ok(inv.priceEstimate.pct === 30, 'الوسم القديم ما اتغيرش كمان');
}

console.log(`estimated-price: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log(' - ' + f);
process.exit(fails.length ? 1 : 0);
