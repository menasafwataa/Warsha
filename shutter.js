// الشيش الحصيرة (الرول): الأنواع، عدد الشرائح من الارتفاع، وتقرير الإكسسوارات لكل مقاس.
//
// عدد «سدة الشريحة» بيتحسب من الارتفاع (ارتفاع الشيشة ÷ خطوة الشريحة) — مش رقم ثابت.
// باقي الإكسسوارات كمياتها قواعد (ثابت / لكل شيشة / حسب العرض)، وكلها قابلة للتعديل من الإعدادات.

export const SHUTTER_TYPES = [
  { key: 'hinged', name: 'مفصلي / قلاب' },
  { key: 'overlap', name: 'متراكب' }
];

export const SLAT_TYPES = [
  { key: 'std', name: 'شريحة عادية' },
  { key: 'insulated', name: 'شريحة معزولة' },
  { key: 'perforated', name: 'شريحة مثقبة' }
];

// القواعد: fixed = رقم ثابت · slats = عدد الشرائح · width = حسب العرض
export const SHUTTER_DEFAULTS = {
  pitchCm: 3.2,           // خطوة الشريحة — ٩٠ سم ÷ ٣٫٢ = ٢٨ شريحة
  accessories: [
    { name: 'حمالة أمان', rule: 'fixed', value: 1 },
    { name: 'سدة الشريحة', rule: 'slats', value: 0 },
    { name: 'رولمان بلي', rule: 'fixed', value: 1 },
    { name: 'حامل الرولمان', rule: 'fixed', value: 1 },
    { name: 'كابية', rule: 'fixed', value: 1 },
    { name: 'خدين الصندوق', rule: 'fixed', value: 1 },
    { name: 'صاجة خد الصندوق', rule: 'fixed', value: 1 },
    { name: 'آلة التحريك', rule: 'fixed', value: 1 }
  ]
};

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** إعدادات الشيش من إعدادات الورشة مع الافتراضيات. */
export function shutterSettings(settings = {}) {
  const sh = (settings && settings.shutter) || {};
  const acc = Array.isArray(sh.accessories) && sh.accessories.length ? sh.accessories : SHUTTER_DEFAULTS.accessories;
  return {
    pitchCm: num(sh.pitchCm, SHUTTER_DEFAULTS.pitchCm) || SHUTTER_DEFAULTS.pitchCm,
    accessories: acc.map((a) => ({
      name: String(a.name || '').trim(),
      rule: ['fixed', 'slats', 'width'].includes(a.rule) ? a.rule : 'fixed',
      value: num(a.value, 1)
    }))
  };
}

/** عدد الشرائح من الارتفاع (سم). */
export function slatCount(heightCm, settings = {}) {
  const pitch = shutterSettings(settings).pitchCm;
  const h = num(heightCm);
  if (!(h > 0) || !(pitch > 0)) return 0;
  return Math.max(1, Math.floor(h / pitch));
}

/**
 * تقرير إكسسوارات لمقاس واحد.
 * بيرجع كل بند بكميته، والمجموع، والشرائح.
 */
export function shutterReport({ widthCm = 0, heightCm = 0 } = {}, settings = {}) {
  const cfg = shutterSettings(settings);
  const slats = slatCount(heightCm, settings);
  const w = num(widthCm);
  const rows = cfg.accessories.map((a) => {
    let qty = 0;
    if (a.rule === 'slats') qty = slats;
    else if (a.rule === 'width') qty = w > 0 ? Math.max(1, Math.round(w / 100)) : 0;
    else qty = a.value;
    return { name: a.name, rule: a.rule, qty };
  });
  return { slats, rows, total: rows.reduce((sum, r) => sum + r.qty, 0) };
}
