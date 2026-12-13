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
export function addMarble(settings, { name = '', hex = '' } = {}) {
  const clean = String(name).trim();
  if (!clean) return { ok: false, code: 'need-name' };
  const list = marbleList(settings);
  if (list.some((m) => m.name === clean)) return { ok: false, code: 'duplicate' };
  const key = marbleKeyOf(clean) || `marble-${list.length + 1}`;
  const next = { ...(settings || {}) };
  next.marble = { ...(next.marble || {}), [key]: { name: clean, hex: HEX.test(String(hex)) ? String(hex).toLowerCase() : '' } };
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
