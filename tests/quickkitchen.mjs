// اختبارات المطبخ السريع: قراءة العروض، تقسيم الضلف، القطع، والإجماليات.
// بتتشغل بـ: node tests/quickkitchen.mjs
import { parseWidths, doorCount, quickUnit, quickKitchen, quickKitchenText } from '../quickkitchen.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(Math.abs(Number(a) - Number(b)) < 0.001, n, `متوقع ${b}، طلع ${a}`);

// ===== ١) قراءة العروض =====
{
  ok(JSON.stringify(parseWidths('50 75 75 70 70 45')) === JSON.stringify([50, 75, 75, 70, 70, 45]), 'مسافات');
  ok(JSON.stringify(parseWidths('50,75، 70')) === JSON.stringify([50, 75, 70]), 'فواصل مختلفة');
  ok(JSON.stringify(parseWidths('٥٠ ٧٥')) === JSON.stringify([50, 75]), 'أرقام عربية');
  ok(parseWidths('').length === 0, 'فاضي = مفيش وحدات');
}

// ===== ٢) عدد الضلف: ٢ من ٧٥ وطالع =====
{
  eq(doorCount(90), 2, '٩٠ ضلفتين');
  eq(doorCount(75), 2, '٧٥ ضلفتين');
  eq(doorCount(70), 1, '٧٠ ضلفة واحدة');
  eq(doorCount(45), 1, '٤٥ ضلفة واحدة');
}

// ===== ٣) الضلفة والزجاج على أرقام الورشة =====
{
  const u = quickUnit(75, 70);
  eq(u.doors, 2, '٧٥ = ضلفتين');
  eq(u.doorW, 36.5, 'كل ضلفة = (٧٥ − ٢) ÷ ٢');
  eq(u.doorH, 68, 'ارتفاع الضلفة = ٧٠ − ٢');
  eq(u.glassW, 36, 'الزجاج = الضلفة − ٠٫٥');
  eq(u.glassH, 67.5, 'ارتفاع الزجاج = ٦٨ − ٠٫٥');
  const jamb = u.pieces.find((p) => p.role === 'قايم');
  const rail = u.pieces.find((p) => p.role === 'عارضة');
  eq(jamb.lengthMm, 680, 'القايم = ارتفاع الضلفة بالمليمتر');
  eq(jamb.count, 4, 'قايمين لكل ضلفة');
  eq(rail.lengthMm, 365, 'العارضة = عرض الضلفة بالمليمتر');
  eq(rail.count, 4, 'عارضتين لكل ضلفة');
  eq(u.areaM2, 0.53, 'مساحة الوحدة ٧٥×٧٠ للعرض');
  eq(u.areaRaw, 0.525, 'المساحة الخام للجمع');
}

// ===== ٤) وحدة بضلفة واحدة =====
{
  const u = quickUnit(70, 70);
  eq(u.doors, 1, '٧٠ ضلفة واحدة');
  eq(u.doorW, 68, 'الضلفة = ٧٠ − ٢');
  eq(u.doorH, 68, 'الارتفاع = ٧٠ − ٢');
  eq(u.glassW, 67.5, 'الزجاج = ٦٨ − ٠٫٥');
}

// ===== ٥) مطبخ L كامل بأرقام مينا =====
{
  const r = quickKitchen({
    widths: '50 75 75 70 70 45', heightCm: 70, level: 'علوي',
    secondWidths: '70 45', secondHeightCm: 70, secondLevel: 'علوي',
    pricePerM2: 5500
  });
  eq(r.legs.length, 2, 'ضلعين');
  eq(r.totals.units, 8, '٨ وحدات علوية');
  eq(r.totals.doors, 10, '١٠ ضلف علوية');
  eq(r.totals.areaM2, 3.5, 'مساحة العلوي ٣٫٥ م²');
  eq(r.cost, 19250, 'تكلفة العلوي ٣٫٥ × ٥٥٠٠');

  const lower = quickKitchen({
    widths: '75 45 90', heightCm: 90, level: 'سفلي',
    secondWidths: '70 40', secondHeightCm: 90, secondLevel: 'سفلي',
    pricePerM2: 5500
  });
  eq(lower.totals.units, 5, '٥ وحدات سفلية');
  eq(lower.totals.doors, 7, '٧ ضلف سفلية');
  eq(lower.totals.areaM2, 2.88, 'مساحة السفلي ٢٫٨٨ م²');
  eq(lower.cost, 15840, 'تكلفة السفلي ٢٫٨٨ × ٥٥٠٠');
}

// ===== ٦) القطع بتتجمع صح على الضلعين =====
{
  const r = quickKitchen({ widths: '75 90', heightCm: 90, pricePerM2: 5500 });
  // ٧٥: ضلفتين ٣٦٫٥×٨٨ → قايم ٨٨٠×٤ + عارضة ٣٦٥×٤
  // ٩٠: ضلفتين ٤٤×٨٨ → قايم ٨٨٠×٤ + عارضة ٤٤٠×٤
  eq(r.totals.jambM, 7.04, 'قايم ٨ × ٨٨٠ مم');
  eq(r.totals.railM, 3.22, 'عارضة ٣٦٥×٤ + ٤٤٠×٤');
  ok(r.totals.glassM2 > 0, 'الزجاج محسوب');
}

// ===== ٧) من غير سعر = مفيش تكلفة مخترعة =====
{
  const r = quickKitchen({ widths: '75', heightCm: 70, pricePerM2: 0 });
  ok(r.cost === null, 'مفيش سعر = مفيش تكلفة');
  ok(r.warnings.some((w) => w.includes('سعر المتر')), 'تنبيه السعر');
}

// ===== ٨) النص الجاهز للمشاركة فيه الأرقام =====
{
  const r = quickKitchen({ widths: '75', heightCm: 70, pricePerM2: 5500 });
  const t = quickKitchenText(r);
  ok(t.includes('٧٥') || t.includes('75'), 'النص فيه العرض');
  ok(t.includes('365') && t.includes('680'), 'النص فيه مقاسات القطع');
  ok(t.includes('2,888') || t.includes('2888'), 'النص فيه التكلفة', t);
}

// ===== ٩) القطاع الجديد موجود وأرقامه مؤكدة مش تقديرية =====
{
  const ps = DEFAULT_SETTINGS.profileSystems.monia25;
  ok(!!ps, 'قطاع المونيا ٢٫٥ موجود');
  eq(ps.rules.kitchen['1'].sashW.offset, -2, 'الضلفة = العرض − ٢');
  eq(ps.rules.kitchen['2'].sashW.div, 2, 'ضلفتين بيتقسموا على ٢');
  eq(ps.rules.kitchen['1'].glassW.offset, -0.5, 'الزجاج = الضلفة − ٠٫٥');
  ok(!ps.rules.kitchen['1'].sashW.estimated, 'مش معلّم تقديري');
  ok(ps.source === 'workshop', 'مصدره الورشة');
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
