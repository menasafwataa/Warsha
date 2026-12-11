// الألوان والإنهاءات كبيانات، مش نص حر: نفس القطاع بلون مختلف = صنف بسعر ومخزون مختلف.
// كل قطاع (نظام قطاعات) له قايمة إنهاءات، وكل إنهاء له سعر متره ومخزونه.
// مفيش سعر بيتخترع: الإنهاء اللي سعره مش متسجل بيفضل صفر ويطلع «السعر مش متسجل».

/** الألوان اللي بتتولد مع كل قطاع جديد — ألوان بس، من غير أي سعر. */
export const BUNDLED_FINISHES = [
  { key: 'white', name: 'أبيض', hex: '#f2f2f2' },
  { key: 'grey', name: 'رصاصي', hex: '#9aa3a8' },
  { key: 'black', name: 'أسود', hex: '#2b2b2b' },
  { key: 'wood', name: 'خشبي', hex: '#8b5a2b' },
  { key: 'gold', name: 'ذهبي', hex: '#c9a227' }
];

const clone = (v) => JSON.parse(JSON.stringify(v));

/** قايمة إنهاءات قطاع. لو القطاع لسه من غير قايمة، بنولّدها من الألوان الأساسية (بمن غير سعر). */
export function finishesOf(settings, profileKey) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  if (!p) return [];
  if (Array.isArray(p.finishes) && p.finishes.length) return p.finishes;
  return BUNDLED_FINISHES.map((f) => ({ ...f, pricePerM2: 0, stockM: 0 }));
}

/** بيتأكد إن كل قطاع عنده قايمة إنهاءات محفوظة (بيتندّه من الإعدادات وقت الفتح). */
export function ensureFinishes(settings) {
  let changed = false;
  for (const [key, p] of Object.entries((settings || {}).profileSystems || {})) {
    if (!Array.isArray(p.finishes) || !p.finishes.length) {
      p.finishes = BUNDLED_FINISHES.map((f) => ({ ...f, pricePerM2: 0, stockM: 0 }));
      changed = true;
    }
  }
  return changed;
}

/** إضافة إنهاء لقطاع. الاسم مطلوب، والباقي بيتسجل زي ما هو (صفر = مش متسجل). */
export function addFinish(settings, profileKey, { name, hex = '#cccccc', pricePerM2 = 0, stockM = 0 } = {}) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  if (!p) throw new Error('القطاع مش موجود');
  const clean = String(name || '').trim();
  if (!clean) throw new Error('اسم اللون مطلوب');
  if (!Array.isArray(p.finishes)) p.finishes = [];
  if (p.finishes.some((f) => f.name === clean)) throw new Error('اللون ده موجود في القطاع');
  const key = 'f-' + clean.replace(/\s+/g, '-') + '-' + Math.random().toString(36).slice(2, 6);
  p.finishes.push({ key, name: clean, hex, pricePerM2: Number(pricePerM2) || 0, stockM: Number(stockM) || 0 });
  return key;
}

/** تعديل إنهاء: سعر أو مخزون أو اسم أو لون. */
export function setFinish(settings, profileKey, finishKey, patch = {}) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  const f = p && (p.finishes || []).find((x) => x.key === finishKey);
  if (!f) throw new Error('اللون مش موجود');
  if (patch.name != null) {
    const clean = String(patch.name).trim();
    if (!clean) throw new Error('اسم اللون مطلوب');
    f.name = clean;
  }
  if (patch.hex != null) f.hex = patch.hex;
  if (patch.pricePerM2 != null) f.pricePerM2 = Number(patch.pricePerM2) || 0;
  if (patch.stockM != null) f.stockM = Number(patch.stockM) || 0;
  return f;
}

export function removeFinish(settings, profileKey, finishKey) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  if (!p || !Array.isArray(p.finishes)) return false;
  const before = p.finishes.length;
  p.finishes = p.finishes.filter((f) => f.key !== finishKey);
  return p.finishes.length !== before;
}

/** بيدور على إنهاء بالكود أو بالاسم (الأوامر القديمة محفوظة بالاسم). */
export function findFinish(settings, profileKey, nameOrKey) {
  const list = finishesOf(settings, profileKey);
  const q = String(nameOrKey || '').trim();
  if (!q) return null;
  return list.find((f) => f.key === q) || list.find((f) => f.name === q) || null;
}

/** سعر متر الإنهاء ده في القطاع ده — صفر/مفيش معناه مش متسجل، مش سعر. */
export function finishPrice(settings, profileKey, nameOrKey) {
  const f = findFinish(settings, profileKey, nameOrKey);
  const n = f ? Number(f.pricePerM2) : 0;
  return n > 0 ? n : null;
}

/** كارت اللون اللي بيتعرض في الشاشات: اسم + كود اللون + السعر لو متسجل. */
export function finishCards(settings, profileKey) {
  return finishesOf(settings, profileKey).map((f) => ({
    ...f, priceRegistered: Number(f.pricePerM2) > 0
  }));
}

export const finishCopy = clone;
