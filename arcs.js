// الأقواس والدورانات: طول القوس، نصف القطر، زوايا القص، هدر الدرفلة، وقيود الزجاج المنحني.
//
// المعادلات هندسة معروفة ومكتوبة، مفيش رقم مخترع:
//   من الوتر والارتفاع (فتحة مقوّسة بعرض W وارتفاع قوس H):
//       نصف القطر  r = (W²/4 + H²) / (2H)
//       الزاوية    θ = 2 · asin(W / (2r))        (بالراديان)
//       طول القوس  L = r · θ
//   ومن الزاوية مباشرة: L = r · θ   (θ بالراديان) — نفس قانون طول القوس.
//   المصدر: هندسة الدائرة القياسية (قانون طول القوس ووتر القطعة الدائرية).
//   https://en.wikipedia.org/wiki/Circular_segment — https://en.wikipedia.org/wiki/Arc_length
//
// زوايا القص: القطاع بيتقص نص الزاوية على كل طرف، عشان الطرفين يتقابلوا ويقفلوا القوس:
//   زاوية القص لكل طرف = (θ / عدد القطع في القوس) / 2
//
// هدر الدرفلة: الدرفلة بت elongated القطاع شوية، فالطول المطلوب = طول القوس + سماحية
// الدرفلة (نسبة أو مبلغ) + أطراف للربط. النسبة رقم في الإعدادات، ولو مش مسجلة البرنامج
// بيقول «مش متسجل» بدل ما يخترع رقم.
//
// قيود الزجاج المنحني (أقل/أكبر نصف قطر والسماكة) بتتسجل من كتالوج المورد في الإعدادات —
// البرنامج ما بيخترعش حدود. لو مش مسجلة، بيقول «الحدود مش متسجلة» ومبيديّش حكم.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;
const deg = (rad) => r2((rad * 180) / Math.PI);
const rad = (degrees) => (num(degrees) * Math.PI) / 180;

/** قوس من الوتر والارتفاع. W و H بنفس الوحدة (مم). */
export function arcFromChord(W, H) {
  const w = num(W);
  const h = num(H);
  if (!(w > 0) || !(h > 0)) return { ok: false, reason: 'العرض والارتفاع لازم يكونوا أكبر من صفر' };
  const r = (w * w / 4 + h * h) / (2 * h);
  const theta = 2 * Math.asin(Math.min(1, w / (2 * r)));
  const length = r * theta;
  return {
    ok: true,
    chordMm: w, riseMm: h,
    radiusMm: r2(r),
    angleRad: r2(theta),
    angleDeg: deg(theta),
    arcLengthMm: r2(length),
    halfAngleDeg: r2(deg(theta) / 2)
  };
}

/** قوس من نصف قطر وزاوية (بالدرجات). */
export function arcFromRadiusAngle(radiusMm, angleDeg) {
  const r = num(radiusMm);
  const a = num(angleDeg);
  if (!(r > 0) || !(a > 0)) return { ok: false, reason: 'نصف القطر والزاوية لازم يكونوا أكبر من صفر' };
  if (a >= 360) return { ok: false, reason: 'الزاوية لازم تكون أقل من ٣٦٠' };
  const theta = rad(a);
  return {
    ok: true,
    radiusMm: r2(r),
    angleDeg: r2(a),
    angleRad: r2(theta),
    arcLengthMm: r2(r * theta),
    chordMm: r2(2 * r * Math.sin(theta / 2)),
    riseMm: r2(r * (1 - Math.cos(theta / 2)))
  };
}

/**
 * زوايا القص لقطاع القوس.
 * pieces = عدد قطع القوس (ضلفتين، تلاتة...)، وكل قطعة بتتقص نص الزاوية على كل طرف.
 */
export function cutAnglesForArc(angleDegTotal, pieces = 1) {
  const a = num(angleDegTotal);
  const n = Math.max(1, num(pieces, 1));
  if (!(a > 0)) return { ok: false, reason: 'الزاوية مش معروفة' };
  const perPiece = a / n;
  return {
    ok: true,
    pieces: n,
    anglePerPieceDeg: r2(perPiece),
    cutEachEndDeg: r2(perPiece / 2),
    totalCutSum: r2(a)
  };
}

/**
 * الطول المطلوب من القطاع قبل الدرفلة.
 * rollingPct = نسبة استطالة/هدر الدرفلة ٪ (من الإعدادات)، endsMm = أطراف إضافية للربط.
 */
export function rollingLength(arcLengthMm, settings = {}) {
  const arc = num(arcLengthMm);
  if (!(arc > 0)) return { ok: false, reason: 'طول القوس مش معروف' };
  const cfg = settings.rolling || {};
  const pct = cfg.wastePct;
  const ends = num(cfg.endsMm, 0);
  const known = pct != null && pct !== '';
  const waste = known ? r2((arc * num(pct)) / 100) : null;
  return {
    ok: true,
    arcLengthMm: r2(arc),
    wastePct: known ? num(pct) : null,
    wasteMm: waste,
    endsMm: r2(ends),
    neededMm: waste != null ? r2(arc + waste + ends) : null,
    note: known ? '' : 'نسبة هدر الدرفلة مش متسجلة في الإعدادات — الطول المطلوب مش محسوب'
  };
}

/**
 * فحص الزجاج المنحني على حدود المورد.
 * limits = settings.curvedGlass = { minRadiusMm, maxRadiusMm, maxThicknessMm, minThicknessMm }
 */
export function checkCurvedGlass({ radiusMm, thicknessMm } = {}, settings = {}) {
  const lim = settings.curvedGlass || {};
  const r = num(radiusMm);
  const t = num(thicknessMm);
  const checks = [];
  let unknown = false;
  if (!(r > 0)) return { ok: false, unknown: true, checks: [], reason: 'نصف القطر مش معروف' };
  if (lim.minRadiusMm == null && lim.maxRadiusMm == null && lim.maxThicknessMm == null) {
    return { ok: null, unknown: true, checks: [], reason: 'حدود الزجاج المنحني مش متسجلة في الإعدادات' };
  }
  if (lim.minRadiusMm != null) checks.push({ rule: 'أقل نصف قطر', limit: num(lim.minRadiusMm), value: r, pass: r >= num(lim.minRadiusMm) });
  if (lim.maxRadiusMm != null) checks.push({ rule: 'أكبر نصف قطر', limit: num(lim.maxRadiusMm), value: r, pass: r <= num(lim.maxRadiusMm) });
  if (t > 0 && lim.minThicknessMm != null) checks.push({ rule: 'أقل سماكة', limit: num(lim.minThicknessMm), value: t, pass: t >= num(lim.minThicknessMm) });
  if (t > 0 && lim.maxThicknessMm != null) checks.push({ rule: 'أكبر سماكة', limit: num(lim.maxThicknessMm), value: t, pass: t <= num(lim.maxThicknessMm) });
  if (!checks.length) unknown = true;
  return {
    ok: checks.length ? checks.every((c) => c.pass) : null,
    unknown,
    checks,
    reason: checks.length ? '' : 'مفيش حد مسجل للسماكة'
  };
}

/** حساب كامل لفتحة مقوّسة: قوس + قص + طول قطاع + زجاج. */
export function archUnit({ W, H, pieces = 1, glassThicknessMm } = {}, settings = {}) {
  const arc = arcFromChord(W, H);
  if (!arc.ok) return arc;
  const cut = cutAnglesForArc(arc.angleDeg, pieces);
  const roll = rollingLength(arc.arcLengthMm, settings);
  const glass = checkCurvedGlass({ radiusMm: arc.radiusMm, thicknessMm: glassThicknessMm }, settings);
  return {
    ok: true,
    arc, cut, roll, glass,
    perPieceArcMm: r2(arc.arcLengthMm / Math.max(1, num(pieces, 1)))
  };
}

/**
 * أرقام «القطاع المطلوب» بالسنتيمتر للعرض.
 * الإجمالي = مجموع السطور المعروضة، مش تقريب تاني للمجموع — قبل كده كان الإجمالي
 * بيتقرّب لوحده، فممكن يطلع ٢٥٥ والسطور تجمع ٢٥٤، والرقم اللي على الشاشة مش بيتجمعش.
 */
export function rollDisplayCm(roll = {}) {
  const cm = (mm) => Math.round(num(mm) / 10);
  const arc = cm(roll.arcLengthMm);
  const waste = roll.wasteMm == null ? 0 : cm(roll.wasteMm);
  const ends = cm(roll.endsMm);
  return { arc, waste, ends, total: arc + waste + ends };
}
