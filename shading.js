// السلك البليسيه والتند الإيطالي: المقاسات، اتجاه الفتح، عدد الدرف، وتقرير الخامات.
//
// القاعدة: كل رقم محسوب من المقاس أو من إعداد الورشة — مفيش رقم مخترع.
// اللي مش معروف (نسبة هدر، عرض الباكية) بيبقى في الإعدادات وبيتعدّل.

export const PLEAT_DIRECTIONS = [
  { key: 'h', name: 'أفقي' },
  { key: 'v', name: 'رأسي' }
];

export const PLEAT_DEFAULTS = {
  pitchCm: 2.5,        // المسافة بين خطوط السلك
  cordPerLeaf: 2,      // عدد الحبال لكل درفة
  frameMm: 20          // هامش الإطار
};

export const AWNING_DEFAULTS = {
  bays: 3,             // عدد الباكيات على العرض
  sideMarginCm: 3,     // هامش كل ناحية للجلد
  leatherWastePct: 15, // هدر القص
  barLengthCm: 600     // طول عود الألومنيوم
};

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r1 = (n) => Math.round(n * 10) / 10;

/** إعدادات البليسيه من إعدادات الورشة. */
export function pleatSettings(settings = {}) {
  const p = (settings && settings.pleat) || {};
  return {
    pitchCm: num(p.pitchCm, PLEAT_DEFAULTS.pitchCm) || PLEAT_DEFAULTS.pitchCm,
    cordPerLeaf: Math.max(1, Math.round(num(p.cordPerLeaf, PLEAT_DEFAULTS.cordPerLeaf))),
    frameMm: num(p.frameMm, PLEAT_DEFAULTS.frameMm)
  };
}

/**
 * تقرير البليسيه: عدد الخطوط (من اتجاه الفتح)، طول السلك، الحبال، وألواح الإطار.
 * اتجاه أفقي = الخطوط بتتقاس على الارتفاع؛ رأسي = على العرض.
 */
export function pleatReport({ widthCm = 0, heightCm = 0, direction = 'h', leaves = 1 } = {}, settings = {}) {
  const cfg = pleatSettings(settings);
  const w = num(widthCm);
  const h = num(heightCm);
  const n = Math.max(1, Math.round(num(leaves, 1)));
  const span = direction === 'v' ? w : h;      // الاتجاه اللي الخطوط بتلف عليه
  const lines = span > 0 ? Math.max(1, Math.floor(span / cfg.pitchCm)) : 0;
  const leafWidth = n > 0 ? w / n : w;
  const frame = cfg.frameMm / 10;               // سم
  const cords = cfg.cordPerLeaf * n;
  return {
    lines,
    linesPerLeaf: lines,
    leafWidthCm: r1(leafWidth),
    leafHeightCm: r1(h),
    cords,
    cordLengthCm: r1(h * cords),
    frameLengthCm: r1(2 * (w + h) + 4 * frame),
    leaves: n,
    direction
  };
}

/** إعدادات التند. */
export function awningSettings(settings = {}) {
  const a = (settings && settings.awning) || {};
  return {
    bays: Math.max(1, Math.round(num(a.bays, AWNING_DEFAULTS.bays))),
    sideMarginCm: num(a.sideMarginCm, AWNING_DEFAULTS.sideMarginCm),
    leatherWastePct: num(a.leatherWastePct, AWNING_DEFAULTS.leatherWastePct),
    barLengthCm: num(a.barLengthCm, AWNING_DEFAULTS.barLengthCm) || AWNING_DEFAULTS.barLengthCm
  };
}

/**
 * تقرير التند: مقاس الجلد في كل باكية، إجمالي الجلد بالمتر، والأعواد.
 * مقاس الباكية = (العرض − هامش الناحيتين) ÷ عدد الباكيات.
 */
export function awningReport({ widthCm = 0, heightCm = 0, count = 1 } = {}, settings = {}) {
  const cfg = awningSettings(settings);
  const w = num(widthCm);
  const h = num(heightCm);
  const c = Math.max(1, Math.round(num(count, 1)));
  const bayCm = w > 0 ? r1(Math.max(0, (w - cfg.sideMarginCm * 2) / cfg.bays)) : 0;
  const leatherPerUnit = (bayCm * cfg.bays / 100) * (h / 100);     // م²
  const leatherM2 = r1(leatherPerUnit * c * (1 + cfg.leatherWastePct / 100));
  const leatherMetres = bayCm > 0 && h > 0 ? r1((bayCm / 100) * cfg.bays * c) : 0; // أمتار طول من الرول
  const linearCm = (w * 2 + h * 2) * c;                             // محيط الوحدة (أمامي + جوانب)
  const bars = linearCm > 0 ? Math.ceil(linearCm / cfg.barLengthCm) : 0;
  // تقرير القص: القطع اللي الهندسة بتحددها فعلًا
  const cuts = [];
  if (w > 0) cuts.push({ label: 'العود الأمامي', lengthCm: r1(w), count: c });
  if (h > 0) cuts.push({ label: 'الدراعات الجانبية', lengthCm: r1(h), count: c * 2 });
  if (bayCm > 0) cuts.push({ label: 'شرائح الباكيات', lengthCm: bayCm, count: c * cfg.bays });
  return {
    bayCm, bays: cfg.bays, leatherM2, leatherMetres, bars, cuts, count: c,
    leatherPerBayCm: bayCm
  };
}
