// عمر السعر وسجل تغييره: السوق متغير، فكل رقم سعر لازم يقول هو من إمتى.
//
// القواعد اللي الملف ده بيحميها:
// ١. كل سعر ليه «آخر تحديث» بتاريخه.
// ٢. عدّى عليه ٣٠ يوم = «قديم — راجعه»، مش سعر حالي.
// ٣. كل تغيير سعر بيتسجل: القديم، الجديد، التاريخ، والمصدر. مفيش تغيير صامت.
// ٤. تغيير السعر ما بيلمسش فاتورة أو عرض سعر أو ربح قديم — القديم بأرقامه وقت ما اتعمل.

// ===== قراءة الأرقام اللي المستخدم بيكتبها =====
// الشاشة كلها عربي، والقيمة اللي بتوصل من الفورم ممكن تكون أرقام عربية (٤٢٠٠)
// أو فيها فاصل عشري عربي (٫). Number('٤٢٠٠') بيرجع NaN، وده اللي كان بيخلي
// أي سعر بيتكتب في الإعدادات يتسجل صفر. الدالة دي بترجّع الرقم لاتيني قبل الحساب.
const AR_DIGITS = /[\u0660-\u0669]/g;
const FA_DIGITS = /[\u06F0-\u06F9]/g;
export function toLatinDigits(v) {
  if (v == null) return '';
  return String(v)
    .replace(AR_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(FA_DIGITS, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\u066B/g, '.')   // الفاصل العشري العربي
    .replace(/\u066C/g, '')    // فاصل الآلاف العربي
    .replace(/,/g, '')          // فاصل الآلاف اللاتيني
    .replace(/\u060C/g, '')
    .replace(/\u2212/g, '-');  // علامة السالب
}
/** رقم من قيمة فورم: فاضي = NaN (عشان `|| 0` تفضل شغالة زي ما هي). */
export function num(v) {
  const s = toLatinDigits(v).replace(/\s+/g, '').trim();
  if (s === '') return NaN;
  const n = Number(s);
  return Number.isNaN(n) ? NaN : n;
}

export const PRICE_TTL_DAYS = 30;
export const HISTORY_LIMIT = 300;

const DAY = 24 * 60 * 60 * 1000;

/** عدد الأيام بين تاريخين (ISO أو Date). بيرجع null لو التاريخ مش صالح. */
export function daysBetween(fromISO, toISO) {
  const a = new Date(fromISO), b = new Date(toISO);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
  return Math.floor((b.getTime() - a.getTime()) / DAY);
}

/** حالة السعر: {days, stale, never} — «never» يعني مفيش تاريخ أصلًا. */
export function priceAge(meta, todayISO) {
  const at = meta && meta.at;
  if (!at) return { days: null, stale: true, never: true };
  const d = daysBetween(at, todayISO);
  if (d == null) return { days: null, stale: true, never: true };
  return { days: d, stale: d >= PRICE_TTL_DAYS, never: false };
}

/** بصمة سعر: {value, at, source, sourceUrl, estimated} */
export function priceMetaOf(settings, key) {
  const meta = ((settings || {}).priceMeta || {})[key];
  return meta && typeof meta === 'object' ? meta : null;
}

/** بنسجل التغيير قبل ما نطبّقه: القديم والجديد والتاريخ والمصدر. */
export function changeEntry({ key, from, to, at, source, sourceUrl, estimated }) {
  return {
    key: String(key || ''),
    from: from == null || from === '' ? null : Number(from),
    to: to == null || to === '' ? null : Number(to),
    at: at || new Date().toISOString(),
    source: String(source || '').trim(),
    sourceUrl: String(sourceUrl || '').trim(),
    estimated: !!estimated
  };
}

/** السجل بيتحدث في مكانه: الأحدث الأول، وبحد أقصى HISTORY_LIMIT. */
export function pushHistory(history, entry) {
  const list = Array.isArray(history) ? history.slice() : [];
  if (!entry) return list;
  list.unshift(entry);
  return list.slice(0, HISTORY_LIMIT);
}

/**
 * بيطبّق سعر جديد على الإعدادات: بيسجل التغيير لو الرقم اتغيّر فعلًا،
 * وبيحدّث «آخر تحديث». بيرجع {settings, entry} — entry = null لو مفيش تغيير.
 */
/** قيمة مفتاح زي 'pricing.salePerM2' من الإعدادات. */
export function valueAtKey(settings, key) {
  let cur = settings || {};
  for (const part of String(key || '').split('.')) {
    if (cur == null || typeof cur !== 'object') return null;
    cur = cur[part];
  }
  return cur == null || cur === '' ? null : Number(cur);
}

export function applyPrice(settings, { key, value, at, source, sourceUrl, estimated, today }) {
  const s = { ...(settings || {}) };
  const now = at || new Date().toISOString();
  const prevMeta = priceMetaOf(s, key);
  // لو مفيش سجل قديم، القديم هو القيمة الحالية في الإعدادات (مش «من غير تاريخ»)
  const from = prevMeta ? Number(prevMeta.value) : valueAtKey(s, key);
  const to = value === '' || value == null ? null : Number(value);
  const hadMeta = !!priceMetaOf(s, key);
  // مفيش تغيير حقيقي = مفيش سطر في السجل (تسجيل نفس السعر مش تغيير)
  const changed = from == null ? true : String(from) !== String(to);
  s.priceMeta = { ...(s.priceMeta || {}) };
  s.priceMeta[key] = { value: to, at: now, source: String(source || '').trim(), sourceUrl: String(sourceUrl || '').trim(), estimated: !!estimated };
  if (!changed) return { settings: s, entry: null };
  const entry = changeEntry({ key, from: from, to, at: now, source, sourceUrl, estimated });
  s.priceHistory = pushHistory(s.priceHistory, entry);
  void today;
  return { settings: s, entry };
}

/** آخر تغييرات سعر لمفتاح معيّن (أو للكل) — للعرض في شاشة الأسعار. */
export function historyFor(settings, key = null, limit = 20) {
  const list = ((settings || {}).priceHistory || []).filter((e) => e && (key == null || e.key === key));
  return list.slice(0, limit);
}

/** سعر من فورم: فاضي أو صفر = مش متسجل (null) — الصفر مش سعر. */
export function priceOrNull(v) {
  const n = num(v);
  return n > 0 ? n : null;
}
/** قيمة خانة السعر في الشاشة: مش متسجل = خانة فاضية، مش «٠». */
export function priceFieldValue(v) {
  const n = Number(v);
  return n > 0 ? n : '';
}

/** قيمة خانة رقمية: أرقام لاتينية دايمًا — المتصفح بيرفض الأرقام العربية في type=number ويسيب الخانة فاضية. */
export function numInput(v) {
  const s = toLatinDigits(v).replace(/\s+/g, '');
  if (s === '') return '';
  const n = Number(s);
  return Number.isFinite(n) ? n : '';
}
