// الخطوات الأربعة: كل خطوة بتقول اللي ناقص فيها، ومفيش خطوة بتتخطى من غير سبب
import { ORDER_STEPS, stepMissing, stepDone, firstOpenStep, stepPrice, canGoTo, stepsSummary } from '../steps.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { emptyDraft, defaultUnit } from '../model.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const S0 = () => {
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  S.pricing.salePerM2 = 4000;
  S.limits = { ...(S.limits || {}), maxSashWidthMm: null, maxSashHeightMm: null };
  return S;
};
const withUnit = (S, w = 120, h = 140) => {
  const d = emptyDraft(null);
  const u = defaultUnit(S, 'sliding');
  u.profileSystem = 'mac_jumbo100';
  u.widthCm = w; u.heightCm = h;
  d.units = [u];
  return d;
};

// ١) الترتيب زي ما مينا طلبه
{
  ok(ORDER_STEPS.length === 4, '٤ خطوات');
  ok(ORDER_STEPS.map((s) => s.key).join('>') === 'system>shape>size>finish', 'الترتيب: السلسلة ثم الشكل ثم المقاس ثم الزجاج واللون', ORDER_STEPS.map((s) => s.label).join(' > '));
  ok(ORDER_STEPS.map((s) => s.label).join('>') === 'السلسلة>الشكل>المقاس>الزجاج واللون', 'الأسماء بالعربي');
}

// ٢) أمر فاضي: أول خطوة ناقصة هي السلسلة، والسبب مكتوب
{
  const S = S0();
  const d = emptyDraft(null);
  ok(firstOpenStep(d, S) === 'system', 'أول خطوة مفتوحة = السلسلة');
  const miss = stepMissing(d, 'system', S);
  ok(miss.length > 0 && /وحدة/.test(miss[0].why), 'السبب: مفيش وحدة', JSON.stringify(miss));
  ok(stepDone(d, 'system', S) === false, 'السلسلة مش تمام');
}

// ٣) بعد السلسلة والمقاس: الخطوتين تمام، والشكل مش إجباري للسكّان
{
  const S = S0();
  const d = withUnit(S);
  ok(stepDone(d, 'system', S) === true, 'السلسلة تمام');
  ok(stepDone(d, 'size', S) === true, 'المقاس تمام');
  ok(stepDone(d, 'shape', S) === true, 'الشكل مش إجباري للسكّان');
  ok(stepDone(d, 'finish', S) === true, 'الزجاج واللون تمام (فيه افتراضي)');
  ok(firstOpenStep(d, S) === 'finish', 'كله تمام ما عدا آخر خطوة');
}

// ٤) المقاس الناقص بيوقف الخطوة ويقول السبب
{
  const S = S0();
  const d = withUnit(S, 120, '');
  ok(stepDone(d, 'size', S) === false, 'المقاس ناقص مش تمام');
  const miss = stepMissing(d, 'size', S);
  ok(/ناحية/.test(miss[0].why), 'السبب: ناحية من المقاس', JSON.stringify(miss));
  ok(canGoTo(d, S, 'finish') === false, 'مش مسموح نقفز لآخر خطوة والمقاس ناقص');
}

// ٥) المقاس أقل من ٢٠ سم بيقول السبب
{
  const S = S0();
  const d = withUnit(S, 15, 140);
  ok(stepDone(d, 'size', S) === false, 'أقل من ٢٠ سم = مش تمام');
  ok(/٢٠/.test(stepMissing(d, 'size', S)[0].why), 'السبب بيقول ٢٠ سم');
}

// ٦) السلسلة مش متسجلة للورشة: سبب واضح ومكان الإصلاح
{
  const S = S0();
  const d = withUnit(S);
  d.units[0].profileSystem = 'no_such_profile';
  const miss = stepMissing(d, 'system', S);
  ok(miss.length === 1 && miss[0].fix === 'profileSetup', 'السلسلة الغلط بتحيل على الإعدادات', JSON.stringify(miss));
}

// ٧) السعر: بيبان بعد السلسلة والمقاس، وقبلهم «لسه مش محسوب» مش صفر
{
  const S = S0();
  const d = emptyDraft(null);
  const p0 = stepPrice(d, S, 'system');
  ok(p0.total === null && p0.reason === 'السلسلة لسه', 'قبل السلسلة: مش محسوب', JSON.stringify(p0.reason));
  const p1 = stepPrice(d, S, 'size');
  ok(p1.total === null, 'لسه مش محسوب');
  const d2 = withUnit(S);
  const p2 = stepPrice(d2, S, 'finish');
  ok(p2.total != null && p2.total > 0, 'بعد المقاس: السعر ظاهر', JSON.stringify(p2.total));
}

// ٨) الزجاج اللي سعره مش متسجل: تحذير مش منع
{
  const S = S0();
  const d = withUnit(S);
  S.glass['سنجل 6'] = { ...(S.glass['سنجل 6'] || {}), pricePerM2: null };
  const miss = stepMissing(d, 'finish', S);
  ok(miss.length === 1 && miss[0].blocking === false, 'سعر الزجاج الناقص تحذير', JSON.stringify(miss));
  ok(stepDone(d, 'finish', S) === true, 'التحذير مابيمنعش التالي');
}

// ٩) الملخص: ٤ بنود بحالة كل خطوة
{
  const S = S0();
  const d = withUnit(S);
  const sum = stepsSummary(d, S);
  ok(sum.length === 4 && sum.every((x) => typeof x.done === 'boolean'), 'ملخص ٤ خطوات');
  ok(sum[0].key === 'system' && sum[3].key === 'finish', 'الملخص بنفس الترتيب');
}

console.log(`steps: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log(' - ' + f);
process.exit(fails.length ? 1 : 0);
