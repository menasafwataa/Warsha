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
    fillerGapCm: num(k.fillerGapCm, KITCHEN_DEFAULTS.fillerGapCm)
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
