import { arDate } from './model.js';
// اختيار قطاع/إكسسوار من كتالوج السوق جوه البرنامج (أوف لاين).
//
// قواعد صارمة:
// ١) أي سعر من الكتالوج بيتسجل معلَّم «سعر معلن — <التاريخ>» + اسم المصدر.
// ٢) سعر عدّله مينا بإيده (priceSource = 'workshop') مابيتداسش عليه أبدًا.
// ٣) بند من غير سعر معلن مابيتحولش لبند بسعر.
// ٤) بنود «سعر المتر المربع للنظام التام» بتروح لأسعار البيع للعميل، مش لتكلفة القطاع.

// كتالوج السوق (٤٦٠ كيلو) بيتحمّل **لما تفتح شاشة الكتالوج**، مش مع أول فتح للبرنامج.
// على نت بطيء ده كان بيضيف ثواني قبل ما البرنامج يفتح أصلًا. بعد أول فتح بيتحفظ في
// كاش الـservice worker، فشاشة الكتالوج بتفتح أوف لاين زي أي شاشة تانية.
let CATALOG_ITEMS = null;
let CATALOG_NOT_FOUND = null;
let catalogLoading = null;

export function catalogReady() {
  return Array.isArray(CATALOG_ITEMS);
}

export async function loadCatalog() {
  if (catalogReady()) return CATALOG_ITEMS;
  if (!catalogLoading) {
    catalogLoading = import('./market-catalog.js').then((m) => {
      CATALOG_ITEMS = m.CATALOG_ITEMS || [];
      CATALOG_NOT_FOUND = m.CATALOG_NOT_FOUND || [];
      return CATALOG_ITEMS;
    }).catch((err) => {
      catalogLoading = null;
      throw err;
    });
  }
  return catalogLoading;
}

export const LISTED_SOURCE = 'listed';

export function listedLabel(date) {
  // التاريخ كان بيطلع ISO خام («2026-12-12») في واجهة عربية — بيتنسّق زي باقي الشاشات
  const d = String(date || '').trim();
  const shown = /^\d{4}-\d{2}-\d{2}/.test(d) ? arDate(d.slice(0, 10)) : d;
  return `سعر معلن — ${shown}`.replace(/\s+$/, '');
}

export function isSaleOnly(item = {}) {
  const unit = String(item.unit || '');
  const name = String(item.name_ar || '') + ' ' + String(item.name_en || '');
  if (/متر مربع|م2|م²|m2/i.test(unit)) return true;
  return /نظام تام|جاهز للتركيب|شباك جاهز|باب جاهز/.test(name);
}

export function hasPrice(item = {}) {
  return Number(item.price) > 0 || Number(item.price_per_meter) > 0;
}

export function isWarned(item = {}) {
  const blob = `${item.note || ''} ${item.computed_note || ''} ${item.name_ar || ''} ${item.price_kind || ''}`;
  return /⚠|متعارض|محجوب|محسوب/.test(blob);
}

export function profileRateFrom(item = {}) {
  const pm = Number(item.price_per_meter);
  if (pm > 0) return { rate: pm, unit: 'm' };
  const unit = String(item.unit || '');
  if (/كيلو|كجم|kg/i.test(unit)) return { rate: Number(item.price) || 0, unit: 'kg' };
  return { rate: 0, unit: '' };
}

const norm = (s) => String(s || '')
  .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
  .replace(/[\u064B-\u0652]/g, '')
  .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/\s+/g, ' ').trim().toLowerCase();

export function searchCatalog(items, opts = {}) {
  const list = items && items.length ? items : (CATALOG_ITEMS || []);
  const q = norm(opts.q);
  const section = opts.section || '';
  const system = opts.system || '';
  const out = [];
  for (const it of list) {
    if (section && it.section !== section) continue;
    if (system && norm(it.system) !== norm(system)) continue;
    if (q) {
      const hay = norm([it.code, it.name_ar, it.name_en, it.brand, it.subsection].join(' '));
      if (!hay.includes(q)) continue;
    }
    out.push(it);
  }
  return out;
}

export function catalogFacets(items) {
  const list = items && items.length ? items : (CATALOG_ITEMS || []);
  const sections = [...new Set(list.map((i) => i.section).filter(Boolean))];
  const systems = [...new Set(list.map((i) => i.system).filter(Boolean))];
  return { sections, systems };
}

/** اللي بيتعرض على الشاشة واللي هيتسجل: نفس الرقم ونفس الوحدة. */
/** نوع الوحدة من نص البند: متر / كجم / م² / قطعة. */
export function unitKindOf(text) {
  const u = String(text || '');
  if (/كيلو|كجم|kg/i.test(u)) return 'kg';
  if (/م\s*[²2]|متر\s*مربع|m2|m²/i.test(u)) return 'm2';
  if (/بار|متر|^m$|\bm\b/i.test(u)) return 'm';
  if (/قطعة|قطعه|عدد|piece|pcs/i.test(u)) return 'piece';
  return '';
}

export const UNIT_LABELS = { m: 'متر', kg: 'كجم', m2: 'م²', piece: 'قطعة' };

/**
 * عرض سعر بند من الكتالوج بوحدته هو: سعر المتر لو البند بالمتر، وغير كده سعر القطعة/الكيلو/المتر المربع.
 * البند اللي مفيش له سعر معلن بيرجع rate: null — والشاشة بتكتب «سعر مش معلن»، مش صفر.
 */
export function catalogDisplay(item = {}) {
  const { rate, unit } = profileRateFrom(item);
  const bar = Number(item.price) > 0 && unit === 'm' && /بار/.test(String(item.unit || '')) && Math.abs(rate - Number(item.price)) > 0.01;
  if (rate > 0) {
    return {
      rate,
      unit,
      unitLabel: UNIT_LABELS[unit] || '',
      barLine: bar ? { price: Number(item.price), unit: String(item.unit || '') } : null,
      perUnit: false
    };
  }
  // مش سعر متر: بنعرض سعر البند نفسه بوحدته (قطعة / كيلو / م²)
  const price = Number(item.price);
  const kind = unitKindOf(item.unit);
  if (price > 0) {
    return {
      rate: price,
      unit: kind || 'piece',
      unitLabel: UNIT_LABELS[kind] || String(item.unit || '').trim() || UNIT_LABELS.piece,
      barLine: null,
      perUnit: true
    };
  }
  return { rate: null, unit: kind, unitLabel: UNIT_LABELS[kind] || '', barLine: null, perUnit: true };
}

export function matchProfileKey(settings, item = {}) {
  const profiles = (settings && settings.profileSystems) || {};
  const code = String(item.code || '').trim();
  if (code) {
    for (const [k, p] of Object.entries(profiles)) {
      if (String((p && p.code) || '').trim() === code) return k;
    }
  }
  // الأسماء البديلة (زي «مكسم» = Maxim) بتتطابق برضه
  const want = norm(item.name_ar);
  if (want) {
    for (const [k, p] of Object.entries(profiles)) {
      const aliases = Array.isArray(p && p.aliases) ? p.aliases : [];
      if (aliases.some((a) => norm(a) === want)) return k;
    }
    for (const [k, p] of Object.entries(profiles)) {
      const n = norm(p && p.name);
      if (n && (n === want || n.includes(want) || want.includes(n))) return k;
    }
  }
  // UPVC: بنود الكتالوج أجزاء (إطار/ضلفة) والقطاع عندنا نظام واحد — بنربطهم بعائلة الخامة
  const mat = norm(item.material);
  if (/upvc|pvc/.test(mat)) {
    for (const [k, p] of Object.entries(profiles)) {
      if (/upvc|pvc/.test(norm(k)) || /upvc|pvc/.test(norm(p && p.material))) return k;
    }
  }
  return null;
}

export function applyCatalogItem(item = {}, settings = {}, opts = {}) {
  const date = opts.date || item.read_date || '';
  const label = listedLabel(date);
  const next = JSON.parse(JSON.stringify(settings || {}));
  const refuse = (reason) => ({ settings: next, result: 'refused', reason, label });

  if (!hasPrice(item)) return refuse('no-price');
  if (isSaleOnly(item)) {
    const ref = {
      id: item.id, name: item.name_ar || item.name_en || item.id, code: item.code || null,
      price: Number(item.price) || 0, unit: item.unit || '', label,
      source: item.source_name || '', date
    };
    next.saleRefs = [...(next.saleRefs || []).filter((r) => r.id !== ref.id), ref];
    return { settings: next, result: 'sale', ref, label };
  }
  const key = matchProfileKey(next, item);
  if (!key) return refuse('no-profile');
  const p = next.profileSystems[key];
  if (p.priceSource === 'workshop') return refuse('user-price');
  const { rate, unit } = profileRateFrom(item);
  if (!(rate > 0)) return refuse('no-rate');
  // ممنوع تحويل صامت بين الوحدات: قطاع متسجل بالكيلو مايتحطش عليه سعر بالمتر والعكس
  const existingUnit = p.priceUnit || (Number(p.pricePerM) > 0 ? 'm' : Number(p.pricePerKg) > 0 ? 'kg' : '');
  if (existingUnit && existingUnit !== unit) return refuse('unit-mismatch');
  if (unit === 'm') { p.pricePerM = rate; p.pricePerKg = null; }
  else { p.pricePerKg = rate; p.pricePerM = null; }
  p.priceUnit = unit;
  p.priceSource = LISTED_SOURCE;
  p.priceSourceLabel = label;
  p.priceSourceName = item.source_name || '';
  p.priceSourceUrl = item.source_url || '';
  p.priceAsOf = date;
  return { settings: next, result: 'profile', key, rate, unit, label };
}

export function notFoundList() {
  return (CATALOG_NOT_FOUND || []).slice();
}
