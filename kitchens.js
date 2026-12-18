// إعدادات وحدات المطبخ: النوع والتجميع وتحميع الدرج وقطاع الرف وخصومات الدرف
// وسماكات الألواح وخلوص الحشو والمقبض المدمج وقطاع الدرفة وتفاصيل الركنة.
//
// كل القيم بتتحفظ مع إعدادات الورشة (settings.kitchen)، وقابلة للتعديل من الشاشة،
// وبتتحسب وقت الشغل — فالأوامر القديمة ما بتتغيّرش لما الإعداد يتغيّر.

export const KITCHEN_DEFAULTS = {
  unitType: 'full',          // full = وحدة كاملة · counter = وش رخام
  assembly: 'straight',      // straight = عدل · freeHead = رأس حرية
  drawerTrim: 'straight',    // straight = عدل · bevel45 = مشطوف ٤٥
  shelfProfile: 'shelf',     // shelf = قطاع رف · sk = SK عليه
  trimMm: 25,                // التصديم من كل ناحية
  doorWidthTrimMm: 25,       // خصم عرض الدرفة من الداخل
  doorHeightTrimMm: 25,      // خصم ارتفاع الدرفة من الداخل
  diffThickness: false,      // سماكة مختلفة للأرضيات والأرفف
  thicknessMm: { side: 18, shelf: 18, floor: 18, back: 6, door: 18 },
  fillerGapCm: 4,            // خلوص حشو الوحدات
  sashSizeCm: 5,             // مقاس السواس (بيستخدم في حساب القص)
  barInCut: false,           // إضافة مقاس البار للتقطيع
  integratedHandle: false,   // مقبض بيلت إن
  lowClearance: false,       // يفضّل الخلوص المنخفض في حساب ارتفاع الدرفة
  doorProfile: '3d',
  corner: { lengthCm: 20, widthCm: 20, heightCm: 85, wallAngleDeg: 90 }
};

export const KITCHEN_OPTIONS = {
  unitType: [['full', 'وحدة كاملة'], ['counter', 'وش رخام']],
  assembly: [['straight', 'عدل'], ['freeHead', 'رأس حرية']],
  drawerTrim: [['straight', 'عدل'], ['bevel45', 'مشطوف ٤٥']],
  shelfProfile: [['shelf', 'قطاع رف'], ['sk', 'SK عليه']],
  doorProfile: [['3d', '3D'], ['swing', 'ضلف دوران'], ['straight', 'ضلف عدل'], ['classic', 'كلاسيك'], ['neoclassic', 'نيوكلاسيك'], ['h1', 'H1 دفة'], ['dora', 'دورة'], ['sms8', 'سمس ٨'], ['star', 'استار'], ['ghost', 'شبح'], ['souri4', 'سوري ٤سم']]
};

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** إعدادات المطبخ من إعدادات الورشة، مع الافتراضيات للناقص. */
export function kitchenSettings(settings = {}) {
  const k = (settings && settings.kitchen) || {};
  const t = k.thicknessMm || {};
  const c = k.corner || {};
  return {
    ...KITCHEN_DEFAULTS,
    ...k,
    thicknessMm: { ...KITCHEN_DEFAULTS.thicknessMm, ...t },
    corner: { ...KITCHEN_DEFAULTS.corner, ...c },
    trimMm: num(k.trimMm, KITCHEN_DEFAULTS.trimMm),
    doorWidthTrimMm: num(k.doorWidthTrimMm, KITCHEN_DEFAULTS.doorWidthTrimMm),
    doorHeightTrimMm: num(k.doorHeightTrimMm, KITCHEN_DEFAULTS.doorHeightTrimMm),
    fillerGapCm: num(k.fillerGapCm, KITCHEN_DEFAULTS.fillerGapCm),
    sashSizeCm: num(k.sashSizeCm, KITCHEN_DEFAULTS.sashSizeCm),
    barInCut: !!k.barInCut
  };
}

/**
 * مقاس الدرفة من مقاس الوحدة: بنقص التصديم من الناحيتين + الخصم الداخلي،
 * وبيراعي الخلوص المنخفض لو المقبض مدمج.
 */
export function doorSize(unitWidthCm, unitHeightCm, settings = {}) {
  const k = kitchenSettings(settings);
  const trim = k.trimMm / 10;                 // مم ← سم
  const innerW = k.doorWidthTrimMm / 10;
  const innerH = k.doorHeightTrimMm / 10;
  let w = num(unitWidthCm) - trim * 2 - innerW;
  let h = num(unitHeightCm) - trim * 2 - innerH;
  // المقبض المدمج بياخد شريحة من فوق الدرفة — الخلوص المنخفض بيقلّلها
  if (k.integratedHandle) h -= (k.lowClearance ? 1 : 2);
  return { wCm: Math.max(0, Math.round(w * 10) / 10), hCm: Math.max(0, Math.round(h * 10) / 10) };
}

/** سماكة اللوح المستخدمة لجزء معيّن (بتختلف لو الخيار مفعّل). */
export function partThicknessMm(part, settings = {}) {
  const k = kitchenSettings(settings);
  const t = k.thicknessMm || {};
  if (!k.diffThickness && (part === 'shelf' || part === 'floor')) return t.side || 18;
  return num(t[part], 18);
}

/** مساحة الركنة بالسنتيمتر المربع مع زاوية الحائط (٩٠° = مربع). */
export function cornerAreaCm2(settings = {}) {
  const c = kitchenSettings(settings).corner;
  const a = num(c.lengthCm) * num(c.widthCm);
  const deg = num(c.wallAngleDeg, 90);
  // الزاوية غير القائمة بتغيّر مساحة المثلث المقطوع من الركنة
  const factor = deg >= 90 ? 1 : Math.max(0.5, deg / 90);
  return Math.round(a * factor * 10) / 10;
}

// ===== قوالب الوحدات المجمعة =====
// الوحدة المجمعة = مجموعة أجزاء بأبعادها وعددها (جنب، رف، أرضية، ظهرية، درفة، مقبض…).
// القالب بيتحفظ في إعدادات الورشة، وبيستخدمه المستخدم بعدين من غير ما يكتب المقاسات تاني.

export const PART_ROLES = [
  { key: 'side', name: 'جنب' },
  { key: 'shelf', name: 'رف' },
  { key: 'floor', name: 'أرضية' },
  { key: 'back', name: 'ظهرية' },
  { key: 'door', name: 'درفة' },
  { key: 'handle', name: 'مقبض' },
  { key: 'rail', name: 'وزرة' },
  { key: 'other', name: 'تاني' }
];

/** قالب جديد: الاسم + الأجزاء. بيرجع نسخة نظيفة صالحة للحفظ. */
export function unitTemplate({ name = '', parts = [] } = {}) {
  const clean = (parts || []).map((p) => ({
    role: PART_ROLES.some((r) => r.key === p.role) ? p.role : 'other',
    name: String(p.name || '').trim(),
    wCm: num(p.wCm, 0),
    hCm: num(p.hCm, 0),
    count: Math.max(1, Math.round(num(p.count, 1))),
    lengthCm: p.lengthCm == null || p.lengthCm === '' ? null : num(p.lengthCm, 0)
  })).filter((p) => (p.wCm > 0 && p.hCm > 0) || (p.lengthCm > 0));
  return {
    id: `tpl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(name || '').trim() || 'وحدة مجمعة',
    parts: clean,
    createdAt: new Date().toISOString()
  };
}

/** مساحة القالب بالسنتيمتر المربع (الأجزاء اللي ليها عرض وارتفاع). */
export function templateAreaCm2(tpl = {}) {
  const a = (tpl.parts || []).reduce((sum, p) => sum + (num(p.wCm, 0) * num(p.hCm, 0) * Math.max(1, Math.round(num(p.count, 1)))), 0);
  return Math.round(a * 10) / 10;
}

/** ملخص قصير للقالب: عدد الأجزاء وأنواعها. */
export function templateSummary(tpl = {}) {
  const counts = new Map();
  for (const p of tpl.parts || []) counts.set(p.role, (counts.get(p.role) || 0) + Math.max(1, Math.round(num(p.count, 1))));
  return [...counts.entries()].map(([role, n]) => `${(PART_ROLES.find((r) => r.key === role) || { name: role }).name} ${n}`).join(' · ');
}
