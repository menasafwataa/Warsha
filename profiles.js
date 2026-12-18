// كتالوج القطاعات: مفتوح بالكامل. أي قطاع (ألوميتال، PVC، أكريليك، حديد) بيتضاف
// من الشاشة أو بلزق قايمة أسعار، وبيدخل التخصيم وتقرير المواد فورًا — مفيش قايمة مثبتة في الكود.
//
// كل قطاع بيحمل بياناته:
//   name, code            الاسم والكود اللي المورد بيسميه بيه (9642، 9602...)
//   material              aluminium | pvc | acrylic | steel
//   widthMm               عرض القطاع (بيحدد بدل الزاوية وسمك الرسم)
//   pricePerM             سعر العود بالمتر (لو المورد بيبيع بالمتر)
//   pricePerKg            سعر الكيلو (لو بيبيع بالكيلو)
//   weightPerM            وزن المتر لكامل القطاع (لما الوزن مش متحدد لكل جزء)
//   weights {role: kg/m}  وزن المتر لكل جزء (حلق، درفة، تشابك، كعب، حماية)
//   barLengthMm           طول العود عنده (فاضي = طول الورشة العام)
//   bundleBars            كام عود في الحزمة (فاضي = مش متسجل)
//   rules {type: {n|leaves: {...}}}  التخصيم بتاعه لكل نوع ولكل عدد درف

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** رقم من نص عربي: بيشيل الفواصل والعملة ويحوّل الأرقام العربية. */
export function num(v) {
  if (v == null) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v).trim();
  if (!s) return null;
  s = s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
       .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
       .replace(/[٬،,]/g, '')   // فاصل الآلاف (عربي أو لاتيني) بيتشال
       .replace(/٫/g, '.')      // الفاصلة العشرية العربية
       .replace(/\s/g, '')
       .replace(/(ج\.?م|جنيه|EGP|LE|L\.E)/gi, '')
       .replace(/ج/g, '');   // «1500 ج» كمان — نفس قارئ الفلوس في model.js
  if (!/^-?\d*\.?\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export const MATERIAL_KINDS = [
  { key: 'aluminium', name: 'ألوميتال' },
  { key: 'pvc', name: 'PVC' },
  { key: 'acrylic', name: 'أكريليك' },
  { key: 'steel', name: 'حديد' }
];

export const materialName = (k) => (MATERIAL_KINDS.find((m) => m.key === k) || MATERIAL_KINDS[0]).name;

/** عرض القطاع بالمليمتر لجزء معيّن: الحلق أعرض من الدرفة عادةً. */
export function profileWidth(ps = {}, role = 'frame') {
  const v = ps.visual || {};
  const sashRole = /sash|interlock|kick/.test(String(role));
  const w = sashRole ? (v.sashMm != null ? v.sashMm : v.frameMm) : v.frameMm;
  const n = num(w);
  if (n > 0) return n;
  const direct = num(ps.widthMm);
  return direct > 0 ? direct : null;
}

/** وزن المتر للجزء: وزن الجزء لو متسجل، وإلا وزن القطاع العام. */
export function weightPerM(ps = {}, role = 'frame') {
  const w = ps.weights || {};
  const sashRole = /sash|interlock|kick/.test(String(role));
  const candidates = [w[role], sashRole ? w.sash : w.frame, w.sash, ps.weightPerM];
  for (const c of candidates) {
    const n = num(c);
    if (n > 0) return n;
  }
  return null;
}

/**
 * طول العود للقطاع: طوله هو، وإلا طول الورشة العام (٦ متر افتراضي — مقاس السوق المتداول).
 * سماكة المنشار وقص الأطراف بتاعة منشار الورشة: فاضيين = صفر، ومعاهم علامة إنهم ناقصين
 * عشان شاشة القص تقول إن عدد الأعواد حد أدنى.
 */
export function profileBar(settings = {}, ps = {}) {
  const base = settings.bar || {};
  const own = num(ps && ps.barLengthMm);
  const kerf = num(base.kerfMm);
  const trim = num(base.endTrimMm);
  return {
    lengthMm: own > 0 ? own : num(base.lengthMm) || 6000,
    kerfMm: kerf != null && kerf >= 0 ? kerf : 0,
    endTrimMm: trim != null && trim >= 0 ? trim : 0,
    minOffcutMm: num(base.minOffcutMm) != null ? num(base.minOffcutMm) : 300,
    kerfUnset: !(kerf > 0),
    endTrimUnset: !(trim > 0)
  };
}

/**
 * تكلفة الأمتار من قطاع: بالمتر لو سعره بالمتر متسجل، وإلا بالكيلو.
 * مفيش سعر = مفيش رقم (بيرجع null وقايمة اللي ناقص).
 */
export function profileCost(ps = {}, role, meters) {
  const m = num(meters) || 0;
  const perM = num(ps.pricePerM);
  if (perM > 0) return { cost: r2(m * perM), basis: 'meter', rate: perM, kg: null, missing: [] };
  const kgPerM = weightPerM(ps, role);
  const perKg = num(ps.pricePerKg);
  const missing = [];
  if (!(kgPerM > 0)) missing.push('وزن المتر مش متسجل');
  if (!(perKg > 0)) missing.push('سعر الكيلو مش متسجل');
  if (missing.length) return { cost: null, basis: 'kg', rate: perKg, kg: kgPerM ? r2(m * kgPerM) : null, missing };
  return { cost: r2(m * kgPerM * perKg), basis: 'kg', rate: perKg, kg: r2(m * kgPerM), missing: [] };
}

const r2 = (n) => Math.round(n * 100) / 100;

/** قطاع جديد بالشكل اللي المحرك بيفهمه. */
export function newProfile(fields = {}) {
  const id = fields.id || `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const widthMm = num(fields.widthMm);
  const frameMm = num(fields.frameMm) || widthMm || null;
  const sashMm = num(fields.sashMm) || (frameMm ? Math.max(8, Math.round(frameMm * 0.7)) : null);
  const depthMm = num(fields.depthMm) || frameMm || null;
  return {
    id,
    name: (fields.name || 'قطاع جديد').trim(),
    code: (fields.code || '').trim(),
    vendor: (fields.vendor || '').trim(),
    material: fields.material || 'aluminium',
    source: fields.source || 'unset',
    widthMm,
    pricePerM: num(fields.pricePerM),
    pricePerKg: num(fields.pricePerKg),
    weightPerM: num(fields.weightPerM),
    weights: fields.weights || {},
    weightsSource: fields.weightsSource || 'unset',
    barLengthMm: num(fields.barLengthMm),
    bundleBars: num(fields.bundleBars),
    visual: { frameMm, sashMm, depthMm },
    suits: fields.suits || [],
    rules: fields.rules || {}
  };
}

const HEADER_MAP = [
  [/كود|code/i, 'code'],
  [/اسم|بيان|نوع القطاع|name|profile/i, 'name'],
  [/خامة|مادة|material/i, 'material'],
  [/عرض|width/i, 'widthMm'],
  [/سعر\s*المتر|per\s*m|price.?m(?!k)/i, 'pricePerM'],
  [/سعر\s*الكيلو|per\s*kg|price.?kg/i, 'pricePerKg'],
  [/وزن\s*المتر|weight|كيلو\s*المتر/i, 'weightPerM'],
  [/طول\s*العود|bar\s*len|طول\s*القطاع/i, 'barLengthMm'],
  [/حزمة|bundle|pack/i, 'bundleBars'],
  [/مورد|vendor|supplier/i, 'vendor']
];

const splitLine = (line) => {
  if (line.includes('\t')) return line.split('\t');
  if (line.includes(';')) return line.split(';');
  if (line.includes(',')) return line.split(',');
  return line.split(/\s{2,}/);
};

/**
 * لزق قايمة أسعار: كل سطر قطاع، الأعمدة بأي ترتيب لو فيه سطر عناوين،
 * ومن غير عناوين الترتيب: كود، اسم، خامة، عرض، سعر المتر، وزن المتر، طول العود.
 * بترجع {profiles, errors, skipped} — السطر الغلط بيتقال عليه ليه، مش بيتجاهل بصمت.
 */
export function parsePriceList(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = { profiles: [], errors: [], skipped: 0 };
  if (!lines.length) return out;

  let cols = null;
  let start = 0;
  const first = splitLine(lines[0]);
  const mapped = first.map((h) => (HEADER_MAP.find(([re]) => re.test(h)) || [])[1] || null);
  if (mapped.filter(Boolean).length >= 2) { cols = mapped; start = 1; }
  else cols = ['code', 'name', 'widthMm', 'pricePerM', 'weightPerM', 'barLengthMm'];

  const seen = new Set();
  for (let i = start; i < lines.length; i++) {
    const cells = splitLine(lines[i]);
    if (!cells.some((c) => String(c).trim())) { out.skipped++; continue; }
    const row = {};
    cols.forEach((key, j) => { if (key && cells[j] != null) row[key] = String(cells[j]).trim(); });
    const name = (row.name || '').trim();
    const code = (row.code || '').trim();
    if (!name && !code) { out.errors.push(`سطر ${i + 1}: مفيش اسم ولا كود`); continue; }
    const width = num(row.widthMm);
    if (row.widthMm && !(width > 0)) { out.errors.push(`سطر ${i + 1}: العرض مش رقم`); continue; }
    // القطاع من غير عرض ولا سعر مش هيفيد في التخصيم ولا في التكلفة
    if (!(width > 0) && !(num(row.pricePerM) > 0) && !(num(row.pricePerKg) > 0)) {
      out.errors.push(`سطر ${i + 1}: مفيش عرض ولا سعر`);
      continue;
    }
    const key = (code || name).toLowerCase();
    if (seen.has(key)) { out.skipped++; continue; }
    seen.add(key);
    // الخامة من عمود الخامة لو موجود، وإلا من الاسم نفسه (PVC برايمر، أكريليك، حديد)
    const matText = `${row.material || ''} ${name}`;
    const mat = /pvc|بي\s*في\s*سي/i.test(matText) ? 'pvc'
      : /acryl|اكريليك|أكريليك/i.test(matText) ? 'acrylic'
        : /حديد|steel|iron/i.test(matText) ? 'steel' : 'aluminium';
    out.profiles.push(newProfile({
      code, name: name || code, material: mat,
      widthMm: width, pricePerM: num(row.pricePerM), pricePerKg: num(row.pricePerKg),
      weightPerM: num(row.weightPerM), barLengthMm: num(row.barLengthMm),
      bundleBars: num(row.bundleBars), vendor: row.vendor || '', source: 'import'
    }));
  }
  return out;
}

/** كل قطاعات الإعدادات كقايمة مرتّبة (الاسم للعرض). */
export function profileList(settings = {}) {
  // القطاعات المدموجة في غيرها مابتظهرش في القايمة (بس بتفضل في البيانات للأوامر القديمة)
  return Object.entries(settings.profileSystems || {})
    .filter(([, ps]) => !(ps && ps.mergedInto))
    .map(([id, ps]) => ({ id, ...ps }));
}

/** اسم القطاع مع كوده، وعلامة لو الكود مش متسجل. */
export function profileLabel(ps = {}) {
  const code = (ps.code || '').trim();
  return code ? `${ps.name} (${code})` : ps.name;
}
