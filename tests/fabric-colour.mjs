// ألوان القماش: نوع لون لوحده في الكتالوج، والسعر بيتغيّر باللون، والمخزون/الفاتورة بيقروا اللون.
import { DEFAULT_SETTINGS, cloneSettings } from '../settings.js';
import { settingsForMaterial } from '../materials.js';
import { buildSheetItem } from '../sheets.js';
import { COLOUR_TYPES, CATALOGUE } from '../colour-catalogue.js';
import { catalogueEntries, isFabricUnit, colourPrice, applyColourChoice } from '../colours.js';
import { quoteSheet } from '../quote-sheet.js';

let pass = 0, fail = 0;
const ok = (name, extra) => { pass += 1; console.log('✓', name, extra == null ? '' : extra); };
const eq = (got, want, name) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) ok(name, g); else { fail += 1; console.log('✗', name, 'متوقع', w, 'طلع', g); }
};

// ١) النوع موجود، والكتالوج فيه ألوان قماش من مصدر منشور
eq(COLOUR_TYPES.map((x) => x.key).includes('fabric'), true, 'نوع «قماش» في COLOUR_TYPES');
const fabricMakers = CATALOGUE.fabric || [];
const fabricItems = fabricMakers.flatMap((m) => (m.groups || []).flatMap((g) => g.items || []));
if (fabricItems.length >= 15) ok('عدد ألوان القماش', fabricItems.length); else { fail += 1; console.log('✗ ألوان القماش أقل من ١٥:', fabricItems.length); }
if (fabricItems.every((i) => String(i.code || '').trim())) ok('كل لون قماش له كود منشور'); else { fail += 1; console.log('✗ فيه لون قماش من غير كود'); }
if (fabricMakers.every((m) => /^https?:\/\//.test(m.source || ''))) ok('كل ماركة قماش لها مصدر'); else { fail += 1; console.log('✗ ماركة قماش من غير مصدر'); }
const names = fabricItems.map((i) => i.name);
for (const want of ['أبيض', 'بيج', 'أزرق', 'أخضر', 'أحمر', 'برتقالي', 'رمادي']) {
  if (names.some((n) => String(n).includes(want))) ok('اللون موجود: ' + want); else { fail += 1; console.log('✗ اللون ناقص:', want); }
}
const entries = catalogueEntries().filter((r) => r.type === 'fabric');
eq(entries.length, fabricItems.length, 'ألوان القماش بتظهر في بحث الكتالوج');

// ٢) الوحدة بتعرف إنها قماش
const S0 = cloneSettings(DEFAULT_SETTINGS);
eq(isFabricUnit({ system: 'tenda_straight' }, S0), true, 'تندة مستقيمة = قماش (من خامات الورشة)');
eq(isFabricUnit({ system: 'tenda_straight' }, settingsForMaterial(S0, 'tenda')), true, 'تندة = قماش (إعدادات الخامة)');
eq(isFabricUnit({ system: 'sliding' }, S0), false, 'شباك سيكشن مش قماش');

// ٣) السعر بيتغيّر باللون: سعر المادة + زيادة اللون
const S = cloneSettings(DEFAULT_SETTINGS);
S.sheetMaterials['قماش تندة'] = { ...S.sheetMaterials['قماش تندة'], pricePerM2: 250 };
S.colors = [{ key: 'أبيض', name: 'أبيض', extraPerM2: 0 }, { key: 'أحمر RAL 3020', name: 'أحمر RAL 3020', extraPerM2: 40 }];
const base = { system: 'tenda_straight', widthCm: 300, heightCm: 200, count: 1 };
const ST = settingsForMaterial(S, 'tenda');
const white = buildSheetItem({ ...base, color: 'أبيض' }, ST);
const red = buildSheetItem({ ...base, color: 'أحمر RAL 3020' }, ST);
eq(white.pricePerM2Colour, 250, 'سعر المتر أبيض = سعر القماش');
eq(red.pricePerM2Colour, 290, 'سعر المتر أحمر = ٢٥٠ + ٤٠');
eq(red.sheetPrice > white.sheetPrice, true, 'سعر اللوح بيزيد مع اللون');
eq(red.color, 'أحمر RAL 3020', 'اللون محفوظ على البند');
eq(red.colourExtraSource, 'جدول الألوان', 'مصدر زيادة اللون');
const noPrice = buildSheetItem({ ...base, color: 'أبيض' }, settingsForMaterial(cloneSettings(DEFAULT_SETTINGS), 'tenda'));
eq(noPrice.pricePerM2Colour, null, 'سعر القماش مش متسجل = مش معروف مش صفر');

// ٤) زيادة خاصة بالمادة بتغلب العامة
const S2 = cloneSettings(S);
S2.colorPrices = { 'قماش تندة|أحمر RAL 3020': 70 };
eq(buildSheetItem({ ...base, color: 'أحمر RAL 3020' }, settingsForMaterial(S2, 'tenda')).pricePerM2Colour, 320, 'زيادة خاصة بالمادة');

// ٥) اللون بيطلع على ورقة العميل (جنب اسم البند)
{
  const u = applyColourChoice({ id: 'u1', name: 'تندة مستقيمة', system: 'tenda_straight', widthCm: 300, heightCm: 200, count: 1, total: 3000 },
    { type: 'fabric', maker: 'Monza 580 جم/م² (Texchem — إسبانيا)', code: '6179', name: 'أحمر RAL 3020' });
  const sh = quoteSheet({ units: [u], total: 3000 });
  eq(sh.rows[0].colour, 'Monza 580 جم/م² (Texchem — إسبانيا) · 6179 — أحمر RAL 3020', 'اللون على ورقة العرض');
}

console.log(fail ? `✗ ${fail} فشل` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
