// إعدادات التكلفة: الأجور ونسب الورشة.
//
// قواعد:
// ١) الأجور أرقام منشورة (القاهرة) ومكتوب جنبها المدى ومصدره — ومينا يقدر يغيّرها.
// ٢) نسب الورشة (كهربا/إيجار/صيانة/نقل/هالك) الافتراضي **صفر** = «مش متسجل».
//    الأمثلة المنشورة بتتعرض كمعلومة مرجعية بس، ومابتدخلش الحساب.
// ٣) الحد الأدنى الرسمي للأجر بيتنبّه لو الأجر اليومي × أيام الشهر أقل منه.
// ٤) أي رقم تقديري مستخدم في التكلفة لازم يبان في كارت الربح.

export const WAGE_KINDS = [
  { key: 'alu_tech', name: 'صنايعي ألوميتال', nameEn: 'Aluminium technician', sourceEn: 'Published figures — Cairo (December 2026)', published: 650, min: 500, max: 800, unit: 'يوم', source: 'أرقام منشورة — القاهرة (ديسمبر 2026)' },
  { key: 'helper', name: 'مساعد/عامل', nameEn: 'Helper / labourer', sourceEn: 'Published figures — Cairo (December 2026)', published: 325, min: 250, max: 400, unit: 'يوم', source: 'أرقام منشورة — القاهرة (ديسمبر 2026)' },
  { key: 'painter', name: 'نقاش', nameEn: 'Painter', sourceEn: 'Published figures — Cairo (December 2026)', published: 550, min: 400, max: 700, unit: 'يوم', source: 'أرقام منشورة — القاهرة (ديسمبر 2026)' }
];

// الحد الأدنى الرسمي للأجر (شهري) — بيتطبّق من تاريخه
export const MIN_WAGE_SCHEDULE = [
  { from: '2026-01-01', until: '2026-12-31', amount: 7000 },
  { from: '2027-01-01', until: null, amount: 8500 }
];

export const DEFAULT_WORK_DAYS = 26;

// الأجور الافتراضية: من أرقام منشورة، ومكتوب عليها «تقديري» لحد ما الورشة تعدّلها
export const DEFAULT_WAGES = { alu_tech: 650, helper: 325, painter: 550 };
export const DEFAULT_WAGE_LABEL = 'تقديري — أرقام منشورة (القاهرة، ديسمبر 2026)';

/** الأجور السارية: المسجّل، وإلا الافتراضي المنشور. */
export function wagesOf(settings = {}) {
  const saved = ((settings || {}).costs || {}).wages || {};
  return WAGE_KINDS.map((w) => {
    const own = Number(saved[w.key]);
    const value = own > 0 ? own : DEFAULT_WAGES[w.key];
    return { ...w, value, isDefault: !(own > 0) || own === DEFAULT_WAGES[w.key] };
  });
}

/** الحد الأدنى الساري في تاريخ معيّن (أو null لو التاريخ برة الجدول). */
export function minWageFor(dateISO) {
  const d = String(dateISO || '').slice(0, 10);
  for (const row of MIN_WAGE_SCHEDULE) {
    if (d >= row.from && (!row.until || d <= row.until)) return row.amount;
  }
  return null;
}

/** تنبيه لو الأجر الشهري المحسوب أقل من الحد الأدنى الرسمي. */
export function wageWarning(daily, opts = {}) {
  const days = Number(opts.days) || DEFAULT_WORK_DAYS;
  const date = opts.date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const monthly = Math.round((Number(daily) || 0) * days);
  const floor = minWageFor(date);
  if (!(monthly > 0) || floor == null) return { monthly, floor, below: false };
  return { monthly, floor, below: monthly < floor };
}

// نسب الورشة: الافتراضي صفر (مش متسجل). الأمثلة للعرض فقط.
export const OVERHEAD_KINDS = [
  { key: 'power', name: 'كهربا', nameEn: 'Electricity', examplePct: 12, exampleNote: 'مثال منشور على تكلفة 50 ألف: 6000 ج', noteEn: 'Published example on a 50k cost: 6,000 EGP' },
  { key: 'rent', name: 'إيجار', nameEn: 'Rent', examplePct: 16, exampleNote: 'مثال منشور على تكلفة 50 ألف: 8000 ج', noteEn: 'Published example on a 50k cost: 8,000 EGP' },
  { key: 'maintenance', name: 'صيانة', nameEn: 'Maintenance', examplePct: null, exampleNote: 'مفيش نسبة منشورة', noteEn: 'No published percentage' },
  { key: 'transport', name: 'نقل', nameEn: 'Transport', examplePct: null, exampleNote: 'مفيش نسبة منشورة', noteEn: 'No published percentage' },
  { key: 'scrap', name: 'هالك', nameEn: 'Scrap', examplePct: null, exampleNote: 'بيتحسب من بواقي القص الفعلية، مش نسبة ثابتة', noteEn: 'Calculated from actual offcuts, not a fixed percentage' }
];

/**
 * من أجر اليوم لمصنعية المتر المربع: أجر اليوم ÷ عدد الأمتار اللي الصنايعي يخلّصها في اليوم.
 * الرقمين الاتنين ظاهرين وقابلين للتعديل — مفيش تحويل مخفي.
 */
export function fabricationRate(opts = {}) {
  const daily = Number(opts.daily) || 0;
  const m2 = Number(opts.m2PerDay) || 0;
  if (!(daily > 0) || !(m2 > 0)) return null;
  return Math.round((daily / m2) * 100) / 100;
}

/** مصنعية مقترحة من أجر الصنايعي + إنتاجية اليوم (م²/يوم). */
export function suggestedLabour(settings = {}, opts = {}) {
  const costs = settings.costs || {};
  const wages = costs.wages || {};
  const daily = Number(wages.alu_tech) || 0;
  const m2PerDay = Number(costs.m2PerDay) || 0;
  const rate = fabricationRate({ daily, m2PerDay });
  return { daily, m2PerDay, fabricationPerM2: rate, ready: rate != null };
}

/** نسب الورشة المسجّلة فعلًا (الصفر = مش متسجل). */
export function overheadRates(settings = {}) {
  const src = (settings && ((settings.costs || {}).overheads || settings.overheads)) || {};
  return OVERHEAD_KINDS.map((k) => ({
    ...k,
    pct: Number(src[k.key]) > 0 ? Number(src[k.key]) : 0,
    recorded: Number(src[k.key]) > 0
  }));
}

/** إجمالي النسب المسجّلة (٪ من التكلفة). */
export function overheadTotal(settings = {}) {
  return Math.round(overheadRates(settings).reduce((a, r) => a + r.pct, 0) * 100) / 100;
}

/** اقتراح الهالك من بواقي القص الفعلية: طول البواقي ÷ الطول اللي دخل. */
export function scrapSuggestion(deliveries = [], offcuts = [], barLengthMm = 6000) {
  const inMm = (deliveries || []).reduce((a, d) => a + (Number(d.bars) || 0) * (Number(d.barLengthMm) || barLengthMm), 0);
  const wasteMm = (offcuts || []).reduce((a, o) => a + (Number(o.lengthMm) || 0), 0);
  if (!(inMm > 0)) return { pct: null, inMm, wasteMm };
  return { pct: Math.round((wasteMm / inMm) * 1000) / 10, inMm, wasteMm };
}

/**
 * هل التكلفة فيها أرقام تقديرية؟ بيرجّع أسباب مقروءة عشان تظهر في كارت الربح.
 * settings.costs = { wages: {alu_tech: 650, ...}, overheads: {...} }
 */
export function costFlags(settings = {}) {
  const reasons = [];
  if (wagesOf(settings).some((w) => w.isDefault)) reasons.push('wages');
  const overheads = overheadRates(settings);
  if (!overheads.some((o) => o.recorded)) reasons.push('overheads');
  return { estimated: reasons.length > 0, reasons };
}
