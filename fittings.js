// تفاصيل حشو الضلفة وركوبها على القائم — خاصة بالمطابخ.
// مفيش جدول منشور للمطبخ عند أي مصنّع، فكل رقم هنا «عرف ورش» بيتسجل مرة واحدة في نوع الشغل
// وبيتعدّل من الشاشة. الحساب بيقرا الأرقام دي، ومفيش رقم محفور في الكود.
//
//   infillOuterMm : حشو الضلفة الخارجي — سُمك الإطار حوالين الحشو. الحشو = الضلفة − ٢ × الرقم.
//   infillInnerMm : الحشو الداخلي (الباكته) — الخلوص اللي بين الضلفتين لما يقفلوا.
//   shelfMm       : حشو الرف — سُمك لوح الرف.
//   floorMm       : حشو الأرضية — سُمك قاع الوحدة.
//   leafOnPostMm  : ركوب الضلفة على القائم — قد إيه الضلفة بتغطي القائم من كل ناحية.
//   hingeCupMm    : قطر كوب المفصلة (لرسم مكان المفصلة، مش بيدخل في القص).

const r1 = (n) => Math.round(n * 10) / 10;
const num = (v) => (v == null || v === '' ? null : Number(v));

export const FITTING_FIELDS = [
  { key: 'infillOuterMm', name: 'حشو الضلفة الخارجي', unit: 'مم' },
  { key: 'infillInnerMm', name: 'الحشو الداخلي (باكته)', unit: 'مم' },
  { key: 'shelfMm', name: 'حشو الرف', unit: 'مم' },
  { key: 'floorMm', name: 'حشو الأرضية', unit: 'مم' },
  { key: 'leafOnPostMm', name: 'ركوب الضلفة على القائم', unit: 'مم' },
  { key: 'hingeCupMm', name: 'كوب المفصلة', unit: 'مم' }
];

/** تفاصيل المطبخ من نوع الشغل (settings.systems.kitchen.fittings) أو الافتراضي. */
export function fittingsOf(settings = {}, type = 'kitchen') {
  const def = ((settings.systems || {})[type] || {});
  const f = def.fittings || {};
  return {
    ...f,
    source: f.source || 'practice',
    sourceLabel: f.sourceLabel || 'عرف ورش — مفيش جدول منشور للمطبخ'
  };
}

/**
 * مقاسات الحشو وركوب الضلفة لوحدة مطبخ.
 * @param {object} unit {widthCm, heightCm, leaves, count}
 * @param {object} leaf {wCm, hCm} مقاس الضلفة المحسوب من التخصيم
 * @returns {{leafW, leafH, panelW, panelH, openingW, gapMm, notes, missing}}
 */
export function kitchenFittings(settings, unit, leaf, type = 'kitchen') {
  const f = fittingsOf(settings, type);
  const missing = [];
  const need = (k) => {
    const v = num(f[k]);
    if (v == null || v <= 0) { missing.push(FITTING_FIELDS.find((x) => x.key === k).name); return null; }
    return v;
  };
  const outer = need('infillOuterMm');
  const inner = need('infillInnerMm');
  const onPost = need('leafOnPostMm');
  const leafW = leaf && leaf.wCm > 0 ? leaf.wCm : null;
  const leafH = leaf && leaf.hCm > 0 ? leaf.hCm : null;
  const notes = [];

  const panelW = leafW != null && outer != null ? r1(leafW - (2 * outer) / 10) : null;
  const panelH = leafH != null && outer != null ? r1(leafH - (2 * outer) / 10) : null;
  // عرض الفتحة اللي الضلفة بتغطيها: الضلفة ناقص ركوبها على القائم من الناحية اللي بتقفل عليها
  const openingW = leafW != null && onPost != null ? r1(leafW - onPost / 10) : null;
  const gapMm = inner != null ? inner : null;

  if (panelW != null && panelW <= 0) notes.push('الحشو أكبر من الضلفة — راجع حشو الضلفة الخارجي');
  if (openingW != null && openingW <= 0) notes.push('ركوب الضلفة على القائم أكبر من عرض الضلفة');
  if (gapMm != null && gapMm > 10) notes.push(`خلوص ${gapMm} مم بين الضلفتين كبير — بيتحسب على عرض الوحدة`);

  return {
    leafW, leafH, panelW, panelH, openingW, gapMm,
    shelfMm: num(f.shelfMm), floorMm: num(f.floorMm), hingeCupMm: num(f.hingeCupMm),
    source: f.source, sourceLabel: f.sourceLabel,
    missing, notes
  };
}
