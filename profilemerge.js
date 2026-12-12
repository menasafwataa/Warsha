// دمج القطاعات المتكررة: «مكسم» هو نفسه «Maxim» — قطاع واحد، والاسم التاني يبقى بديل للبحث.
//
// الترحيل ظاهر: بننقل الأوامر والتوريدات والصرف والبواقي والأسعار من القطاع القديم للباقي،
// وبنرجّع عدد اللي اتنقل عشان يظهر على الشاشة — مفيش تغيير صامت.

export const PROFILE_MERGES = [
  { from: 'maksam', into: 'maxim', alias: 'مكسم', name: 'Maxim' }
];

const AR = /[\u0600-\u06FF]/;
const norm = (s) => String(s || '')
  .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
  .replace(/[\u064B-\u0652]/g, '')
  .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/\s+/g, ' ').trim().toLowerCase();

/** أسماء البحث للقطاع: اسمه + الأسماء البديلة. */
export function profileNames(key, profile = {}) {
  const aliases = Array.isArray(profile.aliases) ? profile.aliases : [];
  return [key, profile.name, ...aliases].filter(Boolean).map(norm);
}

/** مفتاح القطاع من أي اسم/كود/بديل. */
export function findProfileKey(settings, query) {
  const profiles = (settings && settings.profileSystems) || {};
  const q = norm(query);
  if (!q) return null;
  if (profiles[query]) return query;
  for (const [key, p] of Object.entries(profiles)) {
    if (profileNames(key, p).some((n) => n === q || n.includes(q) || q.includes(n))) return key;
  }
  return null;
}

const DOC_FIELDS = ['profileSystem', 'profile', 'system'];
const LINE_FIELDS = ['lines', 'units', 'items'];

function rewriteDoc(doc, from, into) {
  let changed = 0;
  const visit = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const f of DOC_FIELDS) {
      if (obj[f] === from) { obj[f] = into; changed += 1; }
    }
    for (const f of LINE_FIELDS) {
      if (Array.isArray(obj[f])) for (const line of obj[f]) visit(line);
    }
  };
  visit(doc);
  return changed;
}

/**
 * بينفّذ الدمج على الإعدادات والمستندات.
 * بيرجّع { settings, docs, moved, merged } — moved فيه عدد كل نوع مستند اتنقل.
 */
export function mergeProfiles(settings = {}, docs = {}, opts = {}) {
  const rules = opts.rules || PROFILE_MERGES;
  const nextSettings = JSON.parse(JSON.stringify(settings || {}));
  const nextDocs = JSON.parse(JSON.stringify(docs || {}));
  const moved = {};
  const merged = [];
  for (const rule of rules) {
    const profiles = nextSettings.profileSystems || {};
    if (!profiles[rule.from] || !profiles[rule.into]) continue;
    const src = profiles[rule.from];
    const dst = profiles[rule.into];
    // الاسم والأسماء البديلة
    dst.name = dst.name && !/مكسم/.test(dst.name) ? dst.name : rule.name;
    dst.aliases = [...new Set([...(dst.aliases || []), rule.alias, src.name, ...(src.aliases || [])].filter((x) => x && x !== dst.name))];
    // أي سعر/وزن موجود في القديم وناقص في الباقي بيتنقل
    for (const f of ['pricePerKg', 'pricePerM', 'weightPerM', 'barLengthMm', 'bundleBars']) {
      if ((dst[f] == null || dst[f] === '') && src[f] != null && src[f] !== '') dst[f] = src[f];
    }
    if ((!dst.weights || !Object.keys(dst.weights).length) && src.weights) dst.weights = src.weights;
    // قواعد التخصيم الناقصة بتتضاف
    dst.rules = dst.rules || {};
    for (const [type, rulesForType] of Object.entries(src.rules || {})) {
      if (!dst.rules[type]) dst.rules[type] = rulesForType;
    }
    delete nextSettings.profileSystems[rule.from];
    // المستندات
    const counts = {};
    for (const [name, list] of Object.entries(nextDocs)) {
      if (!Array.isArray(list)) continue;
      let n = 0;
      for (const doc of list) n += rewriteDoc(doc, rule.from, rule.into);
      if (n) counts[name] = n;
    }
    moved[rule.from] = counts;
    merged.push({ from: rule.from, into: rule.into, alias: rule.alias, counts });
  }
  return { settings: nextSettings, docs: nextDocs, moved, merged };
}

/** إجمالي البنود اللي اتنقلت (للإشعار على الشاشة). */
export function movedTotal(moved = {}) {
  let total = 0;
  for (const counts of Object.values(moved)) for (const n of Object.values(counts)) total += n;
  return total;
}

/** عدد المستندات اللي لسه بتشاور على قطاع مدموج (للإشعار الظاهر). */
export function countRefs(docs = {}, rules = PROFILE_MERGES) {
  const out = {};
  for (const rule of rules) {
    const counts = {};
    for (const [name, list] of Object.entries(docs)) {
      if (!Array.isArray(list)) continue;
      let n = 0;
      const probe = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        for (const f of DOC_FIELDS) if (obj[f] === rule.from) n += 1;
        for (const f of LINE_FIELDS) if (Array.isArray(obj[f])) for (const line of obj[f]) probe(line);
      };
      for (const doc of list) probe(doc);
      if (n) counts[name] = n;
    }
    out[rule.from] = counts;
  }
  return out;
}
