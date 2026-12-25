// كتالوج الرخام: الورشة بتسجّل النوع واللون، وبيظهر في خانة الرخامة في التصميم.
// مفيش سعر هنا خالص — الأسعار مكانها تقرير المواد، والرخامة بتتسجل بالاسم واللون بس.

const HEX = /^#[0-9a-f]{6}$/i;

export function marbleList(settings) {
  const map = (settings || {}).marble;
  if (!map || typeof map !== 'object') return [];
  return Object.entries(map)
    .map(([key, m]) => ({ key, name: String((m && m.name) || '').trim(), hex: HEX.test(String((m && m.hex) || '')) ? String(m.hex).toLowerCase() : '' }))
    .filter((m) => m.name);
}

export function marbleKeyOf(name) {
  return String(name || '').trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}-]/gu, '').slice(0, 60);
}

/** إضافة نوع رخام: بيرجع {ok, settings, key, error}. مفيش تكرار بالاسم. */
export function addMarble(settings, { name = '', hex = '', pricePerM = null } = {}) {
  const clean = String(name).trim();
  if (!clean) return { ok: false, code: 'need-name' };
  const list = marbleList(settings);
  if (list.some((m) => m.name === clean)) return { ok: false, code: 'duplicate' };
  const key = marbleKeyOf(clean) || `marble-${list.length + 1}`;
  const next = { ...(settings || {}) };
  const price = Number(pricePerM);
  next.marble = { ...(next.marble || {}), [key]: { name: clean, hex: HEX.test(String(hex)) ? String(hex).toLowerCase() : '', pricePerM: price > 0 ? price : null } };
  return { ok: true, settings: next, key };
}

export function removeMarble(settings, key) {
  const next = { ...(settings || {}) };
  const map = { ...(next.marble || {}) };
  delete map[key];
  next.marble = map;
  return next;
}

/** هل التشطيب المحفوظ على وحدة بيشاور على رخامة اتشالت من الكتالوج؟ */
export function marbleKnown(settings, key) {
  if (!key) return true;
  return !!(settings && settings.marble && settings.marble[key]);
}

/** الوحدة من دور أرضي (بتشيل رخامة) ولا معلقة/عالية؟ */
function isBaseTier(unit) {
  if (unit.tier) return unit.tier === 'base';
  return true;
}

/** أمتار الرخامة = عرض كل وحدة مطبخ أرضية × عددها. مصدر واحد للحصر والتقرير. */
export function marbleMetres(units = [], systems = {}) {
  let m = 0;
  for (const u of units || []) {
    const count = Number(u.count) || 1;
    if (!isBaseTier(u)) continue;
    if (!/kitchen|fridge_base|washer_base|stove_base|dispenser_base/.test(String(u.system || ''))) continue;
    m += ((Number(u.widthCm) || 0) / 100) * count;
  }
  return Math.round(m * 100) / 100;
}

/** سعر متر الرخامة المسجّل لنوع معيّن — null يعني مش متسجل (مش صفر). */
export function marblePrice(settings, key) {
  const rec = key && settings && settings.marble ? settings.marble[key] : null;
  const v = rec ? Number(rec.pricePerM) : NaN;
  return v > 0 ? v : null;
}

/** تسجيل سعر المتر لنوع رخام — بيرجّع إعدادات جديدة. */
export function setMarblePrice(settings, key, price) {
  const next = { ...(settings || {}) };
  const map = { ...(next.marble || {}) };
  if (!map[key]) return next;
  const v = Number(price);
  map[key] = { ...map[key], pricePerM: v > 0 ? v : null };
  next.marble = map;
  return next;
}

// ===== مواصفات الرخامة: السمك والحرف والظهر وفتحات الحوض والبوتاجاز =====
// كلها بتتحسب في الحصر والتكلفة — مش شكل على الشاشة.

export const MARBLE_DEFAULTS = {
  thicknessCm: 4,      // سمك الرخامة
  edge: 'straight',    // straight مستقيم · bevel مشطوف · bullnose مدوّر
  backsplashCm: 0,     // ارتفاع الظهر لو الورشة مفعّلاه (٠ = مفيش) — الافتراضي بيتحط في الإعدادات
  splashHeightCm: 10,  // ارتفاع الظهر الافتراضي (قيمة مبدئية في الإعدادات، مش مخفية)
  splashDepthCm: 2     // سُمك بلاطة الظهر — مش داخل حساب المساحة
};

export const MARBLE_EDGES = [
  { key: 'straight', name: 'مستقيم' },
  { key: 'bevel', name: 'مشطوف' },
  { key: 'bullnose', name: 'مدوّر' }
];

const n = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** مواصفات الرخامة من إعدادات الورشة مع الافتراضيات. */
export function marbleSpec(settings = {}) {
  const m = (settings && settings.marbleSpec) || {};
  return {
    thicknessCm: n(m.thicknessCm, MARBLE_DEFAULTS.thicknessCm) || MARBLE_DEFAULTS.thicknessCm,
    edge: MARBLE_EDGES.some((e) => e.key === m.edge) ? m.edge : MARBLE_DEFAULTS.edge,
    backsplashCm: Math.max(0, n(m.backsplashCm, MARBLE_DEFAULTS.backsplashCm)),
    splashHeightCm: Math.max(0, n(m.splashHeightCm, MARBLE_DEFAULTS.splashHeightCm)),
    splashDepthCm: n(m.splashDepthCm, MARBLE_DEFAULTS.splashDepthCm) || MARBLE_DEFAULTS.splashDepthCm
  };
}

/** الوحدات اللي بتاخد فتحة في الرخامة: حوض أو بوتاجاز. */
export function marbleCutouts(units = []) {
  const out = [];
  for (const u of units || []) {
    const kind = String(u.kind || u.system || '');
    const count = Number(u.count) || 1;
    if (/sink|حوض/i.test(kind)) out.push({ type: 'sink', unitId: u.id, widthCm: n(u.widthCm), count });
    if (/hob|stove|بوتاجاز|مسطح/i.test(kind)) out.push({ type: 'hob', unitId: u.id, widthCm: n(u.widthCm), count });
  }
  return out;
}

/**
 * حصر الرخامة كامل: الأمتار (سطح + ظهر) والفتحات.
 * بيستخدم نفس قاعدة marbleMetres للسطح، وبيزوّد الظهر لو مفعّل.
 */
export function marbleTakeoff(units = [], settings = {}) {
  const spec = marbleSpec(settings);
  const topM = marbleMetres(units, (settings || {}).systems || {});
  // الظهر بيتحسب لوحدات المطبخ بس — الدولاب مش بياخد ظهر رخامة
  const baseUnits = (units || []).filter((u) => isBaseTier(u)
    && /kitchen|fridge_base|washer_base|stove_base|dispenser_base/.test(String(u.system || 'kitchen')));
  const runCm = baseUnits.reduce((a, u) => a + (n(u.widthCm) * (Number(u.count) || 1)), 0);
  // الظهر: مساحة = طول الوحدات × ارتفاع الظهر. قبل كده كان الطول نفسه بيتضاف تاني،
  // فسطح ٣ م وظهر ١٠ سم كانوا بيطلعوا ٦ م (نفس الطول مرتين) وبسعر ١,٢٠٠ ج/م = ٧,٢٠٠ ج.
  // سعر المتر للظهر بياخد عمقه (splashDepthCm) زي ما الورشة بتقصه، والارتفاع بيتعرض في الورقة.
  // الظهر بيتسعّر بالمتر المسطح: طول الوحدات × ارتفاع الظهر (backsplashCm،
  // وsplashHeightCm هو الافتراضي اللي شاشة الإعدادات بتقترحه)،
  // زي السطح بالظبط. splashDepthCm سُمك البلاطة ومش داخل الحساب.
  const heightCm = Number(spec.backsplashCm) > 0 ? Number(spec.backsplashCm) : 0;
  const splashM2 = heightCm > 0 ? Math.round((runCm / 100) * (heightCm / 100) * 100) / 100 : 0;
  const splashM = splashM2;
  const totalM = Math.round((topM + splashM) * 100) / 100;
  const cutouts = marbleCutouts(units);
  return {
    spec, topM, splashM, splashM2, totalM, cutouts,
    cutoutCount: cutouts.reduce((a, c) => a + c.count, 0),
    // مساحة السطح بالمتر المربع (للتقدير) — العرض × العمق القياسي
    areaM2: Math.round((topM * 0.6) * 100) / 100
  };
}
