// أسعار الورشة: قايمة أسعار مينا نفسه، مكتوبة هنا كبيانات (سعر + وحدة + تاريخ).
//
// القاعدة: مفيش سعر بيتخترع. أي رقم في القايمة دي جاي من كلام مينا نفسه، ومصدره
// بيتسجل على القطاع باسم «أرقام الورشة» بدل «تقدير محسوب» أو «كتالوج منشور».
//
// الترحيل بيحصل وقت فتح البرنامج: أي قطاع في القايمة بيتحدّث سعره في السجلات الموجودة،
// والتغيير بيتسجل في settings.priceUpdates (بند لكل قطاع: من كام لكام، وأمتى) عشان
// يظهر في الشاشة — مفيش تعديل صامت. باقي الإعدادات والقطاعات مابتتلمسش.

export const WORKSHOP_PRICE_SOURCE = 'workshop';
export const WORKSHOP_PRICE_LABEL = 'أرقام الورشة';

// أسعار منشورة (من بحث أسعار معلنة) — بتتسجل بمصدرها وتاريخها، ومينا يعدّلها.
// مفيش سعر منشور لماركة بعينها، فمفيش فرق بين الماركات إلا لو المصدر نفسه فرّق.
export const PROVISIONAL_SOURCE = 'listed';
export const PROVISIONAL_LABEL = 'سعر معلن — ديسمبر ٢٠٢٦';
export const PUBLISHED_SOURCES = {
  kitchenPs: 'الدستور — ١٣ مايو ٢٠٢٦ (ألومنيوم مطابخ بي إس)',
  colours: 'سعر منشور — قطاعات ألوان'
};
export const PROVISIONAL_PRICES = {
  asOf: '2026-12-12',
  items: [
    { name: 'PS مطبخ ١٫٨ مم', unit: 'kg', price: 185, sourceName: PUBLISHED_SOURCES.kitchenPs },
    { name: 'تكنو', unit: 'kg', price: 210, sourceName: PUBLISHED_SOURCES.colours },
    { name: 'كاليبسو', unit: 'kg', price: 210, sourceName: PUBLISHED_SOURCES.colours },
    { name: 'السعد', unit: 'kg', price: 210, sourceName: PUBLISHED_SOURCES.colours },
    { name: 'Maxim', unit: 'kg', price: 210, sourceName: PUBLISHED_SOURCES.colours },
    { name: 'مكسم', unit: 'kg', price: 210, sourceName: PUBLISHED_SOURCES.colours }
  ]
};

// القايمة الفاضية دي مقصودة: الأرقام بتتحط هنا لما تيجي من مينا، مش من عندنا.
export const WORKSHOP_PRICES = {
  asOf: '',
  items: []
  // مثال الشكل (مش بيانات حقيقية):
  // { name: 'PS مطبخ ١٫٨ مم', unit: 'kg', price: 0, asOf: '2026-12-12' }
  // { key: 'mac_jumbo100', unit: 'm', price: 0, asOf: '2026-12-12' }
};

/** توحيد الاسم للمطابقة: تشكيل وهمزات وياء وتاء مربوطة ومسافات. */
export function normName(text) {
  return String(text || '')
    // أرقام عربية لاتينية: «١٫٨» و«1.8» لازم يتطابقوا
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[\u066B\u060C,]/g, '.')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

/** مفتاح القطاع من القايمة: بالكود لو مكتوب، وإلا بالاسم الموحّد. */
export function profileKeyFor(settings, item) {
  const profiles = (settings && settings.profileSystems) || {};
  if (item.key && profiles[item.key]) return item.key;
  const want = normName(item.name);
  if (!want) return null;
  for (const [key, p] of Object.entries(profiles)) {
    const names = [normName(p && p.name), ...(Array.isArray(p && p.aliases) ? p.aliases.map(normName) : [])];
    if (names.includes(want)) return key;
  }
  return null;
}

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * بيرجّع { settings, changed, skipped } من غير ما يعدّل الأصل.
 * changed: [{ key, name, unit, from, to, asOf }]
 * skipped: [{ item, reason }]
 */
export function applyWorkshopPrices(settings, opts = {}) {
  const prices = opts.prices || WORKSHOP_PRICES;
  const source = opts.source || WORKSHOP_PRICE_SOURCE;
  const label = opts.label || (source === PROVISIONAL_SOURCE ? PROVISIONAL_LABEL : WORKSHOP_PRICE_LABEL);
  const now = opts.now || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const next = JSON.parse(JSON.stringify(settings || {}));
  const changed = [];
  const skipped = [];
  for (const item of (prices && prices.items) || []) {
    const price = r2(item.price);
    const unit = item.unit === 'm' ? 'm' : item.unit === 'kg' ? 'kg' : '';
    if (!(price > 0)) { skipped.push({ item, reason: 'price' }); continue; }
    if (!unit) { skipped.push({ item, reason: 'unit' }); continue; }
    const key = profileKeyFor(next, item);
    if (!key) { skipped.push({ item, reason: 'profile' }); continue; }
    const p = next.profileSystems[key];
    const field = unit === 'kg' ? 'pricePerKg' : 'pricePerM';
    const from = p[field] == null || p[field] === '' ? null : r2(p[field]);
    const asOf = item.asOf || prices.asOf || now;
    if (from !== price) {
      p[field] = price;
      changed.push({ key, name: p.name || key, unit, from, to: price, asOf });
    }
    // المصدر والتاريخ بيتسجّلوا حتى لو السعر نفسه (عشان يبان إنه من أرقام الورشة)
    p.priceSource = source;
    p.priceSourceLabel = label;
    if (item.sourceName) p.priceSourceName = item.sourceName;
    p.priceUnit = unit;
    p.priceAsOf = asOf;
  }
  if (changed.length) {
    next.priceUpdates = { at: prices.asOf || now, items: changed, source, label };
  }
  return { settings: next, changed, skipped };
}

/** وصف المصدر اللي بيتعرض على الشاشة. */
export function priceSourceLabel(profile = {}) {
  if (profile.priceSource === WORKSHOP_PRICE_SOURCE) return WORKSHOP_PRICE_LABEL;
  if (profile.priceSource === PROVISIONAL_SOURCE) return PROVISIONAL_LABEL;
  // سعر معلن من كتالوج السوق: العلامة نفسها فيها التاريخ
  if (profile.priceSource === 'listed') return profile.priceSourceLabel || 'سعر معلن';
  if (profile.source === 'published') return 'كتالوج منشور';
  if (profile.source === 'estimate') return 'تقدير محسوب';
  return 'مش متسجل';
}
