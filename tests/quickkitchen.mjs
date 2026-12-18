// اختبارات المطبخ السريع: الطول + عرض الضلفة + الارتفاع → عدد الضلف والقطع والتكلفة.
// بتتشغل بـ: node tests/quickkitchen.mjs
import { parseWidths, quickRun, quickDoors, quickKitchen, quickUnits, quickText, DEFAULT_KITCHEN_PER_M2, CLADDING_GAP_CM, TWO_DOOR_MIN_CM, runCountOfShape, runsOfShape } from '../quickkitchen.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(Math.abs(Number(a) - Number(b)) < 0.001, n, `متوقع ${b}، طلع ${a}`);

// ===== ١) قراءة الوحدات الزيادة =====
{
  ok(JSON.stringify(parseWidths('50 75، 70')) === JSON.stringify([50, 75, 70]), 'فواصل مختلفة');
  ok(JSON.stringify(parseWidths('٥٠ ٧٥')) === JSON.stringify([50, 75]), 'أرقام عربية');
  ok(parseWidths('').length === 0, 'فاضي = مفيش زيادات');
}

// ===== ٢) المثال اللي مينا قاله: ٣٨٥ ÷ ٥٠ ← ٨ ضلف، والضلفة ٤٨٫١ =====
{
  const r = quickRun({ lengthCm: 385, doorWidthCm: 50, heightCm: 70, pricePerM2: 5500 });
  eq(r.doors, 8, 'عدد الضلف ٨');
  eq(r.widthAfterDeductionCm, 382.5, 'العرض بعد خصم القطاع ٢٫٥ = ٣٨٢٫٥');
  eq(r.doorW, 47.81, 'عرض الضلفة الفعلي = ٣٨٢٫٥ ÷ ٨');
  eq(r.widthDeductionCm, 2.5, 'خصم القطاع ٢٫٥ سم');
  eq(r.doorH, 68, 'القايم = ٧٠ − ٢');
  eq(r.glassW, 47.31, 'الزجاج = الضلفة − ٠٫٥');
  eq(r.glassH, 67.5, 'ارتفاع الزجاج = ٦٨ − ٠٫٥');
  eq(r.pieces.jambMm, 680, 'القايم بالمليمتر');
  eq(r.pieces.jambCount, 16, 'قايمين لكل ضلفة');
  eq(r.pieces.railMm, 478, 'العارضة = عرض الضلفة بالمليمتر');
  eq(r.pieces.railCount, 16, 'عارضتين لكل ضلفة');
  eq(r.areaM2, 2.7, 'المساحة للعرض = ٢٫٧');
  eq(r.cost, 14822.5, 'التكلفة = المساحة × ٥٥٠٠');
}

// ===== ٢ب) أرقام عربية من لوحة المفاتيح =====
{
  const r = quickRun({ lengthCm: '٣٨٥', doorWidthCm: '٥٠', heightCm: '٧٠', pricePerM2: '٥٥٠٠' });
  eq(r.doors, 8, 'أرقام عربية: ٨ ضلف');
  eq(r.doorW, 47.81, 'أرقام عربية: عرض الضلفة');
  eq(r.cost, 14822.5, 'أرقام عربية: التكلفة');
}

// ===== ٣) وحدات زيادة في الوسط: الباقي بس هو اللي بيتقسم =====
{
  const r = quickRun({ lengthCm: 385, doorWidthCm: 50, heightCm: 70, extras: [70, 45], pricePerM2: 5500 });
  eq(r.extrasTotal, 115, 'مجموع الزيادة ١١٥');
  eq(r.usableCm, 270, 'الباقي بعد الزيادة ٢٧٠');
  eq(r.widthAfterDeductionCm, 267.5, 'وبعد خصم القطاع ٢٦٧٫٥');
  eq(r.doors, 6, '٢٦٧٫٥ ÷ ٥٠ ← ٦ ضلف');
  eq(r.doorW, 44.58, 'كل ضلفة ٤٤٫٥٨');
}

// ===== ٤) التقريب للأعلى: ٣٨٦ ÷ ٥٠ = ٧٫٧٢ ← ٨ =====
{
  const r = quickRun({ lengthCm: 386, doorWidthCm: 50, heightCm: 70 });
  eq(r.doors, 8, 'التقريب للأعلى');
  eq(r.doorW, 47.94, 'عرض الضلفة = (٣٨٦ − ٢٫٥) ÷ ٨');
}

// ===== ٥) الطول أقل من عرض ضلفة = ضلفة واحدة =====
{
  const r = quickRun({ lengthCm: 45, doorWidthCm: 50, heightCm: 70 });
  eq(r.doors, 1, 'ضلفة واحدة');
  eq(r.doorW, 42.5, 'عرض الضلفة = الطول − ٢٫٥');
}

// ===== ٦) السفلي ٩٠ سم =====
{
  const r = quickRun({ lengthCm: 210, doorWidthCm: 50, heightCm: 90, pricePerM2: 5500 });
  eq(r.doors, 5, '٢١٠ ÷ ٥٠ ← ٥ ضلف');
  eq(r.doorW, 41.5, 'كل ضلفة ٤١٫٥');
  eq(r.doorH, 88, 'القايم ٨٨');
  eq(r.areaM2, 1.89, 'المساحة ١٫٨٩');
  eq(r.cost, 10395, 'التكلفة ١٠٬٣٩٥');
}

// ===== ٧) الأرقام اللي بتتعرض قبل الحفظ موجودة =====
{
  const r = quickRun({ lengthCm: 385, doorWidthCm: 50, heightCm: 70, pricePerM2: 5500 });
  ok(r.doors === 8 && r.doorW === 47.81, 'عدد الدرف وعرض الدرفة ظاهرين في النتيجة');
  const t = quickText(r);
  ok(t.includes('8') && t.includes('47.81'), 'النص فيه الأرقام المحسوبة', t);
  ok(t.includes('680') && t.includes('478'), 'النص فيه القطع', t);
  ok(t.includes('2.5'), 'النص بيقول خصم القطاع', t);
  ok(t.includes('14,823') || t.includes('14823'), 'النص فيه التكلفة', t);
}

// ===== ٨) من غير سعر = مفيش تكلفة مخترعة =====
{
  const r = quickRun({ lengthCm: 385, doorWidthCm: 50, heightCm: 70 });
  ok(r.cost === null, 'مفيش سعر = مفيش تكلفة');
  ok(r.warnings.some((w) => w.includes('سعر المتر')), 'تنبيه السعر');
}

// ===== ٩) مدخلات ناقصة = رسالة واضحة =====
{
  let msg = '';
  try { quickRun({ lengthCm: 0, doorWidthCm: 50, heightCm: 70 }); } catch (e) { msg = e.message; }
  ok(msg.includes('الطول'), 'رسالة الطول', msg);
  msg = '';
  try { quickRun({ lengthCm: 100, doorWidthCm: 50, heightCm: 70, extras: [120] }); } catch (e) { msg = e.message; }
  ok(msg.includes('أكبر من الطول'), 'الزيادة أكبر من الطول', msg);
}

// ===== ١٠) قطاع المونيا ٢٫٥ موجود وأرقامه مؤكدة =====
{
  const ps = DEFAULT_SETTINGS.profileSystems.monia25;
  ok(!!ps, 'قطاع المونيا ٢٫٥ موجود');
  eq(ps.rules.kitchen['1'].sashW.offset, -2.5, 'الدرفة = العرض − ٢٫٥');
  eq(ps.rules.kitchen['2'].sashW.offset, -2.5, 'درفتين: (العرض − ٢٫٥) ÷ ٢');
  eq(ps.rules.kitchen['1'].glassW.offset, -0.5, 'الزجاج = الضلفة − ٠٫٥');
  ok(!ps.rules.kitchen['1'].sashW.estimated, 'مش معلّم تقديري');
  ok(ps.source === 'workshop', 'مصدره الورشة');
  eq(DEFAULT_SETTINGS.pricing.kitchenPerM2, null, 'سعر متر المطبخ مش متسجل (مفيش رقم متألّف)');
  eq(DEFAULT_KITCHEN_PER_M2, null, 'المحرك مالوش سعر افتراضي');
}


// ===== ١٠ب) أرقام مينا نفسها: القطاع ٢٫٥ بيتخصم من العرض قبل التقسيم =====
{
  const a = quickRun({ lengthCm: 70, doorWidthCm: 50, heightCm: 70 });
  eq(a.widthAfterDeductionCm, 67.5, '٧٠ ← ٦٧٫٥');
  eq(a.doors, 2, '٦٧٫٥ ÷ ٥٠ ← درفتين');
  eq(a.doorW, 33.75, 'كل درفة ٣٣٫٧٥');
  const b = quickRun({ lengthCm: 50, doorWidthCm: 50, heightCm: 70 });
  eq(b.widthAfterDeductionCm, 47.5, '٥٠ ← ٤٧٫٥');
  eq(b.doors, 1, 'درفة واحدة');
  eq(b.doorW, 47.5, 'عرض الدرفة ٤٧٫٥');
  const c = quickRun({ lengthCm: 75, doorWidthCm: 50, heightCm: 70 });
  eq(c.doors, 2, '٧٥ ← درفتين');
  eq(c.doorW, 36.25, '٧٥ بضلفتين ← ٣٦٫٢٥');
  const d = quickRun({ lengthCm: 67.5, doorWidthCm: 50, heightCm: 70 });
  eq(d.doors, 2, '٦٧٫٥ ÷ ٥٠ ← درفتين مش واحدة');
}

// ===== ١١) قايمة درف: كل سطر درفة =====
{
  const r = quickDoors({ doorsText: '48 68\n45 88', pricePerM2: '5500' });
  eq(r.doors, 2, 'عدد الدرف = عدد السطور');
  eq(r.pieces[0].jambMm, 680, 'قايم الدرفة الأولى = ارتفاعها');
  eq(r.pieces[0].railMm, 480, 'عارضة الدرفة الأولى = عرضها');
  eq(r.pieces[0].glassWMm, 475, 'زجاج ٤٨ − ٠٫٥');
  eq(r.pieces[0].glassHMm, 675, 'زجاج ٦٨ − ٠٫٥');
  eq(r.pieces[1].jambMm, 880, 'قايم الدرفة التانية');
  eq(r.totals.jambM, 3.12, 'قايم: (٦٨٠ + ٨٨٠) × ٢');
  eq(r.totals.railM, 1.86, 'عارضة: (٤٨٠ + ٤٥٠) × ٢');
  eq(r.totals.areaM2, 0.72, 'مساحة الدرف ٠٫٧٢ م²');
  eq(r.cost, 3973.2, 'التكلفة على المساحة الخام ٠٫٧٢٢٤ × ٥٥٠٠');
}

// ===== ١٢) قايمة درف بأرقام عربية وفواصل مختلطة =====
{
  const r = quickDoors({ doorsText: '٤٨ × ٦٨\n45,88', pricePerM2: '٥٬٥٠٠' });
  eq(r.doors, 2, 'سطرين = درفتين');
  eq(r.pricePerM2, 5500, 'السعر بأرقام عربية');
  eq(r.cost, 3973.2, 'التكلفة');
}

// ===== ١٣) سطر ناقص = رسالة فيها رقم السطر =====
{
  let msg = '';
  try { quickDoors({ doorsText: '48 68\n45' }); } catch (e) { msg = e.message; }
  ok(msg.includes('2'), 'الرسالة بتقول السطر الغلط', msg);
}


// ===== ١٤) مطبخ كامل: شكل + درف فوق + درف تحت =====
{
  const r = quickKitchen({ shape: 'L', upperText: '48 68\n48 68', lowerText: '45 88', pricePerM2: '5500' });
  ok(r.mode === 'kitchen', 'الوضع مطبخ');
  ok(r.shapeLabel === 'L', 'شكل المطبخ L');
  eq(r.groups.length, 2, 'مجموعتين');
  ok(r.groups[0].label === 'فوق', 'المجموعة الأولى فوق');
  ok(r.groups[1].label === 'تحت', 'المجموعة التانية تحت');
  eq(r.groups[0].totals.doors, 2, 'درفتين فوق');
  eq(r.groups[1].totals.doors, 1, 'درفة تحت');
  eq(r.groups[0].totals.jambM, 2.72, 'قايم فوق ٢٫٧٢ م');
  eq(r.groups[1].totals.jambM, 1.76, 'قايم تحت ١٫٧٦ م');
  eq(r.totals.doors, 3, 'إجمالي الدرف ٣');
  eq(r.totals.jambM, 4.48, 'إجمالي القايم ٤٫٤٨ م');
  eq(r.totals.railM, 2.82, 'إجمالي العارضة ٢٫٨٢ م');
  eq(r.totals.glassM2, 1.03, 'إجمالي الزجاج ١٫٠٣ م²');
  eq(r.totals.areaM2, 1.05, 'مساحة الدرف فوق وتحت ١٫٠٥ م²');
  eq(r.cost, 5768.4, 'التكلفة = المساحة الخام × ٥٥٠٠');
}

// ===== ١٥) مجموعة واحدة بس مسموحة =====
{
  const r = quickKitchen({ shape: 'U', upperText: '50 70', pricePerM2: '5500' });
  eq(r.groups.length, 1, 'مجموعة واحدة');
  ok(r.groups[0].label === 'فوق', 'الموجودة فوق');
  eq(r.totals.doors, 1, 'درفة واحدة');
  let msg = '';
  try { quickKitchen({ shape: 'L', upperText: '  ', lowerText: '' }); } catch (e) { msg = e.message; }
  ok(msg.includes('درفة'), 'مفيش درف = رسالة واضحة', msg);
}

// ===== ١٦) شكل غلط بيرجع للمستقيم =====
{
  const r = quickKitchen({ shape: 'X', upperText: '50 70' });
  ok(r.shapeLabel === 'مستقيم', 'شكل غير معروف = مستقيم');
}

// ===== ١٧) نص الواتساب فيه المجموعتين والتكلفة =====
{
  const r = quickKitchen({ shape: 'L', upperText: '48 68', lowerText: '45 88', pricePerM2: '5500' });
  const t = quickText(r);
  ok(t.includes('فوق') && t.includes('تحت'), 'النص فيه فوق وتحت', t.slice(0, 120));
  ok(t.includes('L'), 'النص فيه شكل المطبخ');
  ok(t.includes('3,973') || t.includes('3973'), 'النص فيه التكلفة الإجمالية', t);
}


// ===== ١٨) الكلادينج ٢ مم: الدرفة − ٢ مم =====
{
  ok(CLADDING_GAP_CM === 0.2, 'خصم الكلادينج ٢ مم');
  const r = quickDoors({ doorsText: '48 68', fill: 'cladding', pricePerM2: '5500' });
  ok(r.fill === 'cladding', 'الحشو كلادينج');
  ok(!r.pieces[0].glassCount, 'مفيش زجاج لما الحشو كلادينج');
  eq(r.pieces[0].cladWMm, 478, 'كلادينج العرض = ٤٨ − ٠٫٢ سم ← ٤٧٨ مم');
  eq(r.pieces[0].cladHMm, 678, 'كلادينج الارتفاع = ٦٨ − ٠٫٢ سم ← ٦٧٨ مم');
  eq(r.pieces[0].cladCount, 1, 'قطعة كلادينج واحدة للدرفة');
  eq(r.totals.cladM2, 0.32, 'مساحة الكلادينج');
  eq(r.totals.glassM2, 0, 'مساحة الزجاج صفر');
  eq(r.cost, 1795.2, 'التكلفة على مساحة الدرفة زي ما هي');
}

// ===== ١٩) الاتنين مع بعض =====
{
  const r = quickKitchen({ shape: 'L', upperText: '48 68', lowerText: '45 88', fill: 'both', pricePerM2: '5500' });
  ok(r.fill === 'both', 'الحشو الاتنين');
  eq(r.groups[0].pieces[0].glassWMm, 475, 'الزجاج موجود');
  eq(r.groups[0].pieces[0].cladWMm, 478, 'الكلادينج موجود');
  eq(r.groups[0].totals.cladM2, 0.32, 'كلادينج فوق');
  eq(r.groups[1].totals.cladM2, 0.39, 'كلادينج تحت ٤٥×٨٨');
  eq(r.totals.cladM2, 0.71, 'إجمالي الكلادينج ٠٫٧١ م²');
  eq(r.totals.glassM2, 0.71, 'إجمالي الزجاج زي ما هو');
}

// ===== ٢٠) الافتراضي زجاج، والحشو الغلط بيرجع لزجاج =====
{
  const a = quickDoors({ doorsText: '48 68' });
  ok(a.fill === 'glass', 'الافتراضي زجاج');
  ok(!!a.pieces[0].glassCount && !a.pieces[0].cladCount, 'الافتراضي بيطلع زجاج بس');
  const b = quickDoors({ doorsText: '48 68', fill: 'wood' });
  ok(b.fill === 'glass', 'حشو غير معروف = زجاج');
}

// ===== ٢١) وضع الطول ÷ العرض بيحسب الكلادينج لكل الدرف =====
{
  const r = quickRun({ lengthCm: 75, doorWidthCm: 50, heightCm: 70, fill: 'cladding' });
  eq(r.doors, 2, 'درفتين');
  eq(r.pieces.cladCount, 2, 'قطعتين كلادينج');
  eq(r.pieces.cladWMm, 361, 'كلادينج = ٣٦٫٢٥ − ٠٫٢ سم');
  eq(r.pieces.cladHMm, 678, 'كلادينج الارتفاع = ٦٨ − ٠٫٢');
  ok(!r.pieces.glassCount, 'مفيش زجاج');
}

// ===== ٢٢) النص بيقول الحشو الصح =====
{
  const t1 = quickText(quickDoors({ doorsText: '48 68', fill: 'cladding' }));
  ok(t1.includes('كلادينج') && !t1.includes('زجاج'), 'نص الكلادينج', t1.slice(0, 150));
  const t2 = quickText(quickKitchen({ upperText: '48 68', fill: 'both' }));
  ok(t2.includes('كلادينج') && t2.includes('زجاج'), 'نص الاتنين');
}


// ===== ٢٣) الإدخال البسيط: سطر لكل وحدة، والبرنامج يطلع الدرف =====
{
  ok(TWO_DOOR_MIN_CM === 75, 'حد الدرفتين ٧٥ سم');
  const one = quickUnits({ rows: [{ w: 50, h: 70 }], pricePerM2: 5500 });
  eq(one.doors, 1, '٥٠ سم ← درفة واحدة');
  eq(one.rows[0].doorW, 47.5, 'عرض الدرفة = ٥٠ − ٢٫٥');
  eq(one.rows[0].doorH, 68, 'ارتفاع الدرفة = ٧٠ − ٢');
  eq(one.totals.doors, 1, 'عدد الدرف ١');

  const two = quickUnits({ rows: [{ w: 75, h: 90 }], pricePerM2: 5500 });
  eq(two.doors, 2, '٧٥ سم ← درفتين');
  eq(two.rows[0].doorW, 36.25, '(٧٥ − ٢٫٥) ÷ ٢ = ٣٦٫٢٥');
  eq(two.rows[0].doorH, 88, 'الارتفاع ٩٠ − ٢ = ٨٨');
  eq(two.rows[0].pieces.length, 2, 'قطعتين في الوحدة');

  const ninety = quickUnits({ rows: [{ w: 90, h: 90 }] });
  eq(ninety.doors, 2, '٩٠ سم ← درفتين');

  const both = quickUnits({ rows: [{ w: 75, h: 90 }, { w: 50, h: 70 }], pricePerM2: 5500, fill: 'both' });
  eq(both.doors, 3, '٣ درف');
  eq(both.totals.jambM, 4.88, 'قايم: (٨٨٠ × ٢ + ٦٨٠ × ٢) × ٢');
  eq(both.totals.railM, 2.4, 'عارضة: (٣٦٣ × ٢ + ٤٧٥ × ٢) × ٢');
  eq(both.totals.areaM2, 0.96, 'مساحة الدرف');
  eq(both.cost, 5285.5, 'التكلفة على مساحة الدرف × ٥٥٠٠');
  const p = both.rows[0].pieces[0];
  eq(p.cladWMm, 361, 'كلادينج ٣٦٫٢٥ − ٠٫٢');
  eq(p.cladHMm, 878, 'كلادينج ٨٨ − ٠٫٢');
  eq(p.glassWMm, 358, 'زجاج ٣٦٫٢٥ − ٠٫٥');
  eq(p.glassHMm, 875, 'زجاج ٨٨ − ٠٫٥');
  eq(p.jambMm, 880, 'القايم = ٨٨٠ مم');
  eq(p.railMm, 363, 'العارضة = ٣٦٣ مم');
}

// ===== ٢٤) الإدخال البسيط: رسائل الخطأ =====
{
  let msg = '';
  try { quickUnits({ rows: [{ w: 50 }] }); } catch (e) { msg = e.message; }
  ok(msg.includes('السطر 1'), 'رسالة فيها رقم السطر', msg);
  msg = '';
  try { quickUnits({ rows: [] }); } catch (e) { msg = e.message; }
  ok(msg.includes('درفة'), 'مفيش درف = رسالة واضحة', msg);
}


// ===== ٢٥) أضلاع المطبخ: مستقيم ١، L ٢، U ٣ =====
{
  ok(runCountOfShape('straight') === 1, 'مستقيم = ضلع واحد');
  ok(runCountOfShape('L') === 2, 'L = ضلعين');
  ok(runCountOfShape('U') === 3, 'U = تلات ضلوع');
  ok(runsOfShape('L')[1].label === 'الرجوع', 'اسم الضلع التاني الرجوع');
}

// ===== ٢٦) L: فوق وتحت على الضلع الطويل + رجوع تحته =====
{
  const r = quickUnits({
    shape: 'L',
    runs: [
      { label: 'الضلع الطويل', upper: [{ w: 75, h: 90 }], lower: [{ w: 45, h: 88 }] },
      { label: 'الرجوع', upper: [], lower: [{ w: 50, h: 70 }] }
    ],
    pricePerM2: 5500,
    fill: 'both'
  });
  eq(r.runs.length, 2, 'النتيجة فيها ضلعين');
  eq(r.runs[0].doors, 3, 'الضلع الطويل ٣ درف (٢ فوق + ١ تحت)');
  eq(r.runs[1].doors, 1, 'الرجوع درفة واحدة');
  eq(r.runs[0].lengthCm, 72.5, 'طول الضلع الطويل = أوسع شريط (٣٦٫٢٥ × ٢)');
  eq(r.runs[1].lengthCm, 47.5, 'طول الرجوع = عرض الدرفة ٤٧٫٥');
  eq(r.runs[1].areaM2, 0.32, 'مساحة درف الرجوع');
  eq(r.doors, 4, 'إجمالي الدرف ٤');
  eq(r.totals.jambM, Math.round((r.runs[0].totals.jambM + r.runs[1].totals.jambM) * 100) / 100, 'إجمالي القايم = مجموع الضلعين');
  eq(r.totals.areaM2, Math.round(r.sections.reduce((a, s) => a + s.totals.areaM2, 0) * 100) / 100, 'إجمالي المساحة = مجموع الأقسام');
  eq(r.cost, 7295.75, 'التكلفة = مساحة الدرف الخام × ٥٥٠٠ (١٫٣٢٦٥ م²)');
  ok(r.sections.some((s) => s.label.includes('الرجوع')), 'اسم القسم فيه اسم الضلع', r.sections.map((s) => s.label).join(' | '));
  ok(r.sections[0].label.includes('فوق') && r.sections[0].label.includes('الضلع الطويل'), 'قسم فوق تبع الضلع الطويل', r.sections[0].label);
}

// ===== ٢٧) ضلع فاضي: مش بيطلّع غلط ومش بيزوّد حاجة =====
{
  const r = quickUnits({
    shape: 'U',
    runs: [
      { label: 'الضلع', upper: [{ w: 60, h: 70 }], lower: [] },
      { label: 'الرجوع اليمين', upper: [], lower: [] },
      { label: 'الرجوع الشمال', upper: [{ w: 60, h: 70 }], lower: [] }
    ],
    pricePerM2: 5500
  });
  eq(r.runs.length, 3, '٣ ضلوع في النتيجة');
  ok(r.runs[1].empty, 'الضلع الفاضي متعلم');
  eq(r.runs[1].lengthCm, 0, 'الضلع الفاضي طوله صفر');
  eq(r.runs[0].doors, 1, 'الضلع فيه درفة');
  eq(r.runs[2].doors, 1, 'الرجوع الشمال فيه درفة');
  eq(r.doors, 2, 'الإجمالي درفتين بس');
}

// ===== ٢٨) رسالة الغلط بتقول الضلع والقسم =====
{
  let msg = '';
  try {
    quickUnits({ shape: 'L', runs: [{ label: 'الضلع الطويل', upper: [{ w: 50, h: 70 }], lower: [] }, { label: 'الرجوع', upper: [{ w: 50 }], lower: [] }] });
  } catch (e) { msg = e.message; }
  ok(msg.includes('الرجوع'), 'الرسالة فيها اسم الضلع', msg);
  ok(msg.includes('فوق'), 'الرسالة فيها اسم القسم', msg);
}

// ===== ٢٩) التوافق القديم: rows من غير أضلاع لسه شغال =====
{
  const r = quickUnits({ shape: 'L', rows: [{ w: 50, h: 70 }] });
  eq(r.runs.length, 1, 'ضلع واحد');
  eq(r.runs[0].lengthCm, 47.5, 'طول الضلع من عرض الدرفة');
  ok(!r.runs[0].label, 'من غير اسم ضلع');
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
