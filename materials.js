// الخامة بُعد في البرنامج: ألوميتال، PVC، وأي خامة تتحط من الإعدادات.
// كل خامة ليها قطاعاتها (أوزان وسعر كيلو)، وأنواع شغلها، وسعر مترها الافتراضي.
//
// القطاعات وأنواع الشغل الأساسية في settings.profileSystems و settings.systems هي بتاعة الألوميتال.
// الخامة اللي ليها profileSystems أو systems بتاعتها بتغلب، والباقي بيورث من الأساس —
// عشان إضافة خامة جديدة ماتكسرش الألوميتال ولا تحتاج كود.
//
// settingsForMaterial() بترجع إعدادات جاهزة للمحرك: المحرك مابيعرفش حاجة عن الخامات،
// بيفضل بيقرا systems/profileSystems/glass/accessories زي ما هو.

const clone = (o) => JSON.parse(JSON.stringify(o));

export function materialList(settings) {
  return Object.entries(settings.materials || {}).map(([key, m]) => ({
    key, name: m.name || key, salePerM2: m.salePerM2 || 0,
    pricePerKg: m.pricePerKg != null ? m.pricePerKg : null,
    estimated: !!m.estimated, profiles: Object.keys(m.profileSystems || settings.profileSystems || {}).length
  }));
}

export function materialOf(settings, key) {
  const m = (settings.materials || {})[key];
  return m || { name: key };
}

/** إعدادات المحرك للخامة دي. */
export function settingsForMaterial(settings, key) {
  const m = (settings.materials || {})[key];
  if (!m) return settings;
  const out = {
    ...settings,
    profileSystems: m.profileSystems ? { ...m.profileSystems } : settings.profileSystems,
    systems: m.systems ? { ...m.systems } : settings.systems,
    glass: m.glass ? { ...m.glass } : settings.glass,
    accessories: m.accessories ? { ...m.accessories } : settings.accessories,
    labour: m.labour ? { ...m.labour } : settings.labour,
    // سعر متر الخامة لو متسجل، وإلا سعر الورشة العام (صفر معناه مش متسجل مش سعر)
    pricing: { ...settings.pricing, salePerM2: m.salePerM2 > 0 ? m.salePerM2 : settings.pricing.salePerM2 }
  };
  // Aluminium and PVC: الورشة هي اللي بتختار سلسلتها. بس ورشة جديدة مش هتقف —
  // بتاخد «سلسلة البداية» من الخامة (الجامبو ١٠٠ للألوميتال، كاترا ١٢٠ للـPVC)،
  // وطول ما السلاسل مش متأكدة الوسم «تقديري — السلسلة دي مش متأكدة» لاصق بالرقم.
  const selectable = key==='aluminium' || key==='pvc';
  const ownProfiles = !!m.profileSystems;
  const unconfirmed = settings.profileChoicesConfirmed !== true;
  const startingProfile = m.defaultProfileSystem || null;
  out.defaultProfileSystem = unconfirmed
    ? (startingProfile || (selectable ? null : settings.defaultProfileSystem) || null)
    : (selectable ? null : m.defaultProfileSystem || (!ownProfiles ? settings.defaultProfileSystem : null) || null);
  out.defaultProfileSystemByType = selectable && settings.profileChoicesConfirmed!==true ? {} :
    (key==='aluminium' ? settings.defaultProfileSystemByType : m.defaultProfileSystemByType || (!ownProfiles ? settings.defaultProfileSystemByType : null)) || {};
  return out;
}

/** الخامة دي معرّفة بأرقام تقديرية ولا منشورة؟ */
export const materialIsEstimated = (settings, key) => !!(materialOf(settings, key).estimated);
