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
  // الخامة اللي ليها قطاعاتها: الافتراضي لازم يكون من قطاعاتها هي.
  // الخامة اللي مالهاش: بتورث افتراضي الألوميتال (PS صغير للسحّاب... مش أول قطاع في القايمة).
  const ownProfiles = !!m.profileSystems;
  out.defaultProfileSystem = m.defaultProfileSystem
    || (ownProfiles ? Object.keys(m.profileSystems)[0] : settings.defaultProfileSystem)
    || Object.keys(out.profileSystems)[0];
  out.defaultProfileSystemByType = m.defaultProfileSystemByType
    || (ownProfiles ? null : settings.defaultProfileSystemByType)
    || Object.fromEntries(Object.keys(out.systems).map((t) => [t, out.defaultProfileSystem]));
  return out;
}

/** الخامة دي معرّفة بأرقام تقديرية ولا منشورة؟ */
export const materialIsEstimated = (settings, key) => !!(materialOf(settings, key).estimated);
