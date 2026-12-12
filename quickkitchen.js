// مطبخ سريع: إدخال سطر واحد لكل ضلع، والقطع والقايمة تطلع على أرقام الورشة المؤكدة.
//
// أرقام مينا (ديسمبر ٢٠٢٦) — مؤكدة من الورشة، مش تقدير:
//   الضلفة = مقاس الوحدة − ٢ سم (عرض وارتفاع)
//   الضلف = ٢ للوحدة ٧٥ فأكبر، و١ لما دون كده
//   لو ضلفتين: (العرض − ٢) ÷ ٢ لكل ضلفة
//   الزجاج = الضلفة − ٠٫٥ سم
//   القايم = ارتفاع الضلفة، والعارضة = عرض الضلفة
//   التكلفة = مجموع (عرض الوحدة × ارتفاعها) × سعر المتر المربع
//
// كل الأرقام بالسنتيمتر هنا، والقطع بتطلع بالمليمتر للورشة.

export const QUICK_KITCHEN_SOURCE = 'workshop';
export const QUICK_KITCHEN_LABEL = 'مؤكد من الورشة — ديسمبر ٢٠٢٦';
export const DOOR_GAP_CM = 2;        // الضلفة = الوحدة − ٢ سم
export const GLASS_GAP_CM = 0.5;     // الزجاج = الضلفة − ٠٫٥ سم
export const DOUBLE_DOOR_FROM_CM = 75;

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** أرقام عربية أو لاتينية → رقم. */
export function toNumber(text) {
  const s = String(text == null ? '' : text)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\u066B/g, '.')
    .replace(/[\u066C\u060C,]/g, ' ')
    .trim();
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** «50 75، 75 70» → [50, 75, 75, 70] — أي فاصل (مسافة أو فاصلة) بيفصل. */
export function parseWidths(text) {
  return String(text == null ? '' : text)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\u066B/g, '.')
    .split(/[\s,،;]+/)
    .map((t) => toNumber(t))
    .filter((n) => n != null && n > 0);
}

/** عدد ضلف الوحدة على أرقام الورشة. */
export function doorCount(widthCm) {
  return Number(widthCm) >= DOUBLE_DOOR_FROM_CM ? 2 : 1;
}

/**
 * وحدة مطبخ واحدة: عرض وارتفاع بالسنتيمتر.
 * بترجع الضلفة والزجاج والقطع بالمليمتر، ومساحة الوحدة.
 */
export function quickUnit(widthCm, heightCm, opts = {}) {
  const W = Number(widthCm);
  const H = Number(heightCm);
  if (!(W > 0) || !(H > 0)) throw new Error('العرض والارتفاع لازم يكونوا أكبر من صفر');
  const doors = doorCount(W);
  const doorW = r2((W - DOOR_GAP_CM) / doors);
  const doorH = r2(H - DOOR_GAP_CM);
  if (doorW < 20) throw new Error(`الوحدة ${W} سم: الضلفة تطلع ${doorW} سم — أقل من ٢٠ سم`);
  const glassW = r2(doorW - GLASS_GAP_CM);
  const glassH = r2(doorH - GLASS_GAP_CM);
  const pieces = [
    { role: 'قايم', lengthMm: Math.round(doorH * 10), count: 2 * doors },
    { role: 'عارضة', lengthMm: Math.round(doorW * 10), count: 2 * doors }
  ];
  const glassPieces = [
    { role: 'زجاج', widthMm: Math.round(glassW * 10), heightMm: Math.round(glassH * 10), count: doors }
  ];
  return {
    widthCm: W, heightCm: H, level: opts.level || '', doors, doorW, doorH, glassW, glassH,
    areaM2: r2((W * H) / 10000),
    areaRaw: (W * H) / 10000,
    pieces, glassPieces
  };
}

/**
 * ضلع كامل: عروض + ارتفاع + علوي/سفلي.
 * بيرجع الوحدات والإجماليات (أمتار القطاع، مساحة الزجاج، المساحة الكلية).
 */
export function quickLeg(widthsText, heightCm, opts = {}) {
  const widths = parseWidths(widthsText);
  const units = widths.map((w) => quickUnit(w, heightCm, opts));
  return { level: opts.level || '', heightCm: Number(heightCm), widths, units, totals: totalsOf(units) };
}

function totalsOf(units) {
  let jambMm = 0;
  let railMm = 0;
  let glassM2 = 0;
  let areaM2 = 0;
  let doors = 0;
  for (const u of units) {
    areaM2 += u.areaRaw != null ? u.areaRaw : u.areaM2;
    doors += u.doors;
    for (const p of u.pieces) {
      if (p.role === 'قايم') jambMm += p.lengthMm * p.count;
      if (p.role === 'عارضة') railMm += p.lengthMm * p.count;
    }
    for (const g of u.glassPieces) glassM2 += (g.widthMm * g.heightMm / 1e6) * g.count;
  }
  return {
    units: units.length,
    doors,
    areaM2: r2(areaM2),
    areaRaw: areaM2,
    jambM: r2(jambMm / 1000),
    railM: r2(railMm / 1000),
    glassM2: r2(glassM2)
  };
}

/**
 * الشكل كله: الضلع الطويل + الضلع الراجع (اختياري).
 * pricePerM2 = سعر المتر المربع للورشة (شامل كل حاجة) — من الإعدادات.
 */
export function quickKitchen(input = {}) {
  const legs = [];
  const warnings = [];
  const main = quickLeg(input.widths || '', input.heightCm, { level: input.level || 'علوي' });
  if (main.units.length) legs.push(main);
  const secondText = input.secondWidths != null ? String(input.secondWidths).trim() : '';
  if (secondText) {
    const second = quickLeg(secondText, input.secondHeightCm != null && input.secondHeightCm !== '' ? input.secondHeightCm : input.heightCm, { level: input.secondLevel || input.level || 'علوي' });
    if (second.units.length) legs.push(second);
  }
  const totals = { units: 0, doors: 0, areaM2: 0, areaRaw: 0, jambM: 0, railM: 0, glassM2: 0 };
  let areaRaw = 0;
  for (const leg of legs) {
    areaRaw += Number(leg.totals.areaRaw != null ? leg.totals.areaRaw : leg.totals.areaM2) || 0;
    for (const k of Object.keys(totals)) {
      if (k === 'areaRaw' || k === 'areaM2') continue;
      totals[k] = r2(totals[k] + leg.totals[k]);
    }
  }
  // المساحة للعرض تتقرا من الخام بعد الجمع، عشان التقريب ما يتراكمش
  totals.areaRaw = areaRaw;
  totals.areaM2 = r2(areaRaw);
  const pricePerM2 = Number(input.pricePerM2) > 0 ? Number(input.pricePerM2) : null;
  // التكلفة على المساحة الخام مش المقرّبة، عشان الفرق ما يتراكمش
  const cost = pricePerM2 ? r2(totals.areaRaw * pricePerM2) : null;
  if (!pricePerM2) warnings.push('سعر المتر المربع مش متسجل — التكلفة مش محسوبة.');
  if (!legs.length) warnings.push('اكتب عرض وحدة واحدة على الأقل.');
  return { legs, totals, pricePerM2, cost, warnings };
}

/** نص جاهز للواتساب: القطع والتكلفة في سطور قصيرة. */
export function quickKitchenText(result, opts = {}) {
  const egp = (n) => `${Math.round(Number(n) || 0).toLocaleString('en-US')} ج`;
  const lines = [];
  lines.push(opts.title || 'مطبخ سريع — قايمة القطع');
  for (const leg of result.legs) {
    lines.push('');
    lines.push(`${leg.level} — ارتفاع ${leg.heightCm} سم (${leg.units.length} وحدة)`);
    for (const u of leg.units) {
      const glass = u.glassPieces[0];
      lines.push(`• ${u.widthCm}×${u.heightCm}: ${u.doors} ضلفة ${u.doorW}×${u.doorH} سم · قايم ${Math.round(u.doorH * 10)} مم ×${2 * u.doors} · عارضة ${Math.round(u.doorW * 10)} مم ×${2 * u.doors} · زجاج ${glass.widthMm}×${glass.heightMm} مم ×${glass.count}`);
    }
    lines.push(`  إجمالي الضلع: قايم ${leg.totals.jambM} م · عارضة ${leg.totals.railM} م · زجاج ${leg.totals.glassM2} م² · مساحة ${leg.totals.areaM2} م²`);
  }
  lines.push('');
  lines.push(`الإجمالي: ${result.totals.units} وحدة · ${result.totals.doors} ضلفة · مساحة ${result.totals.areaM2} م²`);
  lines.push(`قطاع: قايم ${result.totals.jambM} م · عارضة ${result.totals.railM} م · زجاج ${result.totals.glassM2} م²`);
  if (result.cost != null) lines.push(`التكلفة: ${result.totals.areaM2} م² × ${egp(result.pricePerM2)} = ${egp(result.cost)}`);
  return lines.join('\n');
}
