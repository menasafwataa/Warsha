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
const U_ALUMITAL = 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/';
const U_PS4800 = 'https://alumital.org/تخصيمات-الالوميتال-تخصيم-قطاع-الومنى/';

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
    sourceLabel: 'دليل تخصيمات كاترا برو المعتمد (تطوير ٢٧ يوليو ٢٠٢٥)',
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
    sourceLabel: 'دليل تخصيمات كاترا برو المعتمد (تطوير ٢٧ يوليو ٢٠٢٥)',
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
  },

  // ===== من الملف المرجعي (١٧ ديسمبر ٢٠٢٦): قطاعات كانت ناقصة، بأرقام ورشية بمصدرها =====
  {
    key: 'ps4800_door', name: 'PS 4800 — باب مفصلي', vendor: 'السلام', material: 'aluminium', widthMm: 45,
    suits: ['door'], deductionId: 'ps4800', strict: true,
    source: 'workshop', sourceLabel: 'الملف المرجعي — PS 4800 بكودات القطاعات (باب)', sourceUrl: U_PS4800,
    formulas: { sashW: 'باب ٢ ضلفة: (W − 45) / 2 · باب ١ ضلفة: W − 42', sashH: 'H − 26' },
    glass: 'خصم الزجاج مش موجود في المصدر',
    rules: {
      door: {
        2: { source: 'workshop', sourceLabel: 'PS 4800 باب ٢ ضلفة — (W − 45) / 2 · H − 26', sashW: { base: 'W', offset: -4.5, div: 2 }, sashH: { base: 'H', offset: -2.6 } },
        1: { source: 'workshop', sourceLabel: 'PS 4800 باب ١ ضلفة — W − 42 · H − 26', sashW: { base: 'W', offset: -4.2 }, sashH: { base: 'H', offset: -2.6 } }
      }
    }
  },
  {
    key: 'ps4800_window', name: 'PS 4800 — شباك مفصلي', vendor: 'السلام', material: 'aluminium', widthMm: 45,
    suits: ['casement'], deductionId: 'ps4800', strict: true,
    source: 'workshop', sourceLabel: 'الملف المرجعي — PS 4800 بكودات القطاعات (شباك)', sourceUrl: U_PS4800,
    formulas: { sashW: 'شباك ١: W − 42 · شباك ٢: (W − 45) / 2', sashH: 'H − 42' },
    glass: 'خصم الزجاج مش موجود في المصدر',
    rules: {
      casement: {
        1: { source: 'workshop', sourceLabel: 'PS 4800 شباك ١ ضلفة — W − 42 · H − 42', sashW: { base: 'W', offset: -4.2 }, sashH: { base: 'H', offset: -4.2 } },
        2: { source: 'workshop', sourceLabel: 'PS 4800 شباك ٢ ضلفة — (W − 45) / 2 · H − 42', sashW: { base: 'W', offset: -4.5, div: 2 }, sashH: { base: 'H', offset: -4.2 } }
      }
    }
  },
  {
    key: 'saad_casement', name: 'السعد — مفصلي', vendor: '—', material: 'aluminium', widthMm: 80,
    suits: ['casement'], deductionId: 'saad', strict: true,
    source: 'workshop', sourceLabel: 'الملف المرجعي — تخصيمات ورشية للسعد (مفصلي)', sourceUrl: U_ALUMITAL,
    formulas: { sashW: 'مفصلي ١: L + 12 · مفصلي ٢: (L + 30) / 2', sashH: 'H + 12' },
    glass: 'خصم الزجاج مش موجود في المصدر',
    rules: {
      casement: {
        1: { source: 'workshop', sourceLabel: 'السعد مفصلي ١ ضلفة — L + 12 · H + 12', sashW: { base: 'W', offset: 1.2 }, sashH: { base: 'H', offset: 1.2 } },
        2: { source: 'workshop', sourceLabel: 'السعد مفصلي ٢ ضلفة — (L + 30) / 2 · H + 12', sashW: { base: 'W', offset: 3, div: 2 }, sashH: { base: 'H', offset: 1.2 } }
      }
    }
  },
  {
    key: 'saad_door', name: 'السعد — باب مفصلي', vendor: '—', material: 'aluminium', widthMm: 80,
    suits: ['door'], deductionId: 'saad', strict: true,
    source: 'workshop', sourceLabel: 'الملف المرجعي — باب مفصلي ضلفة واحدة (السعد)', sourceUrl: U_ALUMITAL,
    formulas: { sashW: 'L + 12', sashH: 'H − 5' },
    glass: 'خصم الزجاج مش موجود في المصدر',
    rules: {
      door: {
        1: { source: 'workshop', sourceLabel: 'السعد باب مفصلي ١ ضلفة — L + 12 · H − 5', sashW: { base: 'W', offset: 1.2 }, sashH: { base: 'H', offset: -0.5 } }
      }
    }
  },
  {
    key: 'valve_large', name: 'فالف كبير (يُرجَّح V170)', vendor: 'فالفيه (القباري)', material: 'aluminium', widthMm: 100,
    suits: ['sliding'], deductionId: 'valve', strict: true,
    source: 'workshop', sourceLabel: 'الملف المرجعي — فالف كبير (ورشي)', sourceUrl: U_ALUMITAL,
    formulas: { sashW: '٢ ضلفة: (L + 22) / 2 · ٤ ضلفة: (L + 90) / 4', sashH: 'H − 60' },
    glass: 'الضلفة − 98 مم (٩٨ مم عرضًا وارتفاعًا)',
    rules: {
      sliding: {
        2: { source: 'workshop', sourceLabel: 'فالف كبير ٢ ضلفة — (L + 22) / 2 · H − 60 · زجاج الضلفة − 98', sashW: { base: 'W', offset: 2.2, div: 2 }, sashH: { base: 'H', offset: -6 }, glassW: { base: 'sashW', offset: -9.8 }, glassH: { base: 'sashH', offset: -9.8 } },
        4: { source: 'workshop', sourceLabel: 'فالف كبير ٤ ضلفة — (L + 90) / 4 · H − 60 · زجاج الضلفة − 98', sashW: { base: 'W', offset: 9, div: 4 }, sashH: { base: 'H', offset: -6 }, glassW: { base: 'sashW', offset: -9.8 }, glassH: { base: 'sashH', offset: -9.8 } }
      }
    }
  },
  {
    key: 'valve_mini', name: 'ميني فالف (يُرجَّح MV100)', vendor: 'فالفيه (القباري)', material: 'aluminium', widthMm: 60,
    suits: ['sliding'], deductionId: 'valve_mini', strict: true,
    source: 'workshop', sourceLabel: 'الملف المرجعي — ميني فالف (ورشي)', sourceUrl: U_ALUMITAL,
    formulas: { sashW: '٢ ضلفة: L / 2 · ٤ ضلفة: (L + 45) / 4', sashH: 'H − 54' },
    glass: 'خصم الزجاج مش موجود في المصدر',
    rules: {
      sliding: {
        2: { source: 'workshop', sourceLabel: 'ميني فالف ٢ ضلفة — L / 2 · H − 54', sashW: { base: 'W', offset: 0, div: 2 }, sashH: { base: 'H', offset: -5.4 } },
        4: { source: 'workshop', sourceLabel: 'ميني فالف ٤ ضلفة — (L + 45) / 4 · H − 54', sashW: { base: 'W', offset: 4.5, div: 4 }, sashH: { base: 'H', offset: -5.4 } }
      }
    }
  },

  // ===== قطاعات مالهاش أي أرقام منشورة: بتتضاف كبطاقة فاضية =====
  {
    key: 'volcano70', name: 'فولكانو 70', vendor: 'الدولية 21', material: 'aluminium', widthMm: 92,
    suits: ['sliding'], source: 'workshop',
    sourceLabel: 'مفيش جدول تخصيم منشور — دليل التصنيع من الدولية ٢١ أو إكستروكوت',
    sourceUrl: 'https://msquareeg.com/ar/guides/volcano-aluminium-systems-al-dawlia/',
    basisNote: 'التخصيم مش موجود في أي مصدر عام. عرض الحلق ٩٢ مم رقم ورشي والمصدر نفسه بيحذّر إنه مش من الكتالوج. البطاقة بتتضاف فاضية وأرقامها من الورشة.',
    formulas: {}, glass: 'غير معروف', rules: {}, needsNumbers: true
  },
  {
    key: 'volcano120', name: 'فولكانو 120', vendor: 'الدولية 21', material: 'aluminium', widthMm: 118,
    suits: ['sliding'], source: 'workshop',
    sourceLabel: 'مفيش جدول تخصيم منشور — دليل التصنيع من الدولية ٢١ أو إكستروكوت',
    sourceUrl: 'https://msquareeg.com/ar/guides/volcano-aluminium-systems-al-dawlia/',
    basisNote: 'التخصيم مش موجود في أي مصدر عام. عرض الحلق ١١٨ مم رقم ورشي. البطاقة بتتضاف فاضية وأرقامها من الورشة.',
    formulas: {}, glass: 'غير معروف', rules: {}, needsNumbers: true
  },
  {
    key: 'teknal', name: 'تكنال', vendor: 'الشريف علي حسن (MAC)', material: 'aluminium', widthMm: null,
    suits: ['sliding'], source: 'workshop',
    sourceLabel: 'مفيش أي جدول تخصيم منشور — كتالوج التصنيع من الشريف علي حسن',
    basisNote: 'تكنال والشريف علي حسن اسم واحد مش ماركتين. مفيش أي جدول تخصيم منشور للقطاع ده — البطاقة بتتضاف فاضية وأرقامها من الورشة.',
    formulas: {}, glass: 'غير معروف', rules: {}, needsNumbers: true
  },
  {
    key: 'shutter', name: 'الشيش الحصيرة', vendor: '—', material: 'aluminium', widthMm: null,
    suits: ['sliding'], source: 'workshop',
    sourceLabel: 'مفيش معادلات تخصيم منشورة لكل قطاع',
    basisNote: 'الموجود حاسبات عامة بالمليمتر (خطوة الشريحة، وزن الشريحة، خصم المجاري) مش خاصة بقطاع مصري. البطاقة بتتضاف فاضية.',
    formulas: {}, glass: 'غير معروف', rules: {}, needsNumbers: true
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
    ...(entry.deductionId ? {deductionId: entry.deductionId} : {}),
    ...(entry.strict ? {strictDeductions: true} : {}),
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
