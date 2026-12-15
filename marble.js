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
