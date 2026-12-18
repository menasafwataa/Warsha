// كتالوج الزجاج — أنواع مستخدمة في ورش الألومنيال المصرية.
// قاعدة الأمانة (زي colour-catalogue): مفيش رقم متألّف.
// السماكات القياسية المتاحة في السوق المصري مذكورة كـ«متاح» مش كسعر،
// وأي سعر مش منشور بيتسجل null والورشة تحط سعرها.

export const GLASS_CHECKED = '2026-12-18';
export const GLASS_NOTE = 'الأنواع والسماكات المتاحة في السوق المصري. السعر بيتسجل من الورشة — مفيش سعر متألّف هنا.';

export const GLASS_USES = [
  { key: 'window', label: 'شبابيك' },
  { key: 'door', label: 'أبواب' },
  { key: 'facade', label: 'واجهات' },
  { key: 'rail', label: 'درابزين' },
  { key: 'shower', label: 'كبائن شاور' }
];

/** الأنواع: key · الاسم · السماكات المتاحة (مم) · الاستخدامات · ملاحظة */
export const GLASS_CATALOGUE = [
  {
    key: 'securit', name: 'سيكوريت (مقسّى)', thicknesses: [6, 8, 10, 12],
    uses: ['window', 'door', 'facade', 'rail', 'shower'],
    note: 'بيتقسّى حراريًا وبينكسر لحبيبات صغيرة — الأكثر استخدامًا في الأبواب والواجهات.'
  },
  {
    key: 'double', name: 'دبل جلاس (عازل)', thicknesses: [4, 6, 8],
    uses: ['window', 'facade'],
    note: 'لوحين بينهم فراغ هواء أو غاز — عزل حراري وصوتي، وبيتصنّع بمقاس.'
  },
  {
    key: 'laminated', name: 'لاميناتد (ملصّق)', thicknesses: [6, 8, 10],
    uses: ['window', 'door', 'facade', 'rail'],
    note: 'لوحين بينهم طبقة بلاستيك — بيمسك الشظايا لو اتكسر (أمان).'
  },
  {
    key: 'reflect', name: 'ريفلكت (عاكس)', thicknesses: [4, 6],
    uses: ['window', 'facade'],
    note: 'طبقة عاكسة بتقلل الحرارة والخصوصية من برّه.'
  },
  {
    key: 'frosted', name: 'مصنفر (مطفي)', thicknesses: [4, 6],
    uses: ['window', 'door', 'shower'],
    note: 'سطح مطفي بيخفي الرؤية مع تمرير الضوء.'
  },
  {
    key: 'milky', name: 'حليبي', thicknesses: [4, 6],
    uses: ['window', 'door'],
    note: 'لون حليبي كامل — خصوصية تامة.'
  },
  {
    key: 'patterned', name: 'مشجر', thicknesses: [4, 6],
    uses: ['window', 'door'],
    note: 'نقشة على السطح (شجر/خطوط) للخصوصية والديكور.'
  },
  {
    key: 'clear', name: 'سادة (شفاف)', thicknesses: [3, 4, 5, 6],
    uses: ['window', 'door'],
    note: 'الزجاج العادي الشفاف — أرخص نوع.'
  }
];

/** أنواع الزجاج المقترحة كسطور إعدادات أولية (سعرها null = الورشة تحطه). */
export function glassSeeds() {
  const out = [];
  for (const g of GLASS_CATALOGUE) {
    for (const mm of g.thicknesses) {
      out.push({ key: `${g.key}_${mm}`, name: `${g.name} ${mm} مم`, thicknessMm: mm, pricePerM2: null, family: g.key });
    }
  }
  return out;
}

/** كلمات كل عائلة زجاج — عشان نعرف إن «سيكوريت ٨ مم» هو نفس «زجاج سيكوريت ٨» */
export const GLASS_FAMILY_WORDS = {
  securit: ['سيكوريت', 'سكوريت', 'مقسى', 'مقسّى'],
  clear: ['سادة', 'شفاف', 'عادي'],
  reflective: ['عاكس', 'ريفلكت'],
  frosted: ['مصنفر', 'مطفي'],
  milky: ['حليبي', 'لبني'],
  double: ['دبل', 'مزدوج'],
  single: ['سنجل', 'مفرد']
};

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const normName = (s) => String(s || '')
  .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
  .replace(/[()]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

/**
 * الصنف ده موجود أصلًا في إعدادات الورشة؟ (بالاسم الموحّد + السماكة، مش بالمفتاح الحرفي)
 * «أضف الكل» كان بيضيف ٢٢ صنف ٩ منهم نفس الموجود باسم تاني وبسعر صفر —
 * والصنف المكرر بسعر صفر بيقفل سعر الأمر (الزجاج ١٬٥٧٦٫٧٢ → ٠).
 */
export function glassSeedExists(seed, existing = {}) {
  const rows = Object.entries(existing || {}).map(([k, v]) => ({
    key: k, name: normName(v && v.name ? v.name : k),
    thicknessMm: v && v.thicknessMm != null ? Number(v.thicknessMm) : null
  }));
  const words = GLASS_FAMILY_WORDS[seed.family] || [];
  const seedHead = normName(String(seed.name || '').split(' ')[0]);
  return rows.some((g) => {
    const th = g.thicknessMm != null ? g.thicknessMm : Number((g.name.match(/(\d+)/) || [])[1]);
    if (Number(th) !== Number(seed.thicknessMm)) return false;
    return words.some((w) => g.name.includes(normName(w))) || (!!seedHead && g.name.includes(seedHead));
  });
}

/** بحث بسيط بالاسم أو السماكة. */
export function searchGlass(q, list = GLASS_CATALOGUE) {
  const s = String(q || '').trim();
  if (!s) return list;
  return list.filter((g) => g.name.includes(s) || g.thicknesses.some((t) => String(t) === s));
}
