// كتالوج الورشة على طبقتين:
//   ١) كتالوج جاي مع كل إصدار من البرنامج (بنعمله إحنا) — بيتحدّث مع التحديث.
//   ٢) إضافات الورشة فوقه — مبتتمسحش أبداً، ولو الورشة عدّلت قطاع من الكتالوج بيفضل تعديلها.
// وكمان ملف تصدير/استيراد: ورشة تاخد كتالوجها على تليفون تاني من غير سيرفر.

export const CATALOG_FORMAT = 'warsha-catalog';
export const CATALOG_VERSION = 1;

const clone = (v) => JSON.parse(JSON.stringify(v));

/** بيعلّم القطاعات اللي جاية من الكتالوج إنها من الكتالوج، وباقي القطاعات إنها بتاعة الورشة. */
export function markOrigins(settings = {}, bundled = {}, rev = CATALOG_VERSION) {
  let changed = false;
  settings.profileSystems = settings.profileSystems || {};
  for (const [id, ps] of Object.entries(settings.profileSystems)) {
    // قطاع موجود في كتالوج البرنامج ومحدش عدّله = من الكتالوج، حتى لو كان متعلّم غلط قبل كده
    const fromBundle = !!bundled[id] && !ps.editedAt;
    if (!ps.origin || (ps.origin === 'own' && fromBundle)) {
      ps.origin = fromBundle ? 'bundled' : 'own';
      if (fromBundle) ps.bundledRev = ps.bundledRev || rev;
      changed = true;
    }
  }
  return changed;
}

/**
 * دمج كتالوج الإصدار في إعدادات ورشة موجودة.
 * - القطاع الغايب بيتضاف.
 * - القطاع اللي من الكتالوج ولسه ما اتعدّلش بيتحدّث للإصدار الجديد.
 * - القطاع اللي الورشة عدّلته أو ضافته بيفضل زي ما هو.
 */
export function mergeBundled(settings = {}, bundled = {}, rev = CATALOG_VERSION) {
  settings.profileSystems = settings.profileSystems || {};
  const added = [];
  const updated = [];
  const kept = [];
  for (const [id, def] of Object.entries(bundled)) {
    const cur = settings.profileSystems[id];
    if (!cur) {
      settings.profileSystems[id] = { ...clone(def), origin: 'bundled', bundledRev: rev };
      added.push(id);
      continue;
    }
    const untouched = (cur.origin || 'bundled') === 'bundled' && !cur.editedAt && (cur.bundledRev || 0) < rev;
    if (untouched) {
      settings.profileSystems[id] = { ...clone(def), ...{ id: cur.id || id }, origin: 'bundled', bundledRev: rev, editedAt: undefined };
      updated.push(id);
    } else {
      kept.push(id);
    }
  }
  return { added, updated, kept };
}

/** بيعلّم القطاع إن الورشة عدّلته — بعد كده تحديثات البرنامج مش هتلمسه. */
export function touchProfile(ps) {
  if (!ps) return ps;
  ps.editedAt = new Date().toISOString();
  if (!ps.origin) ps.origin = 'own';
  return ps;
}

/** تصدير كتالوج الورشة لملف: قطاعات وألوان (وأسعارها) اللي الورشة ضافتها أو عدّلتها. */
export function exportCatalog(settings = {}, opts = {}) {
  const all = opts.all === true;
  const profiles = Object.values(settings.profileSystems || {})
    .filter((ps) => all || ps.origin !== 'bundled' || ps.editedAt)
    .map((ps) => clone(ps));
  const finishes = Object.values(settings.finishes || {}).map((f) => clone(f));
  return {
    format: CATALOG_FORMAT,
    version: CATALOG_VERSION,
    at: new Date().toISOString(),
    workshop: settings.workshopName || settings.name || '',
    scope: all ? 'all' : 'own',
    profiles,
    finishes
  };
}

export const catalogText = (settings, opts) => JSON.stringify(exportCatalog(settings, opts), null, 2);

/** قراءة ملف كتالوج — متسامحة: بترجع اللي فهمته والأخطاء اللي شافتها. */
export function parseCatalog(text) {
  const out = { ok: false, catalog: null, errors: [] };
  let data;
  try { data = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { out.errors.push('الملف مش JSON صالح'); return out; }
  if (!data || data.format !== CATALOG_FORMAT) { out.errors.push('الملف ده مش كتالوج ورشة'); return out; }
  const profiles = Array.isArray(data.profiles) ? data.profiles : [];
  const clean = profiles.filter((ps) => {
    if (!ps || typeof ps !== 'object') { out.errors.push('قطاع بايظ في الملف'); return false; }
    if (!ps.name && !ps.code) { out.errors.push('قطاع من غير اسم ولا كود'); return false; }
    return true;
  }).map((ps) => clone(ps));
  out.catalog = { ...data, profiles: clean, finishes: Array.isArray(data.finishes) ? data.finishes : [] };
  out.ok = clean.length > 0 || out.catalog.finishes.length > 0;
  if (!out.ok && !out.errors.length) out.errors.push('الملف مفيهوش قطاعات ولا ألوان');
  return out;
}

/**
 * خطة الاستيراد قبل التنفيذ: مين هيتضاف، ومين هيتغيّر سعره (وإلى كام).
 * مش بنغيّر أي سعر محلي من غير ما الورشة تشوف القديم والجديد.
 */
export function planImport(settings = {}, catalog = {}) {
  const plan = { added: [], updated: [], priceChanges: [], same: [] };
  const cur = settings.profileSystems || {};
  for (const inc of catalog.profiles || []) {
    const match = Object.entries(cur).find(([id, ps]) => (inc.code && ps.code === inc.code) || (inc.name && ps.name === inc.name) || id === inc.id);
    if (!match) { plan.added.push(inc); continue; }
    const [id, ps] = match;
    const priceNow = Number(ps.pricePerM) || 0;
    const priceNew = Number(inc.pricePerM) || 0;
    const same = priceNow === priceNew && (ps.name || '') === (inc.name || '');
    if (same) { plan.same.push(id); continue; }
    plan.updated.push({ id, name: ps.name, incoming: inc });
    if (priceNew > 0 && priceNow !== priceNew) {
      plan.priceChanges.push({ id, name: ps.name || inc.name, from: priceNow, to: priceNew });
    }
  }
  return plan;
}

/** تنفيذ الاستيراد: بيحدّث القطاعات الموجودة وبيضيف الجديد، من غير ما يمسح حاجة. */
export function applyImport(settings = {}, catalog = {}, opts = {}) {
  settings.profileSystems = settings.profileSystems || {};
  const plan = planImport(settings, catalog);
  for (const inc of plan.added) {
    const id = inc.id || `ps-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    settings.profileSystems[id] = { ...clone(inc), id, origin: 'own', editedAt: new Date().toISOString() };
  }
  if (opts.skipUpdates) return { ...plan, applied: plan.added.length };
  for (const { id, incoming } of plan.updated) {
    const merged = { ...settings.profileSystems[id], ...clone(incoming), id, origin: settings.profileSystems[id].origin || 'own', editedAt: new Date().toISOString() };
    settings.profileSystems[id] = merged;
  }
  return { ...plan, applied: plan.added.length + plan.updated.length };
}
