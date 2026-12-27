// قرار مينا ٣:١٤ ص: أي قايمة فاضية في ورشة جديدة تاخد افتراضي معقول،
// وأي سعر ناقص يتحسب بأقرب سعر أساسي ومكتوب جنبه إنه تقديري.
// مفيش شاشة تقف عشان الورشة لسه ما سجلتش حاجة.
import { BUNDLED_FINISHES, finishOptions, finishPriceNote, resolveColourName, COLOUR_ALIASES, ensureFinishes } from '../finishes.js';
import { stepMissing, stepDone, firstOpenStep } from '../steps.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { emptyDraft, defaultUnit } from '../model.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) ألوان السوق المصري موجودة من أول لحظة
{
  const names = BUNDLED_FINISHES.map((f) => f.name);
  for (const need of ['أبيض', 'أسود', 'رصاصي', 'فضي', 'بني', 'بيج', 'خشبي'])
    ok(names.includes(need), `اللون ${need} موجود في الافتراضي`, names.join(' · '));
  ok(BUNDLED_FINISHES.length >= 8, '٨ ألوان على الأقل', String(BUNDLED_FINISHES.length));
  ok(new Set(names).size === names.length, 'مفيش لون مكرر');
}

// ٢) «رمادي» مرادف لـ«رصاصي» — لون واحد مش لونين
{
  ok(resolveColourName('رمادي') === 'رصاصي', 'رمادي → رصاصي');
  ok(resolveColourName('رمادى') === 'رصاصي', 'رمادى → رصاصي');
  ok(!BUNDLED_FINISHES.some((f) => f.name === 'رمادي'), 'مفيش لون اسمه رمادي في القايمة');
  ok(COLOUR_ALIASES['رمادي'] === 'رصاصي', 'المرادف مسجل');
  ok(resolveColourName('أبيض') === 'أبيض', 'الأسماء العادية زي ما هي');
}

// ٣) ورشة جديدة من غير أي قطاع: الخانة فيها ألوان، مش فاضية
{
  ok(finishOptions({}, '').length === BUNDLED_FINISHES.length, 'من غير قطاع: الألوان الافتراضية');
  ok(finishOptions(DEFAULT_SETTINGS, 'no_such_profile').length > 0, 'قطاع مش موجود: الألوان الافتراضية');
}

// ٤) القطاع اللي عنده ألوان بيفضل هو الأساس
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const key = Object.keys(S.profileSystems)[0];
  S.profileSystems[key].finishes = [{ key: 'x', name: 'لون الورشة', hex: '#123456', pricePerM2: 100 }];
  const list = finishOptions(S, key);
  ok(list.length === 1 && list[0].name === 'لون الورشة', 'ألوان الورشة بتغلب الافتراضي', JSON.stringify(list.map((f) => f.name)));
}

// ٥) اللون مش متسعر: بيتحسب بسعر القطاع ومكتوب جنبه
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const key = Object.keys(S.profileSystems)[0];
  // ٢٥ ديسمبر: سعر الألوان السادة للتلاتة بس (أبيض · أسود · رصاصي). «فضي» لون بسعره.
  S.profileSystems[key].finishes = [{ key: 'x', name: 'أبيض', hex: '#ccc', pricePerM2: 0, kind: 'plain' }];
  S.profileSystems[key].plainPricePerM2 = 0;
  ok(finishPriceNote(S, key, 'أبيض') === 'اللون ده مش متسعر — محسوب بسعر القطاع', 'ملاحظة السعر الناقص', String(finishPriceNote(S, key, 'أبيض')));
  S.profileSystems[key].plainPricePerM2 = 250;
  ok(finishPriceNote(S, key, 'أبيض') === null, 'لما بقى متسعر مفيش ملاحظة');
  const S2 = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const k2 = Object.keys(S2.profileSystems)[0];
  S2.profileSystems[k2].finishes = [{ key: 'y', name: 'فضي', hex: '#ccc', pricePerM2: 0, kind: 'plain' }];
  S2.profileSystems[k2].plainPricePerM2 = 250;
  ok(finishPriceNote(S2, k2, 'فضي') === 'اللون ده مش متسعر — محسوب بسعر القطاع', 'فضي مش من التلاتة — السادة ما بيسعّرهوش');
}

// ٦) خطوة الزجاج واللون ما بتحجبش الشغل لما اللون/الزجاج مش متسجلين
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  S.pricing.salePerM2 = 4000;
  S.limits = { ...(S.limits || {}), maxSashWidthMm: null, maxSashHeightMm: null };
  const d = emptyDraft(null);
  const u = defaultUnit(S, 'sliding');
  u.profileSystem = 'mac_jumbo100';
  u.widthCm = 120; u.heightCm = 140;
  u.color = '';
  u.glass = '';
  d.units = [u];
  const miss = stepMissing(d, 'finish', S);
  ok(miss.length === 2 && miss.every((m) => m.blocking === false), 'اللون والزجاج الناقصين تحذير مش منع', JSON.stringify(miss));
  ok(stepDone(d, 'finish', S) === true, 'الخطوة تمام مع التحذير');
  ok(firstOpenStep(d, S) === 'finish', 'الأمر مش متوقف عند الألوان');
}

// ٧) ensureFinishes بيدي كل قطاع ألوان من غير ما يمسح ألوان موجودة
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const keys = Object.keys(S.profileSystems);
  for (const k of keys) delete S.profileSystems[k].finishes;
  const changed = ensureFinishes(S);
  ok(changed === true, 'اتولدت ألوان للقطاعات الفاضية');
  ok(keys.every((k) => Array.isArray(S.profileSystems[k].finishes) && S.profileSystems[k].finishes.length === BUNDLED_FINISHES.length), 'كل قطاع عنده القايمة كاملة');
  ok(ensureFinishes(S) === false, 'مابيعملش شغل تاني لما كل حاجة موجودة');
}

console.log(`colour-defaults: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log(' - ' + f);
process.exit(fails.length ? 1 : 0);
