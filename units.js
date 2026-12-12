// وحدات القياس والتحذيرات الهندسية.
//
// الوحدات: الحساب كله جوه البرنامج بالمليمتر، والمدخلات بالسم في الشاشات. الورشة بتختار
// وحدة العرض (سم / مم / بوصة) وده بيغيّر الشكل بس، مش الأرقام.
//   ١ سم = ١٠ مم، ١ بوصة = ٢٥٫٤ مم.
//
// التحذيرات: البرنامج بينبّه على مقاس مش منطقي قبل القص، بحدود أرقام في الإعدادات
// (settings.limits) — مش حدود من عندنا:
//   minSashWidthMm / maxSashWidthMm / minSashHeightMm / maxSashHeightMm
//   maxLeaves — أقصى عدد ضلف في وحدة واحدة
//   minFrameMm — أقل عرض حلق منطقي
// لو الحد مش مسجل، التحذير بيقول «الحد مش متسجل» ومبيديّش حكم.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

export const UNITS = [
  { key: 'cm', name: 'سم', perMm: 1 / 10 },
  { key: 'mm', name: 'مم', perMm: 1 },
  { key: 'inch', name: 'بوصة', perMm: 1 / 25.4 }
];

export function unitOf(settings = {}) {
  const key = (settings.units || {}).display || 'cm';
  return UNITS.find((u) => u.key === key) || UNITS[0];
}

/** تحويل من مم لوحدة العرض. */
export function fromMm(mm, settings = {}) {
  const u = unitOf(settings);
  return r2(num(mm) * u.perMm);
}

/** تحويل لوحدة العرض كنص بالوحدة. */
export function formatMm(mm, settings = {}, opts = {}) {
  const u = unitOf(settings);
  const v = fromMm(mm, settings);
  const digits = u.key === 'mm' ? 0 : (opts.digits != null ? opts.digits : 1);
  return `${v.toFixed(digits).replace(/\.0$/, '')} ${u.name}`;
}

/** تحويل من وحدة العرض للمليمتر. */
export function toMm(value, settings = {}) {
  const u = unitOf(settings);
  return r2(num(value) / u.perMm);
}

/**
 * فحص وحدة قبل التصنيع.
 * unit = { name, leaves, sashWMm, sashHMm, frameMm }
 */
export function checkUnit(unit = {}, settings = {}) {
  const lim = settings.limits || {};
  const checks = [];
  const add = (rule, value, min, max, label) => {
    if (value == null || !(num(value) > 0)) return;
    if (min != null && min !== '' && num(value) < num(min)) {
      checks.push({ rule, label: `${label} أقل من الحد`, value: num(value), limit: num(min), pass: false, known: true });
    } else if (max != null && max !== '' && num(value) > num(max)) {
      checks.push({ rule, label: `${label} أكبر من الحد`, value: num(value), limit: num(max), pass: false, known: true });
    } else if ((min != null && min !== '') || (max != null && max !== '')) {
      checks.push({ rule, label: `${label} ماشي`, value: num(value), pass: true, known: true });
    }
  };
  add('sashW', unit.sashWMm, lim.minSashWidthMm, lim.maxSashWidthMm, 'عرض الضلفة');
  add('sashH', unit.sashHMm, lim.minSashHeightMm, lim.maxSashHeightMm, 'ارتفاع الضلفة');
  add('frame', unit.frameMm, lim.minFrameMm, null, 'عرض الحلق');
  if (lim.maxLeaves != null && lim.maxLeaves !== '' && unit.leaves != null) {
    const ok = num(unit.leaves) <= num(lim.maxLeaves);
    checks.push({ rule: 'leaves', label: ok ? 'عدد الضلف ماشي' : `عدد الضلف أكبر من ${lim.maxLeaves}`, value: num(unit.leaves), limit: num(lim.maxLeaves), pass: ok, known: true });
  }
  const unknown = !checks.length;
  return {
    ok: checks.length ? checks.every((c) => c.pass) : null,
    unknown,
    checks,
    failures: checks.filter((c) => !c.pass),
    reason: unknown ? 'حدود المقاسات مش متسجلة في الإعدادات' : ''
  };
}

/** فحص كل وحدات أمر. */
export function checkOrderUnits(units = [], settings = {}) {
  const rows = units.map((u, i) => {
    const res = checkUnit(u, settings);
    return { index: i, name: u.name || `وحدة ${i + 1}`, ...res };
  });
  const failed = rows.filter((r) => r.ok === false);
  return {
    rows,
    failed,
    unknown: rows.filter((r) => r.unknown).length,
    ok: failed.length === 0,
    total: rows.length
  };
}
