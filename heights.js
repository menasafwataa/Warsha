// الارتفاع الأنسب: من ارتفاع السقف لارتفاع الوحدة.
//
// القاعدة المتعارف عليها في المطابخ: الوحدة الأرضية + الرخامة + المسافة بين
// السفلي والعلوي + الوحدة العلوية = ارتفاع السقف (مع هامش فوق العلوي).
// الأرقام دي قابلة للتعديل من إعدادات الورشة — مفيش رقم مخترع في الكود.

export const HEIGHT_DEFAULTS = {
  baseHCm: 85,        // ارتفاع الوحدة الأرضية
  marbleHCm: 4,       // الرخامة
  splashCm: 55,       // المسافة بين الرخامة وأول وحدة علوية
  wallHCm: 70,        // ارتفاع الوحدة العلوية
  topGapCm: 10,       // الهامش اللي فوق العلوي
  minGapCm: 45        // أقل مسافة مسموحة بين السفلي والعلوي
};

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r1 = (n) => Math.round(n * 10) / 10;

/**
 * الارتفاع الأنسب: بيدّي ارتفاع العلوي المناسب للسقف، وارتفاع الأرضية لو مطلوب.
 * لو السقف مش مستحمل الوحدة العلوية، بيرجعها null ويقول ليه.
 */
export function bestHeights(ceilingCm, settings = {}) {
  const cfg = { ...HEIGHT_DEFAULTS, ...((settings && settings.heights) || {}) };
  const ceil = num(ceilingCm);
  if (!(ceil > 0)) return { ok: false, reason: 'ارتفاع السقف لازم يكون أكبر من صفر' };
  const base = num(cfg.baseHCm, 85);
  const marble = num(cfg.marbleHCm, 4);
  const splash = num(cfg.splashCm, 55);
  const topGap = num(cfg.topGapCm, 10);
  const fixed = base + marble + splash + topGap;
  const wallFit = r1(ceil - fixed);
  const minGap = num(cfg.minGapCm, 45);
  if (wallFit <= 0) {
    return { ok: false, reason: 'السقف مش مستحمل وحدة علوية بارتفاع معقول', ceilingCm: ceil, baseHCm: base, wallHCm: null };
  }
  // الارتفاع الأنسب للعلوي: أقرب ارتفاع قياسي (٧٠ أو ٦٠) لو السقف يسمح
  const standard = [70, 60, 45];
  const wall = standard.find((h) => h <= wallFit) || r1(wallFit);
  // ارتفاع الأرضية المناسب: ٨٥ قياسي، وبيزيد لو السقف عالي (مطبخ مريح)
  const baseBest = ceil >= 260 ? r1(base + 5) : base;
  const gap = r1(ceil - topGap - wall - marble - baseBest);
  return {
    ok: true,
    ceilingCm: ceil,
    baseHCm: baseBest,
    marbleHCm: marble,
    wallHCm: wall,
    splashCm: gap,
    topGapCm: topGap,
    gapOk: gap >= minGap,
    totalCm: r1(baseBest + marble + gap + wall + topGap),
    note: gap >= minGap ? '' : `المسافة بين السفلي والعلوي ${gap} سم — أقل من ${minGap} سم`
  };
}
