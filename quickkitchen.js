// مطبخ سريع: قايمة درف (عرض × ارتفاع لكل درفة)، أو الطول ÷ عرض الدرفة كاختيار تاني.
//
// أرقام مينا (ديسمبر ٢٠٢٦) — مؤكدة من الورشة:
//   القايم = ارتفاع الدرفة، والعارضة = عرض الدرفة
//   الزجاج = الدرفة − ٠٫٥ سم (عرض وارتفاع)
//   التكلفة = مساحة الدرف × سعر المتر المربع (شامل كل حاجة)
//   ولو دخل بالطول: بيتخصم القطاع ٢٫٥ سم من العرض الكلي الأول (كلام مينا: «القطاع بتاعي ٢ سم ونص،
//   بخصم في العرض للدرف»)، وبعدين عدد الدرف = تقريب العرض بعد الخصم ÷ عرض الدرفة للأعلى،
//   وعرض الدرفة الفعلي = العرض بعد الخصم ÷ عدد الدرف، والقايم = الارتفاع − ٢.

export const QUICK_KITCHEN_SOURCE = 'workshop';
export const QUICK_KITCHEN_LABEL = 'مؤكد من الورشة — ديسمبر ٢٠٢٦';
export const WIDTH_DEDUCTION_CM = 2.5; // القطاع بيتخصم من العرض الكلي قبل التقسيم
export const HEIGHT_DEDUCTION_CM = 2; // ارتفاع الدرفة = الارتفاع − ٢
export const GLASS_GAP_CM = 0.5;
export const DEFAULT_KITCHEN_PER_M2 = 5500;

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
  let areaM2 = 0;
  const pieces = rows.map((row) => {
    const glassW = r2(row.w - GLASS_GAP_CM);
    const glassH = r2(row.h - GLASS_GAP_CM);
    jambMm += Math.round(row.h * 10) * 2;
    railMm += Math.round(row.w * 10) * 2;
    glassM2 += (glassW * glassH) / 10000;
    areaM2 += (row.w * row.h) / 10000;
    return {
      w: row.w, h: row.h,
      jambMm: Math.round(row.h * 10), jambCount: 2,
      railMm: Math.round(row.w * 10), railCount: 2,
      glassWMm: Math.round(glassW * 10), glassHMm: Math.round(glassH * 10), glassCount: 1
    };
  });
  const price = toNumber(input.pricePerM2);
  const pricePerM2 = price > 0 ? price : null;
  return {
    mode: 'doors',
    doors: rows.length,
    pieces,
    totals: {
      doors: rows.length,
      jambM: r2(jambMm / 1000),
      railM: r2(railMm / 1000),
      glassM2: r2(glassM2),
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
  const glassW = r2(actualDoorW - GLASS_GAP_CM);
  const glassH = r2(doorH - GLASS_GAP_CM);
  if (actualDoorW < 20) throw new Error(`عرض الدرفة طلع ${actualDoorW} سم — أقل من ٢٠ سم`);
  const areaM2 = (lengthCm * heightCm) / 10000;
  const price = toNumber(input.pricePerM2);
  const pricePerM2 = price > 0 ? price : null;
  return {
    mode: 'run',
    lengthCm, doorWidthCm, heightCm, extras, extrasTotal, usableCm,
    widthDeductionCm: WIDTH_DEDUCTION_CM, widthAfterDeductionCm, heightDeductionCm: HEIGHT_DEDUCTION_CM,
    doors, doorW: actualDoorW, doorH, glassW, glassH,
    areaM2: r2(areaM2),
    pieces: {
      jambMm: Math.round(doorH * 10), jambCount: doors * 2,
      railMm: Math.round(actualDoorW * 10), railCount: doors * 2,
      glassWMm: Math.round(glassW * 10), glassHMm: Math.round(glassH * 10), glassCount: doors
    },
    totals: {
      doors,
      jambM: r2((doors * 2 * doorH) / 100),
      railM: r2((doors * 2 * actualDoorW) / 100),
      glassM2: r2((doors * glassW * glassH) / 10000),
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
  const groups = [];
  for (const [key, label] of [['upper', 'فوق'], ['lower', 'تحت']]) {
    const text = String(input[key + 'Text'] == null ? '' : input[key + 'Text']);
    if (!text.trim()) continue;
    const g = quickDoors({ doorsText: text, pricePerM2: input.pricePerM2 });
    groups.push({ key, label, ...g });
  }
  if (!groups.length) throw new Error('اكتب درفة واحدة على الأقل — فوق أو تحت');

  const totals = { doors: 0, jambM: 0, railM: 0, glassM2: 0, areaM2: 0 };
  let rawArea = 0;
  for (const g of groups) {
    totals.doors += g.totals.doors;
    totals.jambM = r2(totals.jambM + g.totals.jambM);
    totals.railM = r2(totals.railM + g.totals.railM);
    totals.glassM2 = r2(totals.glassM2 + g.totals.glassM2);
    for (const p of g.pieces) rawArea += (p.w * p.h) / 10000;
  }
  totals.areaM2 = r2(rawArea);
  const cost = pricePerM2 ? r2(rawArea * pricePerM2) : null;
  return {
    mode: 'kitchen',
    shape, shapeLabel: shapeLabel(shape),
    groups, totals,
    pricePerM2, cost,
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
      lines.push(`• درفة ${p.w}×${p.h}: قايم ${p.jambMm} مم ×${p.jambCount} · عارضة ${p.railMm} مم ×${p.railCount} · زجاج ${p.glassWMm}×${p.glassHMm} مم ×${p.glassCount}`);
    }
  } else if (r.mode === 'run') {
    lines.push(`الطول ${r.lengthCm} سم · الارتفاع ${r.heightCm} سم · عرض الدرفة المطلوب ${r.doorWidthCm} سم`);
    if (r.extrasTotal) lines.push(`وحدات زيادة في الوسط: ${r.extras.join(' + ')} = ${r.extrasTotal} سم`);
    lines.push(`خصم القطاع ${r.widthDeductionCm} سم من العرض ← ${r.widthAfterDeductionCm} سم`);
    lines.push(`عدد الدرف: ${r.doors} · عرض الدرفة الفعلي: ${r.doorW} سم`);
    lines.push(`القايم: ${r.pieces.jambMm} مم × ${r.pieces.jambCount}`);
    lines.push(`العارضة: ${r.pieces.railMm} مم × ${r.pieces.railCount}`);
    lines.push(`الزجاج: ${r.pieces.glassWMm} × ${r.pieces.glassHMm} مم × ${r.pieces.glassCount}`);
  } else if (r.mode === 'kitchen') {
    lines.push(`شكل المطبخ: ${r.shapeLabel} · عدد الدرف: ${r.totals.doors}`);
    for (const g of r.groups) {
      lines.push('');
      lines.push(`${g.label}:`);
      for (const p of g.pieces) {
        lines.push(`• درفة ${p.w}×${p.h}: قايم ${p.jambMm} مم ×${p.jambCount} · عارضة ${p.railMm} مم ×${p.railCount} · زجاج ${p.glassWMm}×${p.glassHMm} مم ×${p.glassCount}`);
      }
      lines.push(`${g.label} — إجمالي القايم ${g.totals.jambM} م · العارضة ${g.totals.railM} م · الزجاج ${g.totals.glassM2} م²`);
    }
  }
  lines.push('');
  lines.push(`إجمالي القايم ${r.totals.jambM} م · العارضة ${r.totals.railM} م · الزجاج ${r.totals.glassM2} م²`);
  lines.push(`المساحة ${r.totals.areaM2} م²`);
  if (r.cost != null) lines.push(`التكلفة: ${r.totals.areaM2} م² × ${egp(r.pricePerM2)} = ${egp(r.cost)}`);
  return lines.join('\n');
}

export const quickRunText = quickText;
export const quickKitchenText = quickText;
