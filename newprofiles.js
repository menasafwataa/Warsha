// أنظمة قطاعات بيطلبها السوق ومش موجودة عندنا — تتضاف كبيانات، مش أرقام من عندي.
//
// القاعدة اللي ماشي عليها: أي رقم تخصيم لازم يكون له مصدر مكتوب. عشان كده:
//   - كاترا برو (UPVC): الأرقام مطبوعة في دليل التخصيمات الرسمي بتاعهم، وبتتضاف بمصدرها
//     ولينك الدليل. بس **أساسها مختلف**: كاترا بيخصم من الفتحة، والحلق = الفتحة + 116 مم،
//     فالنظام بيتضاف بعلامة `basisConfirm: true` ورسالة تقول للورشة تتأكد من الأساس قبل
//     ما تحسب عليه.
//   - الألمنيوم الإماراتي / اليمني / Z بدون باكت: مفيش جدول منشور ليهم في اللي جمعناه،
//     فبيتضافوا كاسم ونوع خامة بس، من غير أي رقم — حالة «عرف ورش» ولازم الورشة تسجل
//     أرقامها. البرنامج ما بيخترعش رقم عشان الشاشة تبقى مليانة.
//
// كل نظام متضاف بياخد `source` و`sourceLabel` و`sourceUrl` عشان يظهر على الشاشة من فين.

const CM = (mm) => Math.round((mm / 10) * 100) / 100;

export const KATRA_DOC = 'http://katrapro.com/wp-content/uploads/2025/07/تخصيمات_كاترا-برو_معتمد-1-_1-8-2025.pdf';

export const NEW_PROFILES = [
  {
    key: 'katra_s120',
    name: 'كاترا برو Red S120 — جرار درفتين (UPVC)',
    vendor: 'Katra Pro',
    material: 'pvc',
    widthMm: 120,
    suits: ['sliding'],
    basis: 'opening',
    basisNote: 'كاترا بيخصم من **الفتحة**، والحلق نفسه = الفتحة + ١١٦ مم في العرض والارتفاع. لو البرنامج بياخد مقاس الحلق كأساس، الأرقام دي هتطلع غلط ٥٨ مم في كل اتجاه.',
    source: 'published',
    sourceLabel: 'دليل تخصيمات كاترا برو المعتمد (تطوير ٢٠٢٥-٠٧-٢٧)',
    sourceUrl: KATRA_DOC,
    formulas: { sashW: '(عرض الفتحة + 14) / 2', sashH: 'ارتفاع الفتحة − 72' },
    glass: 'غير مطبوع في الدليل',
    rules: {
      sliding: {
        2: {
          source: 'official',
          sourceLabel: 'دليل تخصيمات كاترا برو — جرار درفتين S120: (عرض الفتحة + 14)/2 · ارتفاع الفتحة − 72',
          sashW: { base: 'W', offset: CM(14), div: 2 },
          sashH: { base: 'H', offset: -CM(72) }
        }
      }
    },
    basisConfirm: true
  },
  {
    key: 'katra_c70',
    name: 'كاترا برو Red C70 — مفصلي درفتين (UPVC)',
    vendor: 'Katra Pro',
    material: 'pvc',
    widthMm: 70,
    suits: ['casement'],
    basis: 'opening',
    basisNote: 'نفس أساس كاترا: الخصم من الفتحة والحلق = الفتحة + ١١٦ مم.',
    source: 'published',
    sourceLabel: 'دليل تخصيمات كاترا برو المعتمد (تطوير ٢٠٢٥-٠٧-٢٧)',
    sourceUrl: KATRA_DOC,
    formulas: { sashW: '(عرض الفتحة − 60) / 2', sashH: 'ارتفاع الفتحة − 52' },
    glass: 'غير مطبوع في الدليل',
    rules: {
      casement: {
        2: {
          source: 'official',
          sourceLabel: 'دليل تخصيمات كاترا برو — مفصلي درفتين C70: (عرض الفتحة − 60)/2 · ارتفاع الفتحة − 52',
          sashW: { base: 'W', offset: -CM(60), div: 2 },
          sashH: { base: 'H', offset: -CM(52) }
        }
      }
    },
    basisConfirm: true
  },
  {
    key: 'uae_aluminium',
    name: 'ألمنيوم إماراتي',
    vendor: 'Emirates Aluminium',
    material: 'aluminium',
    widthMm: null,
    suits: ['sliding', 'casement', 'door'],
    basis: null,
    basisNote: 'مفيش جدول تخصيم منشور ليه في اللي جمعناه. اتضاف كاسم وخامة بس — سجّل أرقامه من الكتالوج اللي معاك أو من أرقام ورشتك، والبرنامج هيقول «مش متسجل» لحد ما تسجلها.',
    source: 'workshop',
    sourceLabel: 'عرف ورش — مفيش جدول منشور',
    sourceUrl: null,
    formulas: {},
    glass: 'غير معروف',
    rules: {},
    basisConfirm: false,
    needsNumbers: true
  },
  {
    key: 'yemeni_aluminium',
    name: 'ألمنيوم يمني',
    vendor: 'يمني',
    material: 'aluminium',
    widthMm: null,
    suits: ['sliding', 'casement', 'door'],
    basis: null,
    basisNote: 'مفيش جدول تخصيم منشور. اتضاف كاسم وخامة بس، والأرقام تتسجل من الورشة.',
    source: 'workshop',
    sourceLabel: 'عرف ورش — مفيش جدول منشور',
    sourceUrl: null,
    formulas: {},
    glass: 'غير معروف',
    rules: {},
    basisConfirm: false,
    needsNumbers: true
  },
  {
    key: 'z_no_pocket',
    name: 'Z بدون باكت',
    vendor: '',
    material: 'aluminium',
    widthMm: null,
    suits: ['sliding'],
    basis: null,
    basisNote: 'النظام ده بيتعرف بشكل الضلفة (بدون باكت) مش برقم قطاع. مفيش جدول منشور — سجّل الأرقام من الورشة.',
    source: 'workshop',
    sourceLabel: 'عرف ورش — مفيش جدول منشور',
    sourceUrl: null,
    formulas: {},
    glass: 'غير معروف',
    rules: {},
    basisConfirm: false,
    needsNumbers: true
  }
];

/** الأنظمة اللي لسه مش مضافة لإعدادات الورشة. */
export function pendingProfiles(settings = {}) {
  const have = settings.profileSystems || {};
  return NEW_PROFILES.filter((p) => !have[p.key]);
}

/** تحويل مدخل الكتالوج لنظام في الإعدادات (بنفس شكل profileSystems). */
export function toProfileSystem(entry = {}) {
  return {
    name: entry.name,
    vendor: entry.vendor || '',
    code: '',
    material: entry.material || 'aluminium',
    widthMm: entry.widthMm || null,
    source: entry.source || 'workshop',
    sourceLabel: entry.sourceLabel || '',
    sourceUrl: entry.sourceUrl || null,
    basis: entry.basis || null,
    ...(entry.basis==='opening' ? {frameGrowMm:116,strictDeductions:true,deductionId:entry.key} : {}),
    basisNote: entry.basisNote || '',
    needsNumbers: !!entry.needsNumbers,
    pricePerKg: null, pricePerM: null, weightPerM: null,
    weights: {}, weightsSource: 'unset',
    barLengthMm: 6000, bundleBars: null,
    visual: { frameMm: entry.widthMm || 60, sashMm: 45, depthMm: entry.widthMm || 60 },
    note: entry.basisNote || '',
    suits: entry.suits || [],
    rules: JSON.parse(JSON.stringify(entry.rules || {}))
  };
}

/** إضافة نظام لنسخة إعدادات جديدة (مفيش تحويل على الأصل). */
export function addProfile(settings = {}, entry = {}) {
  const next = JSON.parse(JSON.stringify(settings));
  next.profileSystems = next.profileSystems || {};
  next.profileSystems[entry.key] = toProfileSystem(entry);
  return next;
}

/** هل النظام ده محتاج أرقام قبل ما يتحسب عليه؟ */
export function profileNeedsNumbers(ps = {}) {
  if (ps.needsNumbers) return true;
  const rules = ps.rules || {};
  return !Object.keys(rules).some((k) => Object.keys(rules[k] || {}).length > 0);
}

/** ملخّص للنص اللي بيتقال للورشة وقت الإضافة. */
export function profileAddWarning(entry = {}) {
  const bits = [];
  if (entry.basisConfirm) bits.push('اتأكد إن الأساس صح: كاترا بيخصم من الفتحة، والحلق = الفتحة + ١١٦ مم.');
  if (entry.needsNumbers) bits.push('مفيش أرقام منشورة — النظام بيتضاف كاسم وخامة، وأرقامه بتتسجل من عندك.');
  if (entry.sourceUrl) bits.push(`المصدر: ${entry.sourceLabel}`);
  return bits.join(' ');
}
