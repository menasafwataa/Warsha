// اختبارات كتالوج الألوان: الأكواد والأسماء منقولة زي ما هي، والاختيار بيتحفظ نسخة على البند.
// بتتشغل بـ: node tests/colourcatalogue.mjs
import { CATALOGUE, COLOUR_TYPES, CATALOGUE_CHECKED, CATALOGUE_NOTE, catalogueEntries, makersOf, catalogueColour, colourChoice, colourChoiceLabel, applyColourChoice, unitColourLabel, searchColours, searchMakers, isLegacyColour, LEGACY_COLOUR_NAMES } from '../colours.js';
import { BUNDLED_FINISHES } from '../finishes.js';
import { computeOrder, emptyDraft, defaultUnit } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(String(a) === String(b), n, `متوقع ${b}، طلع ${a}`);

const entries = catalogueEntries();

// ===== ١) الأنواع التلاتة والقوايم موجودة =====
{
  eq(COLOUR_TYPES.map((x) => x.label).join(' / '), 'قطاع / حلو / كلادينج / قماش', 'أنواع الألوان');
  ok(CATALOGUE_CHECKED === '2026-12-12', 'تاريخ التأكد', CATALOGUE_CHECKED);
  ok(CATALOGUE_NOTE.includes('منقولة'), 'ملاحظة المصدر موجودة');
  ok(makersOf('profile').length >= 4, 'ماركات القطاع', makersOf('profile').length);
  ok(makersOf('panel').length >= 1, 'ماركات الحلو');
  ok(makersOf('cladding').length >= 2, 'ماركات الكلادينج');
  ok(entries.length > 150, 'عدد الألوان في الكتالوج', entries.length);
}

// ===== ٢) كل لون له اسم، والكود اللي مفيش له كود منشور مش بيتعرض كأنه كود =====
{
  const nameless = entries.filter((e) => !String(e.name || '').trim());
  eq(nameless.length, 3, 'تلات أكواد بس من غير اسم عربي منشور', nameless.map((e) => e.code).join(', '));
  ok(nameless.every((e) => e.code), 'اللي من غير اسم ليه كود', nameless.map((e) => e.code).join(', '));
  const blank = entries.filter((e) => !String(e.name || '').trim() && !String(e.code || '').trim());
  eq(blank.length, 0, 'مفيش لون من غير اسم ولا كود');
  const badCode = entries.filter((e) => e.code && e.code.trim() !== e.code);
  eq(badCode.length, 0, 'مفيش كود فيه مسافات زيادة');
  const marked = entries.filter((e) => e.noCode);
  ok(marked.length > 0, 'في ألوان من غير كود منشور', marked.length);
  ok(marked.every((e) => !e.code), 'اللي من غير كود فعلاً من غير كود');
}

// ===== ٣) أكواد حقيقية من الملف موجودة زي ما هي =====
{
  const ral = catalogueColour('profile', 'Enalum', 'RAL 9016');
  ok(ral && ral.name === 'أبيض المرور', 'RAL 9016 عند Enalum', ral && ral.name);
  const mb = catalogueColour('cladding', 'MegaBond', 'MP 001');
  ok(mb && mb.name === 'Pure Silver', 'MP 001 عند MegaBond', mb && mb.name);
  const wb = catalogueColour('cladding', 'WellBond', 'wb-1005');
  ok(wb && wb.name === 'Metal silver', 'wb-1005 عند WellBond', wb && wb.name);
  const pvc = catalogueColour('panel', 'City Wood', '250');
  ok(pvc && pvc.name === 'LACQUER MAGNOLIA', 'كود 250 عند City Wood', pvc && pvc.name);
  ok(catalogueColour('profile', 'Enalum', 'RAL 9999') === null, 'كود مش موجود بيرجع null');
  ok(catalogueColour('cladding', 'MegaBond', '') === null, 'كود فاضي مش بيلاقي حاجة');
}

// ===== ٤) شكل الاختيار والتسمية =====
{
  const c = colourChoice({ type: 'profile', maker: 'Enalum', code: 'RAL 7016', name: 'رمادي أنثراسيت' });
  eq(c.label, 'Enalum · RAL 7016 — رمادي أنثراسيت', 'التسمية: ماركة · كود — اسم');
  ok(c.noCode === false, 'اللي له كود مش متعلم noCode');
  const anod = colourChoice({ type: 'profile', maker: 'Enalum', code: '', name: 'فضي' });
  eq(anod.label, 'Enalum — فضي', 'اللي من غير كود بيتكتب بالاسم بس');
  ok(anod.noCode === true, 'متعلّم إنه من غير كود');
  let msg = '';
  try { colourChoice({ type: 'profile', maker: 'Enalum' }); } catch (e) { msg = e.message; }
  ok(msg.includes('كود'), 'اختيار فاضي = رسالة واضحة', msg);
  eq(colourChoiceLabel({ maker: '', code: 'MP 001', name: 'Pure Silver' }), 'MP 001 — Pure Silver', 'من غير ماركة');
}

// ===== ٥) الاختيار بيتحفظ نسخة على البند، وتعديل الكتالوج مش بيغيّره =====
{
  const unit = { id: 'u1', color: 'أبيض' };
  const next = applyColourChoice(unit, { type: 'cladding', maker: 'WellBond', code: 'wb-1005', name: 'Metal silver' });
  eq(next.color, 'Metal silver', 'الاسم اتحفظ في color');
  eq(next.colourRef.code, 'wb-1005', 'الكود محفوظ');
  eq(next.colourRef.maker, 'WellBond', 'الماركة محفوظة');
  ok(next.colourRef !== unit.colourRef, 'نسخة مستقلة مش مرجع');
  next.colourRef.name = 'اسم اتغيّر في الكتالوج بعدين';
  eq(next.colourRef.code, 'wb-1005', 'الكود في النسخة ما بيتغيّرش بتعديل الاسم');
  eq(unitColourLabel(next), 'WellBond · wb-1005 — اسم اتغيّر في الكتالوج بعدين', 'التسمية من النسخة المحفوظة');
}

// ===== ٦) الخمس ألوان القديمة لسه شغالة =====
{
  eq(LEGACY_COLOUR_NAMES.length, 5, 'خمس ألوان محفوظة');
  ok(LEGACY_COLOUR_NAMES.every((n) => BUNDLED_FINISHES.some((f) => f.name === n)), 'الخمسة القدام لسه موجودين في الافتراضي');
  ok(BUNDLED_FINISHES.length > LEGACY_COLOUR_NAMES.length, 'ألوان السوق المصري اتضافت فوقهم (فضي/بني/بيج)');
  ok(isLegacyColour('خشبي'), 'خشبي لون محفوظ');
  ok(!isLegacyColour('RAL 9016'), 'كود الكتالوج مش لون محفوظ');
  eq(unitColourLabel({ color: 'أبيض' }), 'أبيض', 'بند قديم من غير كتالوج بيتعرض باسمه');
  eq(unitColourLabel({}), '', 'بند من غير لون = فاضي');
}

// ===== ٧) البحث =====
{
  const velvet = searchColours('velvet');
  ok(velvet.length >= 10, 'بحث فيلفت', velvet.length);
  ok(velvet.every((r) => `${r.code} ${r.name}`.toLowerCase().includes('velvet')), 'النتايج كلها فيها الكلمة');
  const code = searchColours('MP 001');
  ok(code.length === 1 && code[0].code === 'MP 001', 'بحث بالكود');
  const arabic = searchColours('أنثراسيت');
  ok(arabic.length >= 1, 'بحث بالاسم العربي', arabic.length);
  eq(searchColours('').length, 60, 'من غير كلمة = أول ٦٠');
  eq(searchColours('كلمة-مش-موجودة-خالص').length, 0, 'بحث من غير نتيجة');
}

// ===== ٨) مفيش سعر في الكتالوج =====
{
  const priced = entries.filter((e) => e.price != null || e.pricePerM2 != null);
  eq(priced.length, 0, 'الكتالوج فيه أكواد وأسماء بس، من غير أسعار');
}


// ===== ٩) اللون بيتحفظ على سطر الأمر: الماركة والكود بيفضلوا زي ما اتفق عليهم =====
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const unit = applyColourChoice(
    { ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100' },
    { type: 'cladding', maker: 'MegaBond', code: 'MP 001', name: 'Pure Silver' }
  );
  const order = { ...emptyDraft(null, 'aluminium'), customer: { name: 'ع' }, units: [unit] };
  const line = computeOrder(order, S).lines[0];
  eq(line.color, 'Pure Silver', 'اسم اللون على السطر');
  ok(line.colourRef && line.colourRef.code === 'MP 001', 'الكود محفوظ على السطر', JSON.stringify(line.colourRef));
  ok(line.colourRef.maker === 'MegaBond', 'الماركة محفوظة على السطر');
  ok(line.colourRef !== unit.colourRef, 'نسخة على الأمر مش مرجع على البند');
  unit.colourRef.name = 'اسم جديد';
  eq(line.colourRef.name, 'Pure Silver', 'تعديل البند بعد كده مش بيغيّر الأمر');
}

// ===== ١٠) البند القديم (من غير colourRef) لسه بيحسب =====
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const old = { ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100', color: 'أبيض' };
  const line = computeOrder({ ...emptyDraft(null, 'aluminium'), customer: { name: 'ع' }, units: [old] }, S).lines[0];
  eq(line.color, 'أبيض', 'اللون القديم زي ما هو');
  eq(line.colourRef, null, 'مفيش نسخة كتالوج للبند القديم');
}


// ===== ماركات من غير كتالوج ألوان منشور: بتظهر في البحث بالاسم =====
{
  const salam = searchMakers('السلام');
  ok(salam.some((m) => m.maker === 'Al-Salam (PS)'), 'ماركة السلام بتتلاقى في البحث', JSON.stringify(salam.map((m) => m.maker)));
  const alumil = searchMakers('alumil');
  ok(alumil.some((m) => m.maker === 'Alumil Egypt'), 'ماركة Alumil بتتلاقى في البحث (من غير حساسية للحالة)', JSON.stringify(alumil.map((m) => m.maker)));
  ok(searchMakers('').length === 0, 'من غير كلمة بحث مفيش ماركات لوحدها');
  ok(searchMakers('zzzz').length === 0, 'كلمة مش موجودة مفيش لها نتيجة');
  // الماركات اللي عندها ألوان مش بتتكرر كصف ماركة (الألوان نفسها بتظهر)
  const enalum = searchMakers('enalum');
  ok(enalum.length === 0, 'Enalum عندها ألوان، فمش بترجع كصف ماركة', JSON.stringify(enalum.map((m) => m.maker)));
  // البحث عن الألوان نفسه ما اتغيرش
  const ral = searchColours('RAL 9016');
  ok(ral.length >= 2, 'البحث عن لون لسه شغال', String(ral.length));
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
