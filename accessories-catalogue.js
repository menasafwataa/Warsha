// كتالوج إكسسوارات جاهز — طبقة تحت (bundled)، وقايمة الورشة فوقه ومالهاش مساس.
// قاعدة الأمانة: مفيش كود ولا سعر متألّف. اللي منشور بيتكتب، واللي مش منشور null.

export const ACC_CHECKED = '2026-12-18';
export const ACC_NOTE = 'أنواع الإكسسوار الشائعة في ورش الألومنيال المصرية. الكود والسعر بيتسجلوا من الورشة — مفيش رقم متألّف.';

export const ACC_CATEGORIES = [
  { key: 'hinges', label: 'مفصلات' },
  { key: 'handles', label: 'مقابض' },
  { key: 'locks', label: 'كالون' },
  { key: 'wheels', label: 'عجل' },
  { key: 'mesh', label: 'شبك' },
  { key: 'silicone', label: 'سيلكون وكاوتش' },
  { key: 'clips', label: 'كلبسات' },
  { key: 'track', label: 'مجاري' },
  { key: 'pumps', label: 'طرمبات' },
  { key: 'other', label: 'متنوع' }
];

/** كل صنف: key · الاسم · التصنيف · الوحدة · كود ('' لو مش منشور) · سعر (null لو مش منشور) */
export const ACCESSORY_CATALOGUE = [
  // مفصلات
  { key: 'hinge_std', name: 'مفصلة عادية', category: 'hinges', unit: 'قطعة', code: '', price: null, linkKey: 'مفصلات' },
  { key: 'hinge_owl', name: 'مفصلة بومة', category: 'hinges', unit: 'قطعة', code: '', price: null, linkKey: 'مفصلات' },
  { key: 'hinge_hidden', name: 'مفصلة هيدن (مخفية)', category: 'hinges', unit: 'قطعة', code: '', price: null, linkKey: 'مفصلات' },
  { key: 'hinge_gun', name: 'مفصلة بندقية', category: 'hinges', unit: 'قطعة', code: '', price: null, linkKey: 'مفصلات' },
  { key: 'hinge_floor', name: 'مفصل أرضي', category: 'hinges', unit: 'قطعة', code: '', price: null, linkKey: 'مفصلات' },
  // مقابض
  { key: 'handle_std', name: 'مقبض عادي', category: 'handles', unit: 'قطعة', code: '', price: null, linkKey: 'مقبض' },
  { key: 'handle_packet', name: 'مقبض باكيت', category: 'handles', unit: 'قطعة', code: '', price: null, linkKey: 'مقبض' },
  { key: 'handle_big', name: 'مقبض كبير', category: 'handles', unit: 'قطعة', code: '', price: null, linkKey: 'مقبض' },
  { key: 'handle_chrome', name: 'مقبض كروم', category: 'handles', unit: 'قطعة', code: '', price: null, linkKey: 'مقبض' },
  // كالون
  { key: 'lock_std', name: 'كالون عادي', category: 'locks', unit: 'قطعة', code: '', price: null, linkKey: 'كالون' },
  { key: 'lock_double', name: 'كالون دبل', category: 'locks', unit: 'قطعة', code: '', price: null, linkKey: 'كالون' },
  { key: 'lock_key', name: 'كالون بمفتاح', category: 'locks', unit: 'قطعة', code: '', price: null, linkKey: 'كالون' },
  // عجل
  { key: 'wheel_single', name: 'عجلة سنجل', category: 'wheels', unit: 'قطعة', code: '', price: null, linkKey: 'عجل' },
  { key: 'wheel_double', name: 'عجلة دبل', category: 'wheels', unit: 'قطعة', code: '', price: null, linkKey: 'عجل' },
  // شبك
  { key: 'mesh_std', name: 'شبك عادي', category: 'mesh', unit: 'م²', code: '', price: null, linkKey: 'شبك_سقف' },
  { key: 'mesh_steel', name: 'شبك استانلس', category: 'mesh', unit: 'م²', code: '', price: null, linkKey: 'شبك' },
  { key: 'mesh_alu', name: 'شبك ألومنيوم', category: 'mesh', unit: 'م²', code: '', price: null, linkKey: 'شبك' },
  // سيلكون وكاوتش
  { key: 'silicone', name: 'سيلكون', category: 'silicone', unit: 'أنبوبة', code: '', price: null, linkKey: 'سيلكون' },
  { key: 'rubber', name: 'كاوتش زجاج', category: 'silicone', unit: 'م', code: '', price: null, linkKey: 'كاوتش' },
  { key: 'brush', name: 'شريط شعر (بريش)', category: 'silicone', unit: 'م', code: '', price: null },
  // متنوع
  { key: 'clip', name: 'كليبس', category: 'clips', unit: 'قطعة', code: '', price: null, linkKey: 'كليبس' },
  { key: 'track', name: 'مجري', category: 'track', unit: 'م', code: '', price: null, linkKey: 'مجري' },
  { key: 'pump', name: 'طرمبة (ماكينة سحاب)', category: 'pumps', unit: 'قطعة', code: '', price: null }
];

/**
 * سطور إعدادات أولية من الكتالوج — الأسعار فاضية والورشة تحطها.
 * المعرّف مشتق من الكود (ac-<key>) وثابت: تحميل الكتالوج مرتين ما بيعملش صنفين،
 * وكل صنف له معرّف لوحده عشان المخزون ما يختلطش (ده كان بيخلي ٢٣ صنف بمعرّف واحد).
 */
export function accCatalogueSeeds() {
  return ACCESSORY_CATALOGUE.map((a) => ({
    id: `ac-${a.key}`,
    key: a.key, name: a.name, category: a.category, unit: a.unit, code: a.code || '',
    price: a.price == null ? 0 : a.price, pricePublished: a.price != null,
    // الربط بأمر الشغل: مفتاح الإكسسوار اللي الوحدات بتطلبه فعلاً (needsForItems).
    // من غير الربط ده الصنف بيبقى ديكور — مش بيظهر في نواقص أي أمر ولا في تكلفته.
    linkType: a.linkKey ? 'accessory' : null,
    linkKey: a.linkKey || null,
    stock: 0, photo: '', bundled: true
  }));
}

export function searchAccessories(q, list = ACCESSORY_CATALOGUE) {
  const s = String(q || '').trim();
  if (!s) return list;
  return list.filter((a) => a.name.includes(s) || String(a.code || '').includes(s));
}
