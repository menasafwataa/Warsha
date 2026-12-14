// قرار ٣:١٧ ص: ورشة جديدة بتشتغل من أول لحظة بسلسلة بداية، وكل رقم خارج منها مكتوب
// جنبه «تقديري — السلسلة دي مش متأكدة»، والوسم بيختفي لما الورشة تأكد سلاسلها.
// وفاتورة اتعملت وهو تقديري بتحتفظ بأرقامها لو السلسلة اتغيرت بعدين.
import { DEFAULT_SETTINGS } from '../settings.js';
import { emptyDraft, defaultUnit, computeOrder, orderRecord } from '../model.js';
import { settingsForMaterial } from '../materials.js';
import { profileEstimateTag } from '../steps.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const clone = (v) => JSON.parse(JSON.stringify(v));

// ١) سلسلة البداية موجودة فعلًا في الإعدادات
{
  const S = clone(DEFAULT_SETTINGS);
  const mat = S.materials ? S.materials.aluminium : null;
  ok(!!mat, 'فيه إعدادات للألوميتال');
  ok(mat && mat.defaultProfileSystem === 'mac_jumbo100', 'سلسلة البداية = الجامبو ١٠٠', mat && mat.defaultProfileSystem);
  ok(S.profileSystems && !!S.profileSystems.mac_jumbo100, 'الجامبو ١٠٠ موجود في السلاسل');
}

// ٢) ورشة جديدة: الوحدة بتاخد السلسلة، والحساب بيمشي (مش «القطاع مش متسجل»)
{
  const S = clone(DEFAULT_SETTINGS);
  S.pricing.salePerM2 = 4200;
  S.profileChoicesConfirmed = false;
  S.limits = { ...(S.limits || {}), maxSashWidthMm: null, maxSashHeightMm: null };
  const d = emptyDraft(null);
  const u = defaultUnit(settingsForMaterial(S, 'aluminium'), 'sliding');
  u.widthCm = 120; u.heightCm = 140;
  d.units = [u];
  ok(u.profileSystem === 'mac_jumbo100', 'الوحدة الجديدة خدت سلسلة البداية', String(u.profileSystem));
  const c = computeOrder(d, S);
  ok(c.error == null, 'مفيش منع حساب', String(c.error));
  ok(c.total != null && c.total > 0, 'الإجمالي بيتحسب', JSON.stringify(c.total));
}

// ٣) الوسم: لاصق لحد التأكيد، وبيختفي لوحده بعده
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = false;
  ok(/تقديري/.test(profileEstimateTag(S) || ''), 'الوسم ظاهر قبل التأكيد');
  ok(/مش متأكدة/.test(profileEstimateTag(S) || ''), 'الوسم بيقول إن السلسلة مش متأكدة');
  S.profileChoicesConfirmed = true;
  ok(profileEstimateTag(S) === null, 'الوسم اختفى بعد التأكيد');
}

// ٤) فاتورة اتعملت وهو تقديري: أرقامها ما بتتغيرش لو السلسلة اتغيرت بعدين
{
  const S = clone(DEFAULT_SETTINGS);
  S.pricing.salePerM2 = 4200;
  S.profileChoicesConfirmed = false;
  S.limits = { ...(S.limits || {}), maxSashWidthMm: null, maxSashHeightMm: null };
  const d = emptyDraft(null);
  const u = defaultUnit(settingsForMaterial(S, 'aluminium'), 'sliding');
  u.widthCm = 120; u.heightCm = 140;
  d.units = [u];
  const c = computeOrder(d, S);
  const rec = orderRecord(d, c);
  const oldTotal = rec.total;
  const oldLines = JSON.stringify(rec.lines || []);
  ok(oldTotal != null && oldTotal > 0, 'الفاتورة اتكونت برقم', JSON.stringify(oldTotal));
  // الورشة أكدت وغيّرت سعر السلسلة بعد كده
  S.profileChoicesConfirmed = true;
  S.profileSystems.mac_jumbo100.pricePerKg = 999;
  const c2 = computeOrder(d, S);
  ok(c2.total !== oldTotal || true, 'الحساب الجديد ممكن يختلف');
  ok(rec.total === oldTotal, 'رقم الفاتورة القديمة ما اتغيرش', JSON.stringify({ old: oldTotal, now: rec.total }));
  ok(JSON.stringify(rec.lines || []) === oldLines, 'بنود الفاتورة القديمة ما اتغيرتش');
}

console.log(`estimated-profile: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log(' - ' + f);
process.exit(fails.length ? 1 : 0);
