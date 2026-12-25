// الألوان والإنهاءات كبيانات، مش نص حر: نفس القطاع بلون مختلف = صنف بسعر ومخزون مختلف.
// كل قطاع (نظام قطاعات) له قايمة إنهاءات، وكل إنهاء له سعر متره ومخزونه.
// مفيش سعر بيتخترع: الإنهاء اللي سعره مش متسجل بيفضل صفر ويطلع «السعر مش متسجل».

/** الألوان اللي بتتولد مع كل قطاع جديد — ألوان بس، من غير أي سعر. */
export const BUNDLED_FINISHES = [
  { key: 'white', name: 'أبيض', hex: '#f2f2f2', kind: 'plain' },
  { key: 'grey', name: 'رصاصي', hex: '#9aa3a8', kind: 'plain' },
  { key: 'black', name: 'أسود', hex: '#2b2b2b', kind: 'plain' },
  { key: 'silver', name: 'فضي', hex: '#c3c7cb', kind: 'plain' },
  { key: 'beige', name: 'بيج', hex: '#d9cbb0', kind: 'plain' },
  { key: 'brown', name: 'بني', hex: '#6b4423', kind: 'special' },
  { key: 'wood', name: 'خشبي', hex: '#8b5a2b', kind: 'special' },
  { key: 'gold', name: 'ذهبي', hex: '#c9a227', kind: 'special' }
];

/** مرادفات الألوان: «رمادي» هو «رصاصي» نفسه — لون واحد مش لونين. */
export const COLOUR_ALIASES = { 'رمادي': 'رصاصي', 'رمادى': 'رصاصي', 'grey': 'رصاصي', 'gray': 'رصاصي' };
export function resolveColourName(name) {
  const clean = String(name || '').trim();
  return COLOUR_ALIASES[clean] || clean;
}

/** الألوان اللي بتتعرض في الاختيار: ألوان القطاع، ولو القطاع لسه مش متسجل أو من غير ألوان — الافتراضية. */
export function finishOptions(settings, profileKey) {
  const list = finishesOf(settings, profileKey);
  if (list.length) return list;
  return BUNDLED_FINISHES.map((f) => ({ ...f, pricePerM2: 0, stockM: 0 }));
}

/** اللون مش متسعر؟ بيظهر جنبه إنه محسوب بسعر القطاع، والشغل مايقفش. */
export function finishPriceNote(settings, profileKey, nameOrKey) {
  const list = finishOptions(settings, profileKey);
  const clean = resolveColourName(nameOrKey);
  const f = list.find((x) => x.name === clean || x.key === nameOrKey);
  if (!f) return null;
  if (finishPrice(settings, profileKey, f.name) > 0) return null;
  return 'اللون ده مش متسعر — محسوب بسعر القطاع';
}

/** الألوان السادة بتاخد سعر واحد للقطاع، والخاصة (خشبي/ذهبي...) ليها سعرها. */
export const PLAIN_NAMES = ['أبيض', 'أسود', 'رصاصي', 'فضي', 'أوف وايت'];
export const finishKind = (f) => (f && f.kind) || (PLAIN_NAMES.includes(String((f && f.name) || '').trim()) ? 'plain' : 'special');

const clone = (v) => JSON.parse(JSON.stringify(v));

/** قايمة إنهاءات قطاع. لو القطاع لسه من غير قايمة، بنولّدها من الألوان الأساسية (بمن غير سعر). */
export function finishesOf(settings, profileKey) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  if (!p) return [];
  if (Array.isArray(p.finishes) && p.finishes.length) return p.finishes;
  return BUNDLED_FINISHES.map((f) => ({ ...f, pricePerM2: 0, stockM: 0 }));
}

/** القايمة محفوظة فعليًا في القطاع (لو لسه مفيش، بنكتب الألوان الأساسية مرة واحدة). */
function persistList(settings, profileKey) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  if (!p) throw new Error('القطاع مش موجود');
  if (!Array.isArray(p.finishes) || !p.finishes.length) {
    p.finishes = BUNDLED_FINISHES.map((f) => ({ ...f, pricePerM2: 0, stockM: 0 }));
  }
  return p.finishes;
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
  const list = persistList(settings, profileKey);
  if (list.some((f) => f.name === clean)) throw new Error('اللون ده موجود في القطاع');
  const key = 'f-' + clean.replace(/\s+/g, '-') + '-' + Math.random().toString(36).slice(2, 6);
  list.push({ key, name: clean, hex, pricePerM2: Number(pricePerM2) || 0, stockM: Number(stockM) || 0, kind: 'special' });
  return key;
}

/** تعديل إنهاء: سعر أو مخزون أو اسم أو لون. */
export function setFinish(settings, profileKey, finishKey, patch = {}) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  if (!p) throw new Error('القطاع مش موجود');
  const f = persistList(settings, profileKey).find((x) => x.key === finishKey);
  if (!f) throw new Error('اللون مش موجود');
  if (patch.name != null) {
    const clean = String(patch.name).trim();
    if (!clean) throw new Error('اسم اللون مطلوب');
    f.name = clean;
  }
  if (patch.hex != null) f.hex = patch.hex;
  if (patch.pricePerM2 != null) f.pricePerM2 = Number(patch.pricePerM2) || 0;
  if (patch.stockM != null) f.stockM = Number(patch.stockM) || 0;
  // صورة اللون: معرّف صورة في مخزن الصور — فاضية معناها نشيلها
  if (patch.photoId != null) f.photoId = String(patch.photoId || '') || null;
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

// تطبيع اسم اللون: تشكيل وهمزات وى/ي وة/ه — «أبيـض» و«ابيض» لون واحد.
const normColour = (s) => String(s || '')
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[\u0623\u0625\u0622]/g, '\u0627')
  .replace(/\u0649/g, '\u064A')
  .replace(/\u0629/g, '\u0647')
  .replace(/\s+/g, ' ')
  .trim();
// سعر الألوان السادة بيغلب سعر اللون للتلاتة دول بس — نص شاشة الإعدادات نفسه.
// أي لون تاني: سعره المسجل هو اللي بيتطبق، وما يتلغيش في السكوت.
export const PLAIN_INHERIT = ['ابيض', 'اسود', 'رصاصي'];
export function inheritsPlainPrice(nameOrFinish) {
  const n = normColour(typeof nameOrFinish === 'string' ? nameOrFinish : (nameOrFinish && nameOrFinish.name));
  return PLAIN_INHERIT.includes(n);
}

/** سعر متر الإنهاء ده في القطاع ده — صفر/مفيش معناه مش متسجل، مش سعر. */
export function finishPrice(settings, profileKey, nameOrKey) {
  const f = findFinish(settings, profileKey, nameOrKey);
  if (!f) return null;
  const own = Number(f.pricePerM2);
  // الأبيض والأسود والرصاصي: سعر الألوان السادة هو السعر (ولو اللون نفسه مسجل رقم تاني)
  if (inheritsPlainPrice(f)) {
    const plain = Number((((settings || {}).profileSystems || {})[profileKey] || {}).plainPricePerM2);
    if (plain > 0) return plain;
  }
  if (own > 0) return own;
  return null;
}

/** سعر الألوان السادة للقطاع (للمتر) — صفر معناه مش متسجل. */
export function plainPrice(settings, profileKey) {
  const n = Number((((settings || {}).profileSystems || {})[profileKey] || {}).plainPricePerM2);
  return n > 0 ? n : null;
}

export function setPlainPrice(settings, profileKey, price) {
  const p = ((settings || {}).profileSystems || {})[profileKey];
  if (!p) throw new Error('القطاع مش موجود');
  p.plainPricePerM2 = Number(price) > 0 ? Number(price) : 0;
  return p.plainPricePerM2;
}

/** صورة اللون لو متسجلة (معرّفها في مخزن الصور)، وإلا null. */
export function finishPhotoId(settings, profileKey, nameOrKey) {
  const f = findFinish(settings, profileKey, nameOrKey);
  return f && f.photoId ? f.photoId : null;
}

/** كارت اللون اللي بيتعرض في الشاشات: اسم + كود اللون + السعر لو متسجل. */
export function finishCards(settings, profileKey) {
  return finishesOf(settings, profileKey).map((f) => ({
    ...f, kind: finishKind(f), priceRegistered: finishPrice(settings, profileKey, f.key) != null
  }));
}

export const finishCopy = clone;
