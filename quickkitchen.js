// مطبخ سريع: قايمة درف (عرض × ارتفاع لكل درفة)، أو الطول ÷ عرض الدرفة كاختيار تاني.
//
// أرقام مينا (ديسمبر ٢٠٢٦) — مؤكدة من الورشة:
//   القايم = ارتفاع الدرفة، والعارضة = عرض الدرفة
//   الزجاج = الدرفة − ٠٫٥ سم (عرض وارتفاع)
//   الكلادينج ٢ مم = الدرفة − ٢ مم (عرض وارتفاع) — مثال: درفة ٤٨×٦٨ سم ← كلادينج ٤٧٨×٦٧٨ مم
//   التكلفة = مساحة الدرف × سعر المتر المربع (شامل كل حاجة)
//   ولو دخل بالطول: بيتخصم القطاع ٢٫٥ سم من العرض الكلي الأول (كلام مينا: «القطاع بتاعي ٢ سم ونص،
//   بخصم في العرض للدرف»)، وبعدين عدد الدرف = تقريب العرض بعد الخصم ÷ عرض الدرفة للأعلى،
//   وعرض الدرفة الفعلي = العرض بعد الخصم ÷ عدد الدرف، والقايم = الارتفاع − ٢.

export const QUICK_KITCHEN_SOURCE = 'workshop';
export const QUICK_KITCHEN_LABEL = 'مؤكد من الورشة — ديسمبر ٢٠٢٦';
export const WIDTH_DEDUCTION_CM = 2.5; // القطاع بيتخصم من العرض الكلي قبل التقسيم
export const HEIGHT_DEDUCTION_CM = 2; // ارتفاع الدرفة = الارتفاع − ٢
export const GLASS_GAP_CM = 0.5;
export const CLADDING_GAP_CM = 0.2; // ٢ مم
export const FILLS = [
  { key: 'glass', label: 'زجاج' },
  { key: 'cladding', label: 'كلادينج ٢ مم' },
  { key: 'both', label: 'زجاج وكلادينج' }
];
export const fillOf = (input = {}) => (FILLS.some((f) => f.key === input.fill) ? input.fill : 'glass');
export const fillLabel = (key) => (FILLS.find((f) => f.key === key) || FILLS[0]).label;
// مفيش سعر متر افتراضي: الورشة اللي ما سجلتش سعر بتشوف «مش متسجل» مش رقم من الكود
export const DEFAULT_KITCHEN_PER_M2 = null;

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** أرقام عربية أو لاتينية → رقم. */
export function toNumber(text) {
  const s = String(text == null ? '' : text)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\u066B/g, '.')
    .replace(/[\u066C,\u060C]/g, '')
    .trim();
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** «50 75، 70» → [50, 75, 70]. */
export function parseWidths(text) {
  return String(text == null ? '' : text)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\u066B/g, '.')
    .split(/[\s,،;]+/)
    .map((t) => toNumber(t))
    .filter((n) => n != null && n > 0);
}

/**
 * قايمة درف: كل سطر «عرض ارتفاع». عدد الدرف = عدد السطور.
 * بيرجع القطع والإجماليات والتكلفة.
 */
export function quickDoors(input = {}) {
  const fill = fillOf(input);
  const wantsGlass = fill === 'glass' || fill === 'both';
  const wantsClad = fill === 'cladding' || fill === 'both';
  const text = String(input.doorsText == null ? '' : input.doorsText);
  const rows = text.split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const nums = String(line)
        .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
        .replace(/\u066B/g, '.')
        .split(/[\s,،;×xX*]+/)
        .map((t) => toNumber(t))
        .filter((n) => n != null && n > 0);
      if (nums.length < 2) throw new Error(`السطر ${i + 1}: اكتب العرض والارتفاع`);
      const [w, h] = nums;
      if (w < 20 || h < 20) throw new Error(`السطر ${i + 1}: الدرفة ${w}×${h} — أصغر من ٢٠ سم`);
      return { w, h };
    });
  if (!rows.length) throw new Error('اكتب درفة واحدة على الأقل (عرض وارتفاع)');

  let jambMm = 0;
  let railMm = 0;
  let glassM2 = 0;
  let cladM2 = 0;
  let areaM2 = 0;
  const pieces = rows.map((row) => {
    const glassW = r2(row.w - GLASS_GAP_CM);
    const glassH = r2(row.h - GLASS_GAP_CM);
    const cladW = r2(row.w - CLADDING_GAP_CM);
    const cladH = r2(row.h - CLADDING_GAP_CM);
    jambMm += Math.round(row.h * 10) * 2;
    railMm += Math.round(row.w * 10) * 2;
    areaM2 += (row.w * row.h) / 10000;
    const p = {
      w: row.w, h: row.h,
      jambMm: Math.round(row.h * 10), jambCount: 2,
      railMm: Math.round(row.w * 10), railCount: 2
    };
    if (wantsGlass) {
      glassM2 += (glassW * glassH) / 10000;
      p.glassWMm = Math.round(glassW * 10); p.glassHMm = Math.round(glassH * 10); p.glassCount = 1;
    }
    if (wantsClad) {
      cladM2 += (cladW * cladH) / 10000;
      p.cladWMm = Math.round(cladW * 10); p.cladHMm = Math.round(cladH * 10); p.cladCount = 1;
    }
    return p;
  });
  const price = toNumber(input.pricePerM2);
  const pricePerM2 = price > 0 ? price : null;
  return {
    mode: 'doors',
    fill, fillLabel: fillLabel(fill),
    doors: rows.length,
    pieces,
    totals: {
      doors: rows.length,
      jambM: r2(jambMm / 1000),
      railM: r2(railMm / 1000),
      glassM2: r2(glassM2),
      cladM2: r2(cladM2),
      areaM2: r2(areaM2)
    },
    pricePerM2,
    cost: pricePerM2 ? r2(areaM2 * pricePerM2) : null,
    warnings: pricePerM2 ? [] : ['سعر المتر المربع مش متسجل — التكلفة مش محسوبة.']
  };
}

/** الاختيار التاني: الطول + عرض الدرفة المطلوب + الارتفاع (+ وحدات زيادة في الوسط). */
export function quickRun(input = {}) {
  const lengthCm = toNumber(input.lengthCm);
  const doorWidthCm = toNumber(input.doorWidthCm);
  const heightCm = toNumber(input.heightCm);
  const extras = Array.isArray(input.extras) ? input.extras.map(Number).filter((n) => n > 0) : parseWidths(input.extrasText || '');
  if (!(lengthCm > 0)) throw new Error('اكتب الطول');
  if (!(doorWidthCm > 0)) throw new Error('اكتب عرض الدرفة المطلوب');
  if (!(heightCm > 0)) throw new Error('اكتب الارتفاع');
  const extrasTotal = r2(extras.reduce((a, b) => a + b, 0));
  if (extrasTotal >= lengthCm) throw new Error('الوحدات الزيادة أكبر من الطول');
  const usableCm = r2(lengthCm - extrasTotal);
  const widthAfterDeductionCm = r2(usableCm - WIDTH_DEDUCTION_CM);
  if (widthAfterDeductionCm <= 0) throw new Error('الطول أقل من خصم القطاع');
  const doors = Math.max(1, Math.ceil(widthAfterDeductionCm / doorWidthCm - 1e-9));
  const actualDoorW = r2(widthAfterDeductionCm / doors);
  const doorH = r2(heightCm - HEIGHT_DEDUCTION_CM);
  const fill = fillOf(input);
  const wantsGlass = fill === 'glass' || fill === 'both';
  const wantsClad = fill === 'cladding' || fill === 'both';
  const glassW = r2(actualDoorW - GLASS_GAP_CM);
  const glassH = r2(doorH - GLASS_GAP_CM);
  const cladW = r2(actualDoorW - CLADDING_GAP_CM);
  const cladH = r2(doorH - CLADDING_GAP_CM);
  if (actualDoorW < 20) throw new Error(`عرض الدرفة طلع ${actualDoorW} سم — أقل من ٢٠ سم`);
  const areaM2 = (lengthCm * heightCm) / 10000;
  const price = toNumber(input.pricePerM2);
  const pricePerM2 = price > 0 ? price : null;
  const runPieces = {
    jambMm: Math.round(doorH * 10), jambCount: doors * 2,
    railMm: Math.round(actualDoorW * 10), railCount: doors * 2
  };
  if (wantsGlass) { runPieces.glassWMm = Math.round(glassW * 10); runPieces.glassHMm = Math.round(glassH * 10); runPieces.glassCount = doors; }
  if (wantsClad) { runPieces.cladWMm = Math.round(cladW * 10); runPieces.cladHMm = Math.round(cladH * 10); runPieces.cladCount = doors; }
  return {
    mode: 'run',
    fill, fillLabel: fillLabel(fill),
    lengthCm, doorWidthCm, heightCm, extras, extrasTotal, usableCm,
    widthDeductionCm: WIDTH_DEDUCTION_CM, widthAfterDeductionCm, heightDeductionCm: HEIGHT_DEDUCTION_CM,
    doors, doorW: actualDoorW, doorH, glassW, glassH,
    areaM2: r2(areaM2),
    pieces: runPieces,
    totals: {
      doors,
      jambM: r2((doors * 2 * doorH) / 100),
      railM: r2((doors * 2 * actualDoorW) / 100),
      glassM2: wantsGlass ? r2((doors * glassW * glassH) / 10000) : 0,
      cladM2: wantsClad ? r2((doors * cladW * cladH) / 10000) : 0,
      areaM2: r2(areaM2)
    },
    pricePerM2,
    cost: pricePerM2 ? r2(areaM2 * pricePerM2) : null,
    warnings: pricePerM2 ? [] : ['سعر المتر المربع مش متسجل — التكلفة مش محسوبة.']
  };
}

export const KITCHEN_SHAPES = [
  { key: 'straight', label: 'مستقيم' },
  { key: 'L', label: 'L' },
  { key: 'U', label: 'U' }
];
export const shapeLabel = (key) => (KITCHEN_SHAPES.find((x) => x.key === key) || KITCHEN_SHAPES[0]).label;

/**
 * مطبخ كامل: شكل المطبخ + مجموعة درف «فوق» + مجموعة درف «تحت» + سعر المتر.
 * كل مجموعة بتتحسب لوحدها، والتكلفة = مجموع مساحات الدرف (فوق وتحت) × سعر المتر.
 */
export function quickKitchen(input = {}) {
  const shape = KITCHEN_SHAPES.some((x) => x.key === input.shape) ? input.shape : 'straight';
  const price = toNumber(input.pricePerM2);
  const pricePerM2 = price > 0 ? price : null;
  const fill = fillOf(input);
  const groups = [];
  for (const [key, label] of [['upper', 'فوق'], ['lower', 'تحت']]) {
    const text = String(input[key + 'Text'] == null ? '' : input[key + 'Text']);
    if (!text.trim()) continue;
    const g = quickDoors({ doorsText: text, pricePerM2: input.pricePerM2, fill });
    groups.push({ key, label, ...g });
  }
  if (!groups.length) throw new Error('اكتب درفة واحدة على الأقل — فوق أو تحت');

  const totals = { doors: 0, jambM: 0, railM: 0, glassM2: 0, cladM2: 0, areaM2: 0 };
  let rawArea = 0;
  for (const g of groups) {
    totals.doors += g.totals.doors;
    totals.jambM = r2(totals.jambM + g.totals.jambM);
    totals.railM = r2(totals.railM + g.totals.railM);
    totals.glassM2 = r2(totals.glassM2 + g.totals.glassM2);
    totals.cladM2 = r2(totals.cladM2 + (g.totals.cladM2 || 0));
    for (const p of g.pieces) rawArea += (p.w * p.h) / 10000;
  }
  totals.areaM2 = r2(rawArea);
  const cost = pricePerM2 ? r2(rawArea * pricePerM2) : null;
  return {
    mode: 'kitchen',
    fill, fillLabel: fillLabel(fill),
    shape, shapeLabel: shapeLabel(shape),
    groups, totals,
    pricePerM2, cost,
    warnings: pricePerM2 ? [] : ['سعر المتر المربع مش متسجل — التكلفة مش محسوبة.']
  };
}

const fillPart = (p) => {
  const parts = [];
  if (p.glassCount) parts.push(`زجاج ${p.glassWMm}×${p.glassHMm} مم ×${p.glassCount}`);
  if (p.cladCount) parts.push(`كلادينج ${p.cladWMm}×${p.cladHMm} مم ×${p.cladCount}`);
  return parts.length ? ' · ' + parts.join(' · ') : '';
};
const fillTotals = (t) => {
  const parts = [];
  if (t.glassM2) parts.push(` · الزجاج ${t.glassM2} م²`);
  if (t.cladM2) parts.push(` · الكلادينج ${t.cladM2} م²`);
  return parts.join('');
};

/**
 * الإدخال البسيط: سطر لكل وحدة (عرض وارتفاع)، والبرنامج يطلع الدرف والقطع.
 * القواعد المؤكدة من الورشة:
 *   عدد الدرف في الوحدة = ٢ لو العرض ٧٥ سم أو أكتر، وغير كده درفة واحدة.
 *   عرض الدرفة = (عرض الوحدة − ٢٫٥) ÷ عدد الدرف، وارتفاع الدرفة = الارتفاع − ٢.
 *   القايم = ارتفاع الدرفة، العارضة = عرض الدرفة،
 *   الزجاج = الدرفة − ٠٫٥ سم، الكلادينج ٢ مم = الدرفة − ٠٫٢ سم.
 *   التكلفة = مجموع مساحات الدرف × سعر المتر المربع.
 */
export const TWO_DOOR_MIN_CM = 75;

/**
 * يحسب مجموعة درف واحدة (قسم فوق أو تحت) ويرجّع صفوفها وقطعها وإجمالياتها.
 * السطور الفاضية بتتجاهل، والسطر الناقص بيطلّع رسالة فيها رقمه.
 */
function computeSection(section, sectionIndex, fill) {
  const wantsGlass = fill === 'glass' || fill === 'both';
  const wantsClad = fill === 'cladding' || fill === 'both';
  const rowsIn = Array.isArray(section.rows) ? section.rows : [];
  const rows = [];
  let jambMm = 0;
  let railMm = 0;
  let glassM2 = 0;
  let cladM2 = 0;
  let doorArea = 0;
  let unitArea = 0;
  let doorIndex = 0;
  let filled = 0;
  rowsIn.forEach((row, i) => {
    const rawW = row && row.w != null ? String(row.w).trim() : '';
    const rawH = row && row.h != null ? String(row.h).trim() : '';
    if (!rawW && !rawH) return; // سطر فاضي — مش غلط
    filled += 1;
    const label = section.label ? `${section.label} — السطر ${i + 1}` : `السطر ${i + 1}`;
    const w = toNumber(rawW);
    const h = toNumber(rawH);
    if (!(w > 0) || !(h > 0)) throw new Error(`${label}: اكتب العرض والارتفاع`);
    if (w < 20 || h < 20) throw new Error(`${label}: المقاس ${w}×${h} — أصغر من ٢٠ سم`);
    const doors = w >= TWO_DOOR_MIN_CM ? 2 : 1;
    const doorW = r2((w - WIDTH_DEDUCTION_CM) / doors);
    const doorH = r2(h - HEIGHT_DEDUCTION_CM);
    if (doorW < 20) throw new Error(`${label}: عرض الدرفة طلع ${doorW} سم — أقل من ٢٠ سم`);
    const glassW = r2(doorW - GLASS_GAP_CM);
    const glassH = r2(doorH - GLASS_GAP_CM);
    const cladW = r2(doorW - CLADDING_GAP_CM);
    const cladH = r2(doorH - CLADDING_GAP_CM);
    const pieces = [];
    for (let d = 0; d < doors; d++) {
      doorIndex += 1;
      const piece = {
        index: doorIndex, row: i + 1, of: doors, doorW, doorH,
        jambMm: Math.round(doorH * 10), jambCount: 2,
        railMm: Math.round(doorW * 10), railCount: 2
      };
      if (wantsGlass) { piece.glassWMm = Math.round(glassW * 10); piece.glassHMm = Math.round(glassH * 10); piece.glassCount = 1; }
      if (wantsClad) { piece.cladWMm = Math.round(cladW * 10); piece.cladHMm = Math.round(cladH * 10); piece.cladCount = 1; }
      pieces.push(piece);
      jambMm += piece.jambMm * 2;
      railMm += piece.railMm * 2;
      doorArea += (doorW * doorH) / 10000;
      if (wantsGlass) glassM2 += (glassW * glassH) / 10000;
      if (wantsClad) cladM2 += (cladW * cladH) / 10000;
    }
    unitArea += (w * h) / 10000;
    rows.push({ w, h, doors, doorW, doorH, pieces, index: i + 1 });
  });
  return {
    key: section.key || `s${sectionIndex}`,
    label: section.label || '',
    rows,
    doors: rows.reduce((a, r) => a + r.doors, 0),
    totals: {
      doors: rows.reduce((a, r) => a + r.doors, 0),
      jambM: r2(jambMm / 1000),
      railM: r2(railMm / 1000),
      glassM2: r2(glassM2),
      cladM2: r2(cladM2),
      areaM2: r2(doorArea),
      unitAreaM2: r2(unitArea)
    },
    filled
  };
}

/** أضلاع المطبخ حسب الشكل: مستقيم ضلع واحد، L ضلعين، U تلاتة. */
export const SHAPE_RUNS = {
  straight: ['الضلع'],
  L: ['الضلع الطويل', 'الرجوع'],
  U: ['الضلع', 'الرجوع اليمين', 'الرجوع الشمال']
};
export const runsOfShape = (key) => (SHAPE_RUNS[key] || SHAPE_RUNS.straight)
  .map((label, i) => ({ key: `run${i + 1}`, label }));
export const runCountOfShape = (key) => runsOfShape(key).length;

/** جمع إجماليات مجموعة أقسام. */
function sumSectionTotals(sections) {
  const totals = { doors: 0, jambM: 0, railM: 0, glassM2: 0, cladM2: 0, areaM2: 0, unitAreaM2: 0 };
  for (const s of sections) {
    totals.doors += s.totals.doors;
    totals.jambM = r2(totals.jambM + s.totals.jambM);
    totals.railM = r2(totals.railM + s.totals.railM);
    totals.glassM2 = r2(totals.glassM2 + s.totals.glassM2);
    totals.cladM2 = r2(totals.cladM2 + s.totals.cladM2);
    totals.areaM2 = r2(totals.areaM2 + s.totals.areaM2);
    totals.unitAreaM2 = r2(totals.unitAreaM2 + (s.totals.unitAreaM2 || 0));
  }
  return totals;
}

/** مساحة الدرف الصافية (عرض الدرفة × ارتفاعها) — عليها التكلفة، من غير تقريب. */
function doorAreaRaw(sections) {
  let area = 0;
  for (const s of sections) for (const row of s.rows) for (const p of row.pieces) area += (p.doorW * p.doorH) / 10000;
  return area;
}

/** طول الضلع = مجموع عروض درف أوسع شريط فيه (فوق أو تحت). */
function runLengthCm(sections) {
  const sums = sections.map((s) => s.rows.reduce((a, row) => a + row.pieces.reduce((x, p) => x + p.doorW, 0), 0));
  return r2(sums.length ? Math.max(...sums) : 0);
}

/**
 * الإدخال البسيط: شكل المطبخ (مستقيم / L / U) وكل ضلع فيه قسم «فوق» وقسم «تحت»،
 * وكل قسم سطر لكل وحدة (عرض وارتفاع).
 * القواعد المؤكدة من الورشة:
 *   عدد الدرف في الوحدة = ٢ لو العرض ٧٥ سم أو أكتر، وغير كده درفة واحدة.
 *   عرض الدرفة = (عرض الوحدة − ٢٫٥) ÷ عدد الدرف، وارتفاع الدرفة = الارتفاع − ٢.
 *   القايم = ارتفاع الدرفة، العارضة = عرض الدرفة،
 *   الزجاج = الدرفة − ٠٫٥ سم، الكلادينج ٢ مم = الدرفة − ٠٫٢ سم.
 *   التكلفة = مجموع مساحات الدرف × سعر المتر المربع.
 * ضلع من غير درف بيتجاهل ومش بيطلّع غلط.
 */
export function quickUnits(input = {}) {
  const fill = fillOf(input);
  const shapeKey = KITCHEN_SHAPES.some((x) => x.key === input.shape) ? input.shape : 'straight';
  const shapeRuns = runsOfShape(shapeKey);
  const sectionsOf = (run) => (Array.isArray(run && run.sections) && run.sections.length
    ? run.sections
    : [
      { key: 'upper', label: 'فوق', rows: (run && (run.upper || run.upperRows)) || [] },
      { key: 'lower', label: 'تحت', rows: (run && (run.lower || run.lowerRows)) || [] }
    ]);

  let runsIn;
  if (Array.isArray(input.runs) && input.runs.length) {
    runsIn = input.runs.map((run, i) => ({
      key: (run && run.key) || (shapeRuns[i] || shapeRuns[0]).key,
      label: String((run && run.label) || (shapeRuns[i] || {}).label || '').trim(),
      sections: sectionsOf(run)
    }));
  } else {
    const sections = Array.isArray(input.sections) && input.sections.length
      ? input.sections
      : [{ key: 'all', label: '', rows: Array.isArray(input.rows) ? input.rows : [] }];
    runsIn = [{ key: shapeRuns[0].key, label: '', sections }];
  }

  const multi = runsIn.length > 1;
  const runs = runsIn.map((run, ri) => {
    const suffix = multi && run.label ? ` — ${run.label}` : '';
    const sections = run.sections.map((sec, si) => {
      const base = String((sec && sec.label) || '').trim();
      return computeSection({ ...sec, label: base ? base + suffix : base }, si, fill);
    });
    const totals = sumSectionTotals(sections);
    return {
      key: run.key,
      label: run.label,
      sections,
      totals,
      doors: totals.doors,
      lengthCm: runLengthCm(sections),
      areaM2: r2(doorAreaRaw(sections)),
      empty: sections.every((s) => !s.filled)
    };
  });

  const filledRows = runs.reduce((a, run) => a + run.sections.reduce((x, s) => x + s.filled, 0), 0);
  if (!filledRows) throw new Error('اكتب مقاس درفة واحدة على الأقل');

  const sections = runs.flatMap((run) => run.sections);
  const totals = sumSectionTotals(sections);
  const doorArea = doorAreaRaw(sections);
  const price = toNumber(input.pricePerM2);
  const pricePerM2 = price > 0 ? price : null;
  return {
    mode: 'simple',
    fill, fillLabel: fillLabel(fill),
    shape: shapeKey, shapeLabel: shapeLabel(shapeKey),
    runs, sections,
    rows: sections[0] ? sections[0].rows : [],
    doors: totals.doors,
    totals,
    pricePerM2,
    cost: pricePerM2 ? r2(doorArea * pricePerM2) : null,
    warnings: pricePerM2 ? [] : ['سعر المتر المربع مش متسجل — التكلفة مش محسوبة.']
  };
}

/** نص جاهز للواتساب لأي وضع. */
export function quickText(r, opts = {}) {
  if (!r) return '';
  const egp = (n) => `${Math.round(Number(n) || 0).toLocaleString('en-US')} ج`;
  const lines = [opts.title || 'مطبخ سريع — قايمة القطع', ''];
  if (r.mode === 'doors') {
    lines.push(`عدد الدرف: ${r.doors}`);
    for (const p of r.pieces) {
      lines.push(`• درفة ${p.w}×${p.h}: قايم ${p.jambMm} مم ×${p.jambCount} · عارضة ${p.railMm} مم ×${p.railCount}${fillPart(p)}`);
    }
  } else if (r.mode === 'run') {
    lines.push(`الطول ${r.lengthCm} سم · الارتفاع ${r.heightCm} سم · عرض الدرفة المطلوب ${r.doorWidthCm} سم`);
    if (r.extrasTotal) lines.push(`وحدات زيادة في الوسط: ${r.extras.join(' + ')} = ${r.extrasTotal} سم`);
    lines.push(`خصم القطاع ${r.widthDeductionCm} سم من العرض ← ${r.widthAfterDeductionCm} سم`);
    lines.push(`عدد الدرف: ${r.doors} · عرض الدرفة الفعلي: ${r.doorW} سم`);
    lines.push(`القايم: ${r.pieces.jambMm} مم × ${r.pieces.jambCount}`);
    lines.push(`العارضة: ${r.pieces.railMm} مم × ${r.pieces.railCount}`);
    if (r.pieces.glassCount) lines.push(`الزجاج: ${r.pieces.glassWMm} × ${r.pieces.glassHMm} مم × ${r.pieces.glassCount}`);
    if (r.pieces.cladCount) lines.push(`الكلادينج: ${r.pieces.cladWMm} × ${r.pieces.cladHMm} مم × ${r.pieces.cladCount}`);
  } else if (r.mode === 'kitchen') {
    lines.push(`شكل المطبخ: ${r.shapeLabel} · عدد الدرف: ${r.totals.doors}`);
    for (const g of r.groups) {
      lines.push('');
      lines.push(`${g.label}:`);
      for (const p of g.pieces) {
        lines.push(`• درفة ${p.w}×${p.h}: قايم ${p.jambMm} مم ×${p.jambCount} · عارضة ${p.railMm} مم ×${p.railCount}${fillPart(p)}`);
      }
      lines.push(`${g.label} — إجمالي القايم ${g.totals.jambM} م · العارضة ${g.totals.railM} م${fillTotals(g.totals)}`);
    }
  }
  lines.push('');
  lines.push(`إجمالي القايم ${r.totals.jambM} م · العارضة ${r.totals.railM} م${fillTotals(r.totals)}`);
  lines.push(`المساحة ${r.totals.areaM2} م²`);
  if (r.cost != null) lines.push(`التكلفة: ${r.totals.areaM2} م² × ${egp(r.pricePerM2)} = ${egp(r.cost)}`);
  return lines.join('\n');
}

export const quickRunText = quickText;
export const quickKitchenText = quickText;

/**
 * وحدات أمر الشغل من شاشة المطبخ البسيطة: كل سطر (وحدة) بيبقى وحدة في الأمر بنفس العرض
 * والارتفاع وعدد درفها. درف فوق ← دور حيطة، ودرف تحت ← دور أرضي.
 * السطور الفاضية مش بتتحول، والأمر بياخد نسخته من الأرقام وقت التحويل.
 */
export function kitchenOrderSpecs(result = {}) {
  const out = [];
  const runs = Array.isArray(result.runs) ? result.runs : [];
  for (const run of runs) {
    for (const sec of run.sections || []) {
      const tier = sec.key === 'upper' ? 'wall_low' : 'base';
      for (const row of sec.rows || []) {
        if (!(row.w > 0) || !(row.h > 0)) continue;
        out.push({ w: row.w, h: row.h, doors: row.doors || 1, tier, section: sec.key, run: run.label || '' });
      }
    }
  }
  return out;
}
