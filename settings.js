import { arDigits } from './model.js';
import { catalogueProfile } from './deductions.js';
// إعدادات الورشة: القطاعات والتكسيمات والأسعار. كل ورشة تعدّل اللي عندها.
//
// كل قطاع (PS صغير، PS كبير، تانجو، جامبو) ليه تخصيماته هو لكل عدد درف، ووزن المتر لكل جزء،
// وسعر الكيلو، وأنواع الشغل اللي ينفع فيها. الورشة تختار القطاع لكل وحدة جوه أمر الشغل،
// والباقي كله (قائمة القص، عدد الأعواد، التكلفة) يمشي عليه.
//
// source: 'published' = أرقام منشورة في مراجع تفصيل الألومنيوم المصري.
// weightsSource: 'estimate' = وزن المتر تقدير سوقي لحد ما تدخل وزن المورد.
// estimated: true جوه قاعدة = التكسيم ده مش منشور للقطاع، فاتاخد من القطاع المرجعي.

/** المدخلات اللي التكلفة مبنية عليها ولسه تقديرية (مش سعر شراء مسجّل ولا رقم الورشة).
 *  التقرير بيعرض الربح على الأرقام دي، فلازم يقول إنها تقدير — صاحب الورشة ما يبنيش
 *  قرار على تقدير وهو فاكره سعر شراء. */
export function estimateInputs(settings = {}) {
  const out = { any: false, prices: [], weights: false, labour: null };
  // القطاعات بتتسجل في مكانين حسب الإصدار: systems و profileSystems
  const buckets = [settings.systems || {}, settings.profileSystems || {}];
  for (const bucket of buckets) {
    for (const [key, sys] of Object.entries(bucket)) {
      if (!sys || typeof sys !== 'object') continue;
      const kg = Number(sys.pricePerKg != null ? sys.pricePerKg : (sys.price && sys.price.perKg));
      // priceSource = الحقل اللي شاشة تعديل القطاع بتكتبه؛ source = بتاع شاشة الإعدادات
      const src = sys.source || sys.priceSource || (sys.price && sys.price.source);
      const verified = sys.verified != null ? sys.verified : (sys.price && sys.price.verified);
      // v1102 (قرار مينا): السعر المنشور مرجع سوق، مش سعر شراء الورشة — يبقى تقديري
      // لحد ما الورشة تكتب سعرها هي (source = 'workshop').
      if (kg > 0 && (src !== 'workshop' || verified === false)) {
        if (!out.prices.some((p) => p.key === key)) out.prices.push({ key, name: sys.name || key, pricePerKg: kg });
      }
      if (sys.weightsSource === 'estimate') out.weights = true;
    }
  }
  const L = settings.labour || {};
  const labourTotal = ['fabricationPerM2', 'installPerM2', 'paintPerM2']
    .reduce((a, k) => a + (Number(L[k]) || 0), 0);
  // المصنعية تعتبر تقدير لحد ما الورشة تعدّلها وتحفظها (ساعتها labourSource = 'workshop')
  if (labourTotal > 0 && settings.labourSource !== 'workshop') out.labour = labourTotal;
  out.any = out.prices.length > 0 || out.weights || out.labour != null;
  return out;
}

export const DEFAULT_SETTINGS = {
  currency: 'EGP',
  workshop: { name: 'ورشتي', phone: '' },

  // طول العود وسماكة المنشار وقص الأطراف: أرقام مبدئية، والورشة تعدّلها من الإعدادات.
  // حد الباقة اللي تستاهل تتسجل — رقم واحد في مكان واحد (offcuts.js بيقرا من هنا).
  bar: { lengthMm: 6000, kerfMm: 4, endTrimMm: 10, minOffcutMm: 500 },

  // الضريبة: على مستوى العميل مش مفتاح عام. النسبة هنا، والرقم الضريبي للورشة
  // (من غيره الفاتورة تطلع بلا سطر ضريبة ومعاها تنبيه).
  tax: { rate: 14, number: '' },
  stockCostMethod: 'fifo',
  // الأجور الافتراضية من أرقام منشورة (تقديري) — الورشة تعدّلها من إعدادات التكلفة
  costs: { wages: { alu_tech: 650, helper: 325, painter: 550 }, m2PerDay: null, overheads: {} },
  currencies: [{ code: 'EGP', name: 'جنيه مصري', symbol: 'ج.م', rate: 1, base: true }, { code: 'USD', name: 'دولار أمريكي', symbol: '$', rate: 50 }, { code: 'EUR', name: 'يورو', symbol: '€', rate: 54 }],

  // Each workshop explicitly chooses its cutting profile by material and job type.
  defaultProfileSystem: null,
  defaultProfileSystemByType: {},
  profileChoicesConfirmed: false,

  // القاعدة: القيمة = (الأساس + الإزاحة + عدد نقاط التشابك × التداخل) ÷ القاسم
  // base: 'W' | 'H' | 'sashW' | 'sashH'، وdiv: رقم أو 'leaves'
  profileSystems: {
    ref: {
      name: 'قطاع مرجعي (مثال منشور)',
      vendor: '',
      source: 'published',
      pricePerKg: null,
      weights: { frame: 1.25, sash: 0.95, interlock: 1.05, kick: 1.35, screen: 0.60 },      code: '', material: 'aluminium', widthMm: 45, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weightsSource: 'estimate',
      suits: ['sliding', 'casement', 'door', 'kitchen', 'screen', 'fixed', 'leaf_part', 'frame_part'],
      rules: {
        sliding: {
          n: { sashW: { base: 'W', offset: -7, perJoint: 5, div: 'leaves' }, sashH: { base: 'H', offset: -6 },
               glassW: { base: 'sashW', offset: -9 }, glassH: { base: 'sashH', offset: -9 } }
        },
        casement: {
          n: { sashW: { base: 'W', offset: -9, div: 'leaves', addPerLeaf: 2 }, sashH: { base: 'H', offset: -9 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } }
        }
      }
    },

    // ===== نظام MAC — الجداول الرسمية الوحيدة الكاملة (المصدر الافتراضي) =====
    // الأرقام دي مطبوعة في الكتالوج نفسه، والخصم من الحلق (L و H = مقاس الحلق،
    // والحلق مقصوص على المقاس الكامل — الكتالوج مش بيطبع فراغ تثبيت).
    mac_tango60:catalogueProfile('tango60'),
    aluminco_sl200:catalogueProfile('aluminco_sl200'),
    aluminco_sl2700:catalogueProfile('aluminco_sl2700'),
    mac_jumbo100: {
      strictDeductions:true,
      name: 'جامبو ١٠٠ — MAC',
      vendor: 'MAC', code: 'J 1028', material: 'aluminium', widthMm: 100,
      source: 'published', deductionId: 'mac_jumbo100',
      pricePerKg: null, pricePerM: null, weightPerM: null,
      weights: { frame: 1.793, sash: 1.415, interlock: 1.346 },
      weightsSource: 'catalog',
      weightsNote: 'من كتالوج الجامبو ١٠٠: J 1028 = ١٫٧٩٣، J 1040 = ١٫٤١٥، J 1044 = ١٫٣٤٦ كجم/م',
      barLengthMm: 6000, bundleBars: null,
      visual: { frameMm: 100, sashMm: 40, depthMm: 100 },
      note: 'عرض القطاع من اسم النظام وكود الضلفة — راجعه على المقطع لو عندك. الوزن من الكتالوج، وسعر الكيلو سعر ورشتك.',
      suits: ['sliding', 'fixed', 'screen', 'leaf_part', 'frame_part'],
      rules: {
        sliding: {
          2: { source: 'official', sourceLabel: 'كتالوج الجامبو ١٠٠ ص.١٢ — (L − 7) / 2 · H − 84',
               sashW: { base: 'W', offset: -0.7, div: 2 }, sashH: { base: 'H', offset: -8.4 },
               glassW: { base: 'W', offset: -29.5, div: 2 }, glassH: { base: 'H', offset: -22.8 } },
          3: { source: 'official', sourceLabel: 'كتالوج الجامبو ١٠٠ ص.١٤ — (L + 70) / 3 · H − 84',
               sashW: { base: 'W', offset: 7, div: 3 }, sashH: { base: 'H', offset: -8.4 },
               glassW: { base: 'W', offset: -36.2, div: 3 }, glassH: { base: 'H', offset: -22.8 } },
          4: { source: 'official', sourceLabel: 'كتالوج الجامبو ١٠٠ ص.١٥ — (L + 60) / 4 · H − 84',
               sashW: { base: 'W', offset: 6, div: 4 }, sashH: { base: 'H', offset: -8.4 },
               glassW: { base: 'W', offset: -51.6, div: 4 }, glassH: { base: 'H', offset: -22.8 } },
          6: { source: 'official', sourceLabel: 'كتالوج الجامبو ١٠٠ ص.١٦ — (L + 214) / 6 · H − 84',
               sashW: { base: 'W', offset: 21.4, div: 6 }, sashH: { base: 'H', offset: -8.4 },
               glassW: { base: 'W', offset: -65, div: 6 }, glassH: { base: 'H', offset: -22.8 } }
        }
      }
    },

    mac_sonata45: {
      strictDeductions:true,
      name: 'سوناتا ٤٥ — MAC',
      vendor: 'MAC', code: 'SH 4515', material: 'aluminium', widthMm: 45,
      source: 'published', deductionId: 'mac_sonata45',
      pricePerKg: null, pricePerM: null, weightPerM: null,
      weights: {},
      weightsSource: 'unset',
      weightsNote: 'الكتالوج طبع أوزان مقاطع تانية من نفس النظام، مش الحلق SH 4515 ولا الضلفة SH 4536 — سجّل وزن العود من المورد.',
      barLengthMm: 6000, bundleBars: null,
      visual: { frameMm: 45, sashMm: 45, depthMm: 45 },
      note: 'الوزن مش مطبوع للحلق والضلفة في الكتالوج — سجّله من المورد. التكسيم رسمي من ص.٤٧ و٥١ و٥٧.',
      suits: ['casement', 'door', 'fixed', 'leaf_part', 'frame_part'],
      rules: {
        casement: {
          1: { source: 'official', sourceLabel: 'كتالوج السوناتا ٤٥ ص.٤٧ — L − 42 · H − 42 · زجاج L − 141',
               sashW: { base: 'W', offset: -4.2 }, sashH: { base: 'H', offset: -4.2 },
               glassW: { base: 'W', offset: -14.1 }, glassH: { base: 'H', offset: -14.1 } },
          2: { source: 'official', sourceLabel: 'كتالوج السوناتا ٤٥ ص.٥١ — (L − 46) / 2 · H − 42 · زجاج (L − 244) / 2',
               sashW: { base: 'W', offset: -4.6, div: 2 }, sashH: { base: 'H', offset: -4.2 },
               glassW: { base: 'W', offset: -24.4, div: 2 }, glassH: { base: 'H', offset: -14.1 } }
        },
        // باب مفصلي (ص.٥٧): الضلفة L − 105 و H − 60.5. الزجاج مش مطبوع في جدول الباب.
        door: {
          1: { source: 'official', sourceLabel: 'كتالوج السوناتا ٤٥ ص.٥٧ (جدول الباب) — L − 105 · H − 60.5',
               sashW: { base: 'W', offset: -10.5 }, sashH: { base: 'H', offset: -6.05 },
               glassW: null, glassH: null }
        }
      }
    },

    // أرقام مينا القديمة — نظام مخصص باسمه، مش الافتراضي اللي بيمشي على الكل.
    // المونيا ٢٫٥ — قطاع مطبخ بأرقام الورشة نفسها (مينا، ديسمبر ٢٠٢٦)، مش «عرف ورش»:
    // الضلفة = الوحدة − ٢ سم، الضلف = ٢ للوحدة ٧٥ فأكبر و١ لما دون كده،
    // ولو ضلفتين كل ضلفة = (العرض − ٢) ÷ ٢، والزجاج = الضلفة − ٠٫٥ سم.
    // الأرقام مسجلة «مؤكدة من الورشة» عشان محرك القص ما يرفضش يطلع قايمة المطبخ.
    monia25: {
      name: 'مطابخ 2.5',
      aliases: ['المونيا ٢٫٥ — مطبخ', 'المونيا ٢٫٥', 'مطابخ ٢٫٥'],
      vendor: 'المونيا',
      source: 'workshop', strictDeductions: true,
      material: 'aluminium', widthMm: 25,
      pricePerKg: null, pricePerM: null, weightPerM: null,
      priceSource: 'workshop', priceSourceLabel: 'أرقام الورشة', priceAsOf: '2026-12-12',
      weights: {}, weightsSource: 'unset',
      weightsNote: 'وزن المتر مش مسجل — التكلفة هتفضل ناقصة لحد ما يتسجل من المورد.',
      barLengthMm: 6000, bundleBars: null,
      visual: { frameMm: 25, sashMm: 25, depthMm: 25 },
      note: 'أرقام خصم المطبخ مؤكدة من الورشة (مينا، ديسمبر ٢٠٢٦): القطاع ٢٫٥ سم بيتخصم من العرض الكلي قبل التقسيم على الدرف، والزجاج الدرفة − ٠٫٥ سم. تعدّلها من شاشة القطاع لو اتغيرت.',
      suits: ['kitchen'],
      rules: {
        kitchen: {
          1: { source: 'workshop', sourceLabel: 'مؤكد من الورشة — ديسمبر ٢٠٢٦',
               sashW: { base: 'W', offset: -2.5 }, sashH: { base: 'H', offset: -2 },
               glassW: { base: 'sashW', offset: -0.5 }, glassH: { base: 'sashH', offset: -0.5 } },
          2: { source: 'workshop', sourceLabel: 'مؤكد من الورشة — ديسمبر ٢٠٢٦',
               sashW: { base: 'W', offset: -2.5, div: 2 }, sashH: { base: 'H', offset: -2 },
               glassW: { base: 'sashW', offset: -0.5 }, glassH: { base: 'sashH', offset: -0.5 } }
        }
      }
    },

    mena_custom: {
      name: 'PS الورشة — عرف ورش',
      vendor: '', code: '', material: 'aluminium', widthMm: 40,
      source: 'workshop',
      pricePerKg: null, pricePerM: null, weightPerM: null,
      barWeights: { frame: 8.5, sash: 4.5, screen: 2.5 },
      weights: { frame: 1.4167, sash: 0.75, interlock: 0.95, kick: 1.2, screen: 0.4167 },
      weightsSource: 'supplier',
      weightsNote: 'أوزان العود من المورد على عود ٦ م',
      barLengthMm: 6000, bundleBars: null,
      visual: { frameMm: 40, sashMm: 32, depthMm: 40 },
      note: 'أرقام مينا اللي كان بيشتغل بيها قبل الجدول الموثق — موجودة كنظام لوحده ومش بتتحط على أي ورشة غير باختيارها.',
      suits: ['sliding', 'casement', 'kitchen', 'fixed', 'leaf_part', 'frame_part'],
      rules: {
        sliding_door:{n:{source:'practice',sourceLabel:'عرف ورش — مش متسجل؛ سجّل الأرقام من قياس الورشة'}},
        sliding: {
          2: { source: 'workshop', sourceLabel: 'من مينا — عرض الضرفة = (العرض ÷ ٢) − ٦ مم',
               sashW: { base: 'W', div: 2, postAdd: -0.6 }, sashH: { base: 'H', offset: -6.6 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } },
          4: { source: 'workshop', sourceLabel: 'من مينا — + ٥ مم على العرض قبل القسمة (ضرفتين داخل ضرفتين)',
               sashW: { base: 'W', preAdd: 0.5, div: 4 }, sashH: { base: 'H', offset: -6.5 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } }
        },
        casement: {
          1: { source: 'workshop', sourceLabel: 'من مينا — مفصلي ضلفة واحدة',
               sashW: { base: 'W', offset: 1.2 }, sashH: { base: 'H', offset: 1.2 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } },
          2: { source: 'workshop', sourceLabel: 'من مينا — (العرض + ٥ مم) ÷ ٢',
               sashW: { base: 'W', offset: 0.5, div: 2 }, sashH: { base: 'H', offset: -4.3 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } }
        }
      }
    },

    ps_small: {
      name: 'PS صغير (5600)',
      vendor: 'PS',
      source: 'published', deductionId: 'ps_small',
      pricePerKg: null,
      // أوزان العود من المورد (11 ديسمبر): الحلق ٨٫٥ كجم، الضرفة ٤٫٥، السلك ٢٫٥ — على عود ٦ متر.
      // الوزن بيتغير من عود للتاني، فالمصدر هو وزن العود وطوله، والكجم/م بيتحسب منهم.
      barWeights: { frame: 8.5, sash: 4.5, screen: 2.5 },
      weights: { frame: 1.4167, sash: 0.75, interlock: 0.95, kick: 1.20, screen: 0.4167 },      code: '', material: 'aluminium', widthMm: 40, pricePerM: null, weightPerM: null,
      barLengthMm: 6000, bundleBars: null,
      weightsSource: 'supplier',
      weightsNote: 'أوزان العود من المورد على عود ٦ م · التشابك والكعب تقدير',
      note: 'المفصلي: بيتحمل لحد ٥ كجم للضرفة (من المورد) — معلومة للتركيب، مش داخلة في التكلفة.',
      suits: ['sliding', 'casement', 'kitchen', 'screen', 'fixed', 'leaf_part', 'frame_part'],
      // مصدر كل مجموعة قواعد: 'workshop' = من مينا، 'community' = جدول مجتمعي، 'official' = كتالوج منشور
      rules: {
        sliding: {
          // الجدول المجتمعي زي ما هو مطبوع: L / 2 و (L + 58) / 4. تعديلات مينا القديمة
          // (− ٦ مم و + ٥ مم) بقت في نظام «نظام مينا — مخصص للورشة» ومش بتتحط على الكل.
          2: { source: 'community', sourceLabel: 'صفحة تخصيمات مجتمعية (٢٠١٧) — L / 2 · H − 66 · زجاج − 110',
               sashW: { base: 'W', offset: 0, div: 2 }, sashH: { base: 'H', offset: -6.6 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } },
          4: { source: 'community', sourceLabel: 'صفحة تخصيمات مجتمعية (٢٠١٧) — (L + 58) / 4 · H − 65 · زجاج − 110',
               sashW: { base: 'W', offset: 5.8, div: 4 }, sashH: { base: 'H', offset: -6.5 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } }
        },
        // المفصلي: جدول مجتمعي (alumital.org) — المصدر نفسه فيه روايتان متعارضتان لضلفة واحدة
        // (+ ١٢ مم أو − ٤٣ مم)؛ سجلنا التعارض ومش بنجمّع الرقمين. مينا قال «بزود ٢ مم» من غير تحديد، فمش مطبقة.
        casement: {
          1: { source: 'community', sourceLabel: 'alumital.org — مفصلي ضلفة واحدة (تعارض مسجّل: + ١٢ مم أو − ٤٣ مم)',
               sashW: { base: 'W', offset: 1.2 }, sashH: { base: 'H', offset: 1.2 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } },
          2: { source: 'community', sourceLabel: 'alumital.org — مفصلي ٢ ضلفة ((العرض + ٥ مم) ÷ ٢، الارتفاع − ٤٣ مم)',
               sashW: { base: 'W', offset: 0.5, div: 2 }, sashH: { base: 'H', offset: -4.3 },
               glassW: { base: 'sashW', offset: -11 }, glassH: { base: 'sashH', offset: -11 } }
        }
      }
    },

    ps_large: {
      strictDeductions:true,
      name: 'PS كبير (9600)',
      vendor: 'PS',
      source: 'published', deductionId: 'ps_large',
      pricePerKg: null,
      weights: { frame: 1.30, sash: 1.00, interlock: 1.10, kick: 1.40, screen: 0.60 },      code: '', material: 'aluminium', widthMm: 48, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weightsSource: 'estimate',
      suits: ['sliding', 'casement', 'door', 'kitchen', 'screen', 'fixed', 'leaf_part', 'frame_part'],
      rules: {
        // مفصلي على القطاع الكبير: البدل أكبر من الصغير لأن الحلق أعرض.
        // أرقام تقديرية لحد ما تتظبط على وحدة عيّنة من الورشة.
        casement: {
          1: { sashW: { base: 'W', offset: -12, estimated: true }, sashH: { base: 'H', offset: -12, estimated: true },
               glassW:null, glassH:null },
          2: { sashW: { base: 'W', offset: -11, div: 2, estimated: true }, sashH: { base: 'H', offset: -11, estimated: true },
               glassW:null, glassH:null }
        },
        sliding: {
          2: { sashW: { base: 'W', offset: -2, div: 2 }, sashH: { base: 'H', offset: -9.5 },
               glassW:null, glassH:null },
          4: { sashW: { base: 'W', offset: 2.5, div: 4 }, sashH: { base: 'H', offset: -9.5 },
               glassW:null, glassH:null }
        }
      }
    },

    // مطبخ بقطاع ١٫٨ مم: أخف من PS الصغير، ونفس هندسة المفصلي.
    // الأوزان والتكسيم تقدير لحد ما تتظبط على وحدة عيّنة.
    ps_kitchen18: {
      name: 'PS مطبخ ١٫٨ مم',
      vendor: 'PS', code: '', material: 'aluminium', widthMm: 40,
      source: 'estimate', pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weights: { frame: 0.95, sash: 0.72, interlock: 0.82, kick: 1.05, screen: 0.50 },
      weightsSource: 'estimate',
      visual: { frameMm: 40, sashMm: 32, depthMm: 42 },
      suits: ['kitchen', 'casement', 'leaf_part', 'frame_part'],
      rules: {
        kitchen: {
          1: { source: 'practice', sourceLabel: 'عرف ورش — مفيش جدول تخصيم منشور للمطبخ عند أي مصنّع',
               sashW: { base: 'W', offset: -1, estimated: true }, sashH: { base: 'H', offset: -1, estimated: true },
               glassW: { base: 'sashW', offset: -9, estimated: true }, glassH: { base: 'sashH', offset: -9, estimated: true } },
          2: { source: 'practice', sourceLabel: 'عرف ورش — مفيش جدول تخصيم منشور للمطبخ عند أي مصنّع',
               sashW: { base: 'W', offset: -1, div: 2, estimated: true }, sashH: { base: 'H', offset: -1, estimated: true },
               glassW: { base: 'sashW', offset: -9, estimated: true }, glassH: { base: 'sashH', offset: -9, estimated: true } }
        },
        casement: {
          1: { source: 'practice', sourceLabel: 'عرف ورش — مفصلي على قطاع المطبخ، مفيش جدول منشور',
               sashW: { base: 'W', offset: -8, estimated: true }, sashH: { base: 'H', offset: -8, estimated: true },
               glassW: { base: 'sashW', offset: -9, estimated: true }, glassH: { base: 'sashH', offset: -9, estimated: true } }
        }
      }
    },

    // ===== مكتبة القطاعات المصرية =====
    // كل قطاع هنا أرقامه تقدير لحد ما الورشة تعايره على وحدة عيّنة من شغلها،
    // عشان كده verified: false و estimated: true — والبرنامج بيقول كده على الشاشة.
    tekno: {
      name: 'تكنو', vendor: '', code: '', material: 'aluminium', widthMm: 46,
      source: 'estimate', verified: false, pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weights: { frame: 1.20, sash: 0.92, interlock: 1.02, kick: 1.28, screen: 0.58 },
      weightsSource: 'estimate', visual: { frameMm: 46, sashMm: 36, depthMm: 46 },
      suits: ['sliding', 'casement', 'door', 'kitchen', 'fixed', 'leaf_part', 'frame_part'],
      rules: {
        sliding: { 2: { sashW: { base: 'W', offset: -1, div: 2, estimated: true }, sashH: { base: 'H', offset: -7, estimated: true } } }
      }
    },
    calypso: {
      name: 'كاليبسو', vendor: '', code: '', material: 'aluminium', widthMm: 44,
      source: 'estimate', verified: false, pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weights: { frame: 1.15, sash: 0.88, interlock: 0.98, kick: 1.22, screen: 0.56 },
      weightsSource: 'estimate', visual: { frameMm: 44, sashMm: 34, depthMm: 44 },
      suits: ['sliding', 'casement', 'kitchen', 'fixed', 'leaf_part', 'frame_part'],
      rules: {
        sliding: { 2: { sashW: { base: 'W', offset: -1, div: 2, estimated: true }, sashH: { base: 'H', offset: -6.8, estimated: true } } }
      }
    },
    saad: {
      name: 'السعد', vendor: '', code: '', material: 'aluminium', widthMm: 42,
      source: 'estimate', verified: false, pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weights: { frame: 1.12, sash: 0.86, interlock: 0.96, kick: 1.20, screen: 0.55 },
      weightsSource: 'estimate', visual: { frameMm: 42, sashMm: 33, depthMm: 42 },
      suits: ['sliding', 'casement', 'kitchen', 'fixed', 'leaf_part', 'frame_part'],
      rules: {
        sliding: { 2: { sashW: { base: 'W', offset: 0, div: 2, estimated: true }, sashH: { base: 'H', offset: -6.6, estimated: true } } }
      }
    },
    maxim: {
      name: 'Maxim', aliases: ['مكسم', 'Maxim مطابخ'], vendor: 'Maxim', code: '', material: 'aluminium', widthMm: 40,
      source: 'estimate', verified: false, pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weights: { frame: 0.98, sash: 0.74, interlock: 0.84, kick: 1.06, screen: 0.50 },
      weightsSource: 'estimate', visual: { frameMm: 40, sashMm: 30, depthMm: 40 },
      suits: ['kitchen', 'casement', 'door', 'leaf_part', 'frame_part'],
      rules: {
        kitchen: { 1: { sashW: { base: 'W', offset: -1, estimated: true }, sashH: { base: 'H', offset: -1, estimated: true } } }
      }
    },
    upvc: {
      name: 'UPVC', vendor: '', code: '', material: 'pvc', widthMm: 60,
      source: 'estimate', verified: false, pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: 6000, bundleBars: null,
      weights: { frame: 1.45, sash: 1.10, interlock: 1.20, kick: 1.45, screen: 0.60 },
      weightsSource: 'estimate', visual: { frameMm: 60, sashMm: 48, depthMm: 60 },
      suits: ['sliding', 'casement', 'door', 'fixed'],
      rules: {
        sliding: { 2: { sashW: { base: 'W', offset: 0, div: 2, estimated: true }, sashH: { base: 'H', offset: -8, estimated: true } } }
      }
    },

    // مكسم: قطاع جامع بيتقفل عليه الضلفة (كابينة، دولاب، شاور).
    maksam: {
      // مدموج في Maxim — بيفضل في البيانات عشان الأوامر القديمة تفضل شغالة، ومابيظهرش في القايمة
      mergedInto: 'maxim',
      name: 'مكسم (مدموج في Maxim)',
      vendor: '', code: '', material: 'aluminium', widthMm: 45,
      source: 'unset', pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weights: {}, weightsSource: 'unset',
      visual: { frameMm: 45, sashMm: 35, depthMm: 45 },
      suits: ['door', 'kitchen', 'sliding', 'shower', 'wardrobe', 'fixed'],
      rules: {}
    },

    // PVC برايمر: قطاع PVC للشبابيك والأبواب، وبيتسخدم كمان في المطابخ الاقتصادية.
    pvc_primer: {
      name: 'PVC برايمر',
      vendor: '', code: '', material: 'pvc', widthMm: 60,
      source: 'unset', pricePerKg: null, pricePerM: null, weightPerM: null,
      barLengthMm: 6000, bundleBars: null,
      weights: {}, weightsSource: 'unset',
      visual: { frameMm: 60, sashMm: 48, depthMm: 60 },
      suits: ['sliding', 'casement', 'door', 'fixed'],
      rules: {}
    },

    tango: {
      name: 'تانجو',
      vendor: '',
      source: 'published',
      pricePerKg: null,
      weights: { frame: 1.40, sash: 1.10, interlock: 1.20, kick: 1.50, screen: 0.65 },      code: '', material: 'aluminium', widthMm: 50, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weightsSource: 'estimate',
      suits: ['sliding', 'casement', 'fixed'],
      rules: {
        sliding: {
          2: { sashW: { base: 'W', offset: 1, div: 2 }, sashH: { base: 'H', offset: -7.3 },
               glassW: { base: 'W', offset: -21, div: 2 }, glassH: { base: 'H', offset: -18 } },
          4: { sashW: { base: 'W', offset: 5.5, div: 4 }, sashH: { base: 'H', offset: -7.3 },
               glassW: { base: 'W', offset: -37, div: 4 }, glassH: { base: 'H', offset: -18 } }
        }
      }
    },

    jumbo: {
      name: 'جامبو',
      vendor: '',
      source: 'published',
      pricePerKg: null,
      weights: { frame: 1.60, sash: 1.25, interlock: 1.35, kick: 1.70, screen: 0.70 },      code: '', material: 'aluminium', widthMm: 55, pricePerM: null, weightPerM: null,
      barLengthMm: null, bundleBars: null,
      weightsSource: 'estimate',
      suits: ['sliding', 'casement', 'door', 'fixed'],
      rules: {
        sliding: {
          2: { sashW: { base: 'W', offset: -0.6, div: 2 }, sashH: { base: 'H', offset: -8.4 },
               glassW: { base: 'W', offset: -29.5, div: 2 }, glassH: { base: 'H', offset: -22.8 } },
          4: { sashW: { base: 'W', offset: 0.6, div: 4 }, sashH: { base: 'H', offset: -8.4 },
               glassW: { base: 'W', offset: -51.6, div: 4 }, glassH: { base: 'H', offset: -22.8 } }
        }
      }
    }
  },

  // أنواع الشغل بيانات مفتوحة: الورشة تزوّد أي نوع (درابزين، ساتر، كلادينج، واجهة...)
  // من غير كود. كل نوع بيوصف نفسه:
  //   frame:    { sides: 'all' | 'top' | 'none', role, angle }  — حلق ٤ جوانب أو ٣ (باب) أو من غير حلق
  //   glass:    { w, h, count }                                  — زجاج ثابت في الحلق
  //   leaves:   { sashW, sashH, pieces[], glass{}, accessories[], screen{} }
  //             pieces: { role, from: 'sashW'|'sashH'|'W'|'H', offset, count, angle }
  //             accessories: qty رقم أو 'hinges' (بتتحسب من ارتفاع الدرفة)
  //   accessories: إكسسوار لكل وحدة، وwhen: 'screen' لو مشروط
  // أي قاعدة من دول تقدر تتغير لكل قطاع من profileSystems[].rules[النوع].
  systems: {
    sliding: {
      name: 'شباك سحّاب', measure: 'الفتحة', pricePerM2: 0,
      frame: { sides: 'all', role: 'frame', angle: 45 },
      leaves: {
        sashW: { base: 'W', offset: 0, div: 2 },
        sashH: { base: 'H', offset: -6.6 },
        pieces: [
          { role: 'sashW', from: 'sashW', count: 2, angle: 45 },
          { role: 'sashV', from: 'sashH', count: 1, angle: 45 },
          { role: 'interlock', from: 'sashH', count: 1, angle: 45 }
        ],
        glass: { w: { base: 'sashW', offset: -11 }, h: { base: 'sashH', offset: -11 }, count: 1 },
        screen: { accessory: 'شبك', qty: 1 },
        accessories: [{ key: 'عجل', qty: 2 }, { key: 'قفل_شباك', qty: 1 }]
      }
    },
    casement: {
      name: 'شباك مفصلي', measure: 'الفتحة', pricePerM2: 0,
      frame: { sides: 'all', role: 'frame', angle: 45 },
      leaves: {
        sashW: { base: 'W', offset: -9, div: 'leaves', addPerLeaf: 2 },
        sashH: { base: 'H', offset: -9 },
        pieces: [{ role: 'sash', from: 'sashW', count: 2 }, { role: 'sash', from: 'sashH', count: 2 }],
        glass: { w: { base: 'sashW', offset: -11 }, h: { base: 'sashH', offset: -11 }, count: 1 },
        accessories: [{ key: 'مفصلات', qty: 'hinges' }, { key: 'مقبض', qty: 1 }, { key: 'قفل_شباك', qty: 1 }]
      }
    },
    door: {
      name: 'باب', measure: 'الفتحة', pricePerM2: 0,
      frame: { sides: 'top', role: 'frame', angle: 90 },
      accessories: [{ key: 'عتبة', qty: 1 }],
      leaves: {
        sashW: { base: 'W', offset: -8, div: 'leaves', addPerLeaf: 2 },
        sashH: { base: 'H', offset: -5 },
        pieces: [
          { role: 'sash', from: 'sashH', count: 2 },
          { role: 'sash', from: 'sashW', count: 1 },
          { role: 'kick', from: 'sashW', offset: -14, count: 1, angle: 90 }
        ],
        glass: { w: { base: 'sashW', offset: -15 }, h: { base: 'sashH', offset: -19 }, count: 1 },
        accessories: [{ key: 'كالون', qty: 1 }, { key: 'مقبض', qty: 1 }, { key: 'مفصلات', qty: 'hinges' }]
      }
    },
    pivot_h: {name:'سوناتا ٤٥ · شباك محوري أفقي',measure:'الحلق',referenceOnly:true},
    pivot_v: {name:'سوناتا ٤٥ · شباك محوري رأسي',measure:'الحلق',referenceOnly:true},
    sliding_door: {
      name:'باب سحّاب',measure:'الحلق',pricePerM2:0,
      frame:{sides:'all',role:'frame',angle:45},
      leaves:{pieces:[{role:'sash',from:'sashW',count:2},{role:'sash',from:'sashH',count:2}],glass:{count:1}}
    },
    kitchen: {
      name: 'وحدة مطبخ', measure: 'الوحدة', pricePerM2: 0,
      // تفاصيل حشو الضلفة وركوبها على القائم. مفيش جدول منشور للمطبخ عند أي مصنّع،
      // فالأرقام دي «عرف ورش» وبتتعدّل من الشاشة، وكل رقم مكتوب جنبه مصدره.
      fittings: {
        source: 'practice',
        sourceLabel: 'عرف ورش — مفيش جدول منشور للمطبخ',
        infillOuterMm: 6,   // حشو الضلفة الخارجي: الحشو = الضلفة − ٢ × ٦ مم
        infillInnerMm: 2,   // خلوص الباكته بين الضلفتين
        shelfMm: 18,        // سُمك لوح الرف
        floorMm: 18,        // سُمك قاع الوحدة
        leafOnPostMm: 17,   // ركوب الضلفة على القائم
        hingeCupMm: 35      // قطر كوب المفصلة
      },
      leaves: {
        sashW: { base: 'W', offset: -2, div: 'leaves' },
        sashH: { base: 'H', offset: -2 },
        pieces: [{ role: 'sash', from: 'sashW', count: 2 }, { role: 'sash', from: 'sashH', count: 2 }],
        glass: { w: { base: 'sashW', offset: -11 }, h: { base: 'sashH', offset: -11 }, count: 1 },
        accessories: [{ key: 'مفصلات', qty: 'hinges' }, { key: 'مقبض', qty: 1 }]
      }
    },
    screen: {
      name: 'حماية', measure: 'الفتحة', pricePerM2: 0,
      frame: { sides: 'all', role: 'screen', angle: 45 }
    },
    fixed: {
      name: 'ثابت (زجاج في حلق)', measure: 'الفتحة', pricePerM2: 0,
      frame: { sides: 'all', role: 'frame', angle: 45 },
      glass: { w: { base: 'W', offset: -11 }, h: { base: 'H', offset: -11 }, count: 1 }
    },
    leaf_part: {
      name: 'ضلفة', measure: 'الضلفة', leavesCount: 1, pricePerM2: 0,
      leaves: {
        sashW: { base: 'W' }, sashH: { base: 'H' },
        pieces: [{ role: 'sash', from: 'sashW', count: 2 }, { role: 'sash', from: 'sashH', count: 2 }],
        glass: { w: { base: 'sashW', offset: -11 }, h: { base: 'sashH', offset: -11 }, count: 1 },
        accessories: [{ key: 'مفصلات', qty: 'hinges' }, { key: 'مقبض', qty: 1 }]
      }
    },
    frame_part: {
      name: 'حلق', measure: 'الحلق', pricePerM2: 0,
      frame: { sides: 'all', role: 'frame', angle: 45 }
    },

    // ===== شغل بالألواح (calc: 'sheets'): مساحة + هدر + قطع + إكسسوار =====
    cladding: {
      name: 'كلادينج', calc: 'sheets', material: 'كلادينج 4', wastePct: 10, billing: 'net', pricePerM2: 0,
      accessories: [{ key: 'كليبس', perM2: 6 }, { key: 'سيلكون', perPerimeterM: 0.25 }]
    },
    facade: {
      name: 'واجهة', calc: 'sheets', material: 'كلادينج 4', wastePct: 12, billing: 'gross', pricePerM2: 0,
      accessories: [{ key: 'كليبس', perM2: 6 }, { key: 'مجري', perPerimeterM: 1 }]
    },

    // ===== سقف معلق: مساحة → بلاطات + شبك رئيسي وفرعي + علاقات + زاوية =====
    false_ceiling: {
      module: { wCm: 60, hCm: 60 }, name: 'سقف معلق', calc: 'sheets', material: 'بلاطة ٦٠',
      wastePct: 8, billing: 'net', pricePerM2: 0,
      accessories: [
        { key: 'شبك_رئيسي', perM2: 1.6 }, { key: 'شبك_فرعي', perM2: 2.2 },
        { key: 'علاقة_سقف', perM2: 2.2 }, { key: 'زاوية_سقف', perPerimeterM: 1 }
      ]
    },
    // ===== جبسون بورد: مساحة → ألواح + مجد + مسامير + معجون وشرايط =====
    gypsum: {
      module: { wCm: 120, hCm: 240 }, name: 'جبسون بورد', calc: 'sheets', material: 'جبسون',
      wastePct: 12, billing: 'net', pricePerM2: 0,
      accessories: [
        { key: 'مجد', perM2: 2.5 }, { key: 'مسامير_سقف', perM2: 20 },
        { key: 'معجون', perM2: 0.6 }, { key: 'شريط_جبس', perM2: 0.06 }
      ]
    },
    // ===== تاندة: مساحة (أفقي أو على الميل) → قماش + مواسير + حديد ودهان + تركيب =====
    awning: {
      module: { wCm: 300, hCm: 200 }, name: 'تاندة', calc: 'sheets', material: 'قماش تندة',
      wastePct: 10, billing: 'net', pricePerM2: 0, areaMode: 'flat', slopeDeg: 20,
      accessories: [
        { key: 'مواسير_تندة', perM2: 1.2 }, { key: 'حديد_تندة', perM2: 0.8 },
        { key: 'دهان_تندة', perM2: 1 }, { key: 'كليبس_تندة', perM2: 4 }, { key: 'أجرة_تركيب_تندة', perM2: 1 }
      ]
    },

    // ===== شغل تاني بيتعمله الورشة =====
    railing: {
      module: { wCm: 122, hCm: 244 },
      name: 'درابزين', calc: 'sheets', material: 'اكريليك', wastePct: 10, billing: 'net', pricePerM2: 0,
      accessories: [{ key: 'كليبس', perM2: 4 }, { key: 'سيلكون', perPerimeterM: 0.25 }]
    },
    fence: {
      module: { wCm: 122, hCm: 244 },
      name: 'ساتر', calc: 'sheets', material: 'كلادينج 3', wastePct: 10, billing: 'net', pricePerM2: 0,
      accessories: [{ key: 'كليبس', perM2: 6 }, { key: 'مجري', perPerimeterM: 1 }]
    },
    shower: {
      module: { wCm: 122, hCm: 244 },
      name: 'كابينة شاور', calc: 'sheets', material: 'اكريليك', wastePct: 10, billing: 'net', pricePerM2: 0,
      accessories: [{ key: 'كاوتش', perPerimeterM: 1 }, { key: 'سيلكون', perPerimeterM: 0.5 }]
    },
    mirror: {
      module: { wCm: 122, hCm: 244 },
      name: 'مرايا', calc: 'sheets', material: 'اكريليك', wastePct: 8, billing: 'net', pricePerM2: 0,
      accessories: [{ key: 'كليبس', perM2: 4 }, { key: 'سيلكون', perPerimeterM: 0.25 }]
    },
    wardrobe: {
      module: { wCm: 122, hCm: 244 },
      name: 'دولاب', calc: 'sheets', material: 'اكريليك', wastePct: 12, billing: 'net', pricePerM2: 0,
      accessories: [{ key: 'مفصلات', qty: 'hinges' }, { key: 'مقبض', qty: 2 }]
    },

    // دولاب دريسنج / غرفة ملابس: أجسام وأرف وظهر + ضلف + مرايا + درج + مجرى + إكسسوار.
    // الحساب بالألواح، والإكسسوار بيتحسب لكل وحدة على حدة من الكميات اللي تحت.
    dressing: {
      module: { wCm: 122, hCm: 244 },
      name: 'دولاب دريسنج', calc: 'sheets', material: 'كونتر 18', wastePct: 12, billing: 'net', pricePerM2: 0,
      accessories: [
        { key: 'مرايا', qty: 1 }, { key: 'درج', qty: 4 }, { key: 'مجري', qty: 6 },
        { key: 'مفصلات', qty: 'hinges' }, { key: 'مقبض', qty: 4 }, { key: 'بلينث', qty: 4 }
      ]
    },

    // ===== قواعد المطبخ: كل قاعدة بفتحة جهازها وخلوصها =====
    // clearanceCm = الخلوص اللي لازم يتساب حوالين الجهاز (تهوية/فتح الباب)
    fridge_base: {
      module: { wCm: 70, hCm: 220 },
      name: 'قاعدة ثلاجة', calc: 'sheets', material: 'كونتر 18', wastePct: 12, billing: 'net', pricePerM2: 0,
      appliance: { name: 'ثلاجة', openingWCm: 70, openingHCm: 180, clearanceCm: 5 },
      accessories: [{ key: 'بلينث', qty: 2 }, { key: 'مفصلات', qty: 2 }, { key: 'مقبض', qty: 1 }]
    },
    washer_base: {
      module: { wCm: 65, hCm: 90 },
      name: 'قاعدة غسالة', calc: 'sheets', material: 'كونتر 18', wastePct: 12, billing: 'net', pricePerM2: 0,
      appliance: { name: 'غسالة', openingWCm: 60, openingHCm: 85, clearanceCm: 3 },
      accessories: [{ key: 'بلينث', qty: 2 }, { key: 'مفصلات', qty: 2 }, { key: 'مقبض', qty: 1 }]
    },
    stove_base: {
      module: { wCm: 60, hCm: 90 },
      name: 'قاعدة بوتاجاز', calc: 'sheets', material: 'كونتر 18', wastePct: 12, billing: 'net', pricePerM2: 0,
      appliance: { name: 'بوتاجاز', openingWCm: 60, openingHCm: 85, clearanceCm: 5 },
      accessories: [{ key: 'بلينث', qty: 2 }, { key: 'مفصلات', qty: 2 }, { key: 'مقبض', qty: 1 }]
    },
    dispenser_base: {
      module: { wCm: 45, hCm: 90 },
      name: 'قاعدة ديسبنسر', calc: 'sheets', material: 'كونتر 18', wastePct: 12, billing: 'net', pricePerM2: 0,
      appliance: { name: 'ديسبنسر', openingWCm: 40, openingHCm: 60, clearanceCm: 2 },
      accessories: [{ key: 'بلينث', qty: 2 }, { key: 'مفصلات', qty: 2 }, { key: 'مقبض', qty: 1 }]
    }
  },

  // الألواح: مقاس اللوح وسعره. الأسعار تقدير سوقي، كل ورشة تدخل سعرها.
  sheetDefaults: { wastePct: 10, billing: 'net' },
  sheetMaterials: {
    'كلادينج 4': { name: 'كلادينج ٤ مم', sheetWCm: 122, sheetHCm: 244, pricePerSheet: 1900, thicknessMm: 4 },
    'كلادينج 3': { name: 'كلادينج ٣ مم', sheetWCm: 122, sheetHCm: 244, pricePerSheet: 1600, thicknessMm: 3 },
    'اكريليك': { name: 'أكريليك', sheetWCm: 122, sheetHCm: 244, pricePerM2: null },
    'كونتر 18': { name: 'كونتر ١٨ مم', sheetWCm: 122, sheetHCm: 244, pricePerSheet: null, thicknessMm: 18 },
    'بلاطة ٦٠': { name: 'بلاطة سقف ٦٠×٦٠', sheetWCm: 60, sheetHCm: 60, pricePerSheet: null, thicknessMm: 6 },
    'جبسون': { name: 'لوح جبسون ١٢٠×٢٤٠', sheetWCm: 120, sheetHCm: 240, pricePerSheet: null, thicknessMm: 12 },
    'قماش تندة': { name: 'قماش تندة PVC ٦١٠ جم', sheetWCm: 200, sheetHCm: 300, pricePerM2: null, thicknessMm: 1 }
  },

  // الزجاج: سعر مبدئي عادي للمتر، والورشة تعدّله على فاتورة موردها.
  glass: {
    'سنجل 6': { name: 'زجاج سنجل ٦ مم', pricePerM2: 375, thicknessMm: 6 },
    'دبل 6+12+6': { name: 'زجاج دبل ٦+١٢+٦', pricePerM2: 1000, thicknessMm: 12 },
    'سيكوريت 6': { name: 'زجاج سيكوريت ٦ مم', pricePerM2: 800, thicknessMm: 6 },
    'سيكوريت 8': { name: 'زجاج سيكوريت ٨ مم', pricePerM2: 1075, thicknessMm: 8 },
    'سيكوريت 10': { name: 'زجاج سيكوريت ١٠ مم', pricePerM2: 1250, thicknessMm: 10 },
    'سيكوريت 12': { name: 'زجاج سيكوريت ١٢ مم', pricePerM2: 1850, thicknessMm: 12 },
    'عاكس 6': { name: 'زجاج عاكس ٦ مم', pricePerM2: 750, thicknessMm: 6 },
    'مصنفر 6': { name: 'زجاج مصنفر ٦ مم', pricePerM2: 700, thicknessMm: 6 },
    'حليبي 6': { name: 'زجاج حليبي ٦ مم', pricePerM2: 550, thicknessMm: 6 }
  },

  accessories: {
    عجل: { name: 'عجل', unit: 'قطعة', price: 95 },
    سبالونة_جرار: { name: 'سبالونة جرار', unit: 'قطعة', price: 145 },
    سكاك: { name: 'سكاك', unit: 'قطعة', price: 75 },
    سبالونة_مفصلي: { name: 'سبالونة مفصلي', unit: 'قطعة', price: 110 },
    عصفورة: { name: 'عصفورة', unit: 'قطعة', price: 60 },
    كالون_اشارة: { name: 'كالون إشارة', unit: 'قطعة', price: 450 },
    قفل_شباك: { name: 'قفل شباك', unit: 'قطعة', price: 180 },
    مفصلات: { name: 'مفصلة', unit: 'قطعة', price: 90 },
    مقبض: { name: 'مقبض', unit: 'قطعة', price: 60 },
    كالون: { name: 'كالون باب', unit: 'قطعة', price: 350 },
    عتبة: { name: 'عتبة', unit: 'قطعة', price: 200 },
    شبك: { name: 'درفة شبك', unit: 'قطعة', price: 150 },
    سيلكون: { name: 'سيلكون/حشو', unit: 'تيوب', price: 60 },
    // كاوتش زجاج: ٨٥ ج/كجم، واللفة ١٢ متر = ١ كجم → ٠٫٠٨٣٣ كجم/متر (سعر المتر ≈ ٧٫٠٨ ج).
    // معايرة: اللفة ١٢ متر بـ٨٥ ج — أي ورشة تعدّلها لأرقامها من إعدادات الإكسسوار.
    كاوتش: { name: 'كاوتش زجاج', unit: 'كجم', price: 85, kgPerM: 0.0833 },
    كليبس: { name: 'كليبس', unit: 'قطعة', price: 9 },
    مجري: { name: 'مجري/زاوية', unit: 'متر', price: 45 },
    شبك_سقف: { name: 'شبك معدني للسقف', unit: 'متر', price: 30, est: true, src: 'https://ahrambc.com/product/شبكة-gm-900', at: '2026-12-25', why: 'شبك فيبر ٢٢ ج/م' },
    علاقة_سقف: { name: 'سلك تعليق', unit: 'قطعة', price: 3, est: true, src: 'https://mawanmasr.com/product/سلك-رباط', at: '2026-12-25', why: 'سلك رباط ٦٥ ج/كجم' },
    زاوية_سقف: { name: 'زاوية حرف للسقف', unit: 'متر', price: 25, est: true, src: 'https://b2bzones.com/product/metal-plasterboard-corners-b2bz-demo-429', at: '2026-12-25', why: 'زوايا معدنية ١٩٠ ج/علبة' },
    مسامير_سقف: { name: 'مسامير وبراغي', unit: 'قطعة', price: 1.5, est: true, src: 'https://elgebalyeg.com/product/مسمار-جبس-3-5سم', at: '2026-12-25', why: 'مسمار جبس ١٠٠ ج/كجم' },
    فتحة_إضاءة: { name: 'فتحة إضاءة', unit: 'قطعة', price: 145, est: true, src: 'https://safalighting.com/shop/a-253/', at: '2026-12-25', why: 'سبوت ليد ٥ وات ١٤٥ ج' },
    مواسير_تندة: { name: 'مواسير هيكل التندة', unit: 'متر', price: 90, est: true, src: 'https://elsabtiya.com/', at: '2026-12-25', why: 'تقدير من سعر مواسير/ألواح معدنية' },
    حديد_تندة: { name: 'حديد ودهان', unit: 'متر', price: 120, est: true, src: 'https://elsabtiya.com/', at: '2026-12-25', why: 'تقدير من سعر حديد ودهان' },
    دهان_تندة: { name: 'دهان حماية', unit: 'م²', price: 60, est: true, src: 'https://tashtebatplus.com/gypsum-board-price-per-meter-installation-egypt/', at: '2026-12-25', why: 'تقدير دهان حماية للمتر' },
    أجرة_تركيب_تندة: { name: 'أجرة تركيب التندة', unit: 'م²', price: 150, est: true, src: 'https://tashtebatplus.com/gypsum-board-price-per-meter-installation-egypt/', at: '2026-12-25', why: 'تقدير مصنعية تركيب للمتر' },
    موتور_تندة: { name: 'موتور تندة', unit: 'قطعة', price: 2500, est: true, src: 'https://deltamator.com/product/motor2', at: '2026-12-25', why: 'موتور ٢٣٠٠–٥٨٠٠ ج' },
    شبك_رئيسي: { name: 'شبك رئيسي (T)', unit: 'متر', price: 32, est: true, src: 'https://godranstore.com/p/65091', at: '2026-12-25', why: 'فاصل T ألمنيوم ٣م = ٩٥ ج' },
    شبك_فرعي: { name: 'شبك فرعي (T)', unit: 'متر', price: 20, est: true, src: 'https://godranstore.com/p/65091', at: '2026-12-25', why: 'تقدير من سعر فاصل T' },
    مجد: { name: 'مجد/ستَود معدني', unit: 'متر', price: 15, est: true, src: 'https://bnaia.com/en/top-metal-omega-tm-04', at: '2026-12-25', why: 'أوميجا ٣م = ٤٢٫٨٤ ج' },
    معجون: { name: 'معجون وشرايط', unit: 'كجم', price: 13, est: true, src: 'https://waffar2cash.net/', at: '2026-12-25', why: 'شيكارة ١٢٫٥ كجم = ١٣٠ ج' },
    شريط_جبس: { name: 'شريط أشرطة الجبس', unit: 'لفة', price: 150, est: true, src: 'https://sunshineegypt.com/product/sunshine-fiberglass-drywall-tape-50x90', at: '2026-12-25', why: 'لفة ٥٠مم × ٩٠م' },
    كليبس_تندة: { name: 'كليبس ومسامير تندة', unit: 'قطعة', price: 2, est: true, src: 'https://godranstore.com/p/65091', at: '2026-12-25', why: 'تقدير كليبس/مسامير' },
    مرايا: { name: 'مرآة (ضلفة)', unit: 'قطعة', price: 350, est: true, src: 'https://shbabbek.com/show/269589', at: '2026-12-25', why: 'تقدير سعر متر مرايا' },
    درج: { name: 'درج بمجراه', unit: 'قطعة', price: 250, est: true, src: 'https://mitalshop.com/', at: '2026-12-25', why: 'مجرى درج ٧٠–١٢٥ ج + صندوق' },
    بلينث: { name: 'بلينث/رجل', unit: 'متر', price: 70, est: true, src: 'https://elsabtiya.com/', at: '2026-12-25', why: 'تقدير بلينث ألومنيوم للمتر' }
  },

  // المصنعية: أرقام مبدئية للورشة تعدّلها.
  labour: { fabricationPerM2: 350, installPerM2: 200, paintPerM2: 150 },

  // ===== مصاريف إضافية =====
  // بنود مفتوحة على أمر الشغل: تحميل، نقل، تركيب، عمالة يومية، أوناش، تصاريح، أي حاجة.
  // كل بند: اسم، مبلغ الوحدة، عدد (افتراضي ١)، وملاحظة.
  // mode:
  //   'pass'   = العميل بيدفع المبلغ زي ما هو، والورشة مابتكسبش عليه. للفلوس اللي بتخرج وبتترد.
  //   'markup' = المبلغ هو اللي الورشة بتدفعه، والعميل بيدفع المبلغ + هامش المصاريف.
  // chargedTo: 'customer' (افتراضي) أو 'workshop' (بند على الورشة، بيرفع التكلفة بس).
  // defaultOn: true = بيتحط في كل أمر شغل لوحده، والورشة تشيله من الأمر لو مش عايزاه.
  // المبلغ ٠ معناه البند مش بيتحسب، عشان كده القايمة الافتراضية كلها أسعارها صفر
  // والورشة تدخل أسعارها مرة واحدة.
  extrasMarkupPct: 30,
  extras: [
    { key: 'loading',  name: 'تحميل',        unit: 'مرة',  amount: 0, mode: 'pass', defaultOn: false },
    { key: 'transport', name: 'نقل',          unit: 'مرة',  amount: 0, mode: 'pass', defaultOn: false },
    { key: 'install',  name: 'تركيب',        unit: 'م²',   amount: 0, mode: 'pass', defaultOn: false },
    { key: 'daily',    name: 'عمالة يومية',   unit: 'يوم',  amount: 0, mode: 'markup', defaultOn: false },
    { key: 'crane',    name: 'أوناش',         unit: 'مرة',  amount: 0, mode: 'markup', defaultOn: false },
    { key: 'permit',   name: 'تصاريح/رسوم',   unit: 'مرة',  amount: 0, mode: 'pass', defaultOn: false }
  ],

  // سعر نهائي للمتر شامل كل حاجة. التفصيل والهامش للورشة بس.
  // سعر المتر بيتحدد على مستويات، والأقرب للبند بيغلب:
  //   البند ← أمر الشغل للنوع ← أمر الشغل ← العميل للنوع ← العميل ← نوع الشغل ← الورشة
  // salePerM2 هنا هو سعر الورشة العام (آخر حل)، وpricePerM2 جوه كل نوع هو سعره الافتراضي.
  // marginMode: 'pct' نسبة من التكلفة، 'amount' مبلغ ثابت على الأمر
  // autoPrice: لو مفيش سعر متر متسجل، البرنامج يحسب سعر العميل = التكلفة + الهامش
  pricing: { mode: 'per_m2', salePerM2: 0, suggestedMarginPct: 30, marginMode: 'pct', marginPct: 30, marginAmount: 0, autoPrice: false, wastePct: 10, kitchenPerM2: null },
  // مواصفات الرخامة: الارتفاع والسُمك والحرف. القيم دي مبدئية والورشة تعدّلها من الإعدادات —
  // مفيش رقم مخفي في الكود بيمسّك السعر. backsplashCm = ارتفاع الظهر (٠ = مفيش ظهر).
  marbleSpec: { thicknessCm: 4, edge: 'straight', backsplashCm: 10, splashDepthCm: 2 },
  // سماحية القص لكل طرف بالمليمتر. الصفر هو الصح: جداول التكسيم بتدي مقاس القطعة النهائي،
  // وسماكة المنشار وقص الأطراف بيتحسبوا لوحدهم في التقطيع (bar.kerfMm و bar.endTrimMm).
  // النطاق المنشور ٠–٥ مم، والورشة تعدّله.
  cut: { trimPerSideMm: 0 },

  // ===== مصاريف الورشة =====
  // مش تكلفة أمر شغل: إيجار، كهربا، مياه، أجور عمال، صيانة، عدد وأدوات، مواصلات.
  // الأنواع مفتوحة، والورشة تزوّد اللي عندها.
  expenseTypes: [
    { key: 'rent', name: 'إيجار' },
    { key: 'power', name: 'كهربا' },
    { key: 'water', name: 'مياه' },
    { key: 'wages', name: 'أجور عمال' },
    { key: 'maintenance', name: 'صيانة' },
    { key: 'tools', name: 'عدد وأدوات' },
    { key: 'transport', name: 'مواصلات' },
    { key: 'other', name: 'أخرى' }
  ],

  // ===== الحضور والغياب =====
  // الحالات بيانات مفتوحة، وfactor = نسبة اليوم اللي بيتحسب (١ حاضر، ٠.٥ نص يوم، ٠ غايب).
  // dayRule:
  //   'attendance' = اليومية على الأيام المسجلة بس (اللي مش مسجل مش بيتدفع)
  //   'deduct'     = الشهر كامل (workDaysPerMonth) والغياب بيتخصم منه
  attendance: {
    dayRule: 'attendance',
    workDaysPerMonth: 26,
    hoursPerDay: 8,
    overtimeMultiplier: 1.5,
    leavePaid: true
  },
  attendanceStatuses: [
    { key: 'present', name: 'حاضر', factor: 1 },
    { key: 'half', name: 'نص يوم', factor: 0.5 },
    { key: 'overtime', name: 'إضافي', factor: 1, overtime: true },
    { key: 'absent', name: 'غايب', factor: 0 },
    { key: 'leave', name: 'أجازة', factor: 1, leave: true }
  ],

  // ===== البنشات (طاقة الإنتاج) =====
  // كل بنش بيشتغل كام أمر في اليوم — رقم في الإعدادات، وبيتغير من شاشة الإنتاج.
  benches: [
    { id: 'b1', name: 'بنش ١', perDay: 2 },
    { id: 'b2', name: 'بنش ٢', perDay: 2 }
  ],

  // ===== الصنايعية =====
  // نوع الأجر بيانات: يومية، بالقطعة، بالمتر، أو نسبة من الشغل. الورشة تزوّد نوع.
  // calc: per_day | per_piece | per_m2 | pct_of_sale
  wageTypes: [
    { key: 'daily', name: 'يومية', calc: 'per_day', unit: 'يوم' },
    { key: 'piece', name: 'بالقطعة', calc: 'per_piece', unit: 'قطعة' },
    { key: 'meter', name: 'بالمتر', calc: 'per_m2', unit: 'م²' },
    { key: 'percent', name: 'نسبة من الشغل', calc: 'pct_of_sale', unit: '٪' }
  ],

  // ===== الخامات =====
  // الخامة بُعد: ليها قطاعاتها وأنواع شغلها وسعر مترها. الألوميتال هو الأساس،
  // وأي خامة تانية بتورث اللي مش بتحدده بنفسها. الخامة اللي estimated: true
  // أرقامها تقديرية ولازم تتظبط من الورشة قبل ما تتعرض على عميل.
  materials: {
    aluminium: {
      // سعر الكيلو ٢٥٠ هو رقم السوق اللي البرنامج بيبدأ بيه — مش رقم الورشة.
      // علامته «تقديري» لحد ما الورشة تسجل سعرها (قرار ٢٧–٢٨ ديسمبر: أي رقم مرجعي
      // من البرنامج يبان تقديري، عشان محدش يحسب ربحه على رقم مش بتاعه).
      name: 'ألوميتال', pricePerKg: 250, salePerM2: 0, estimated: true,
      // سلسلة البداية: الجامبو ١٠٠ بجداوله المنشورة، عشان ورشة جديدة تشتغل من أول لحظة.
      // لحد ما الورشة تأكد سلسلتها، أي رقم خارج منها بيتكتب جنبه «تقديري — السلسلة دي مش متأكدة».
      defaultProfileSystem: 'mac_jumbo100'
      // من غير profileSystems/systems → بياخد الأساس (الألوميتال) زي ما هو
    },
    acrylic: {
      name: 'أكريليك', pricePerKg: null, salePerM2: 0, estimated: true,
      labour: { fabricationPerM2: null, installPerM2: null, paintPerM2: null },
      defaultProfileSystem: 'acryl',
      profileSystems: {
        acryl: { name: 'أكريليك', source: 'unset', pricePerKg: null, weights: {}, weightsSource: 'unset',
          visual: { frameMm: 4, sashMm: 4, depthMm: 6 }, suits: ['acryl_sheet'] }
      },
      systems: {
        acryl_sheet: { name: 'أكريليك', calc: 'sheets', material: 'اكريليك', wastePct: 10, billing: 'net', pricePerM2: 0, accessories: [] }
      }
    },
    // خامات وحدات المطابخ اللي بتتختار في التصميم — من غير سعر، فالتكلفة بتقول «مش معروف»
    melamine: {
      name: 'ميلامين', pricePerKg: null, salePerM2: 0, estimated: true,
      labour: { fabricationPerM2: null, installPerM2: null, paintPerM2: null }
    },
    whitewood: {
      name: 'خشب أبيض', pricePerKg: null, salePerM2: 0, estimated: true,
      labour: { fabricationPerM2: null, installPerM2: null, paintPerM2: null }
    },
    ceiling: {
      name: 'سقف معلق', pricePerKg: null, salePerM2: 0, estimated: true,
      labour: { fabricationPerM2: null, installPerM2: null, paintPerM2: null },
      defaultProfileSystem: 'ceil',
      profileSystems: {
        ceil: { name: 'سقف معلق', source: 'unset', pricePerKg: null, weights: {}, weightsSource: 'unset',
          visual: { frameMm: 6, sashMm: 4, depthMm: 12 }, suits: ['ceil_flat'] }
      },
      systems: {
        ceil_flat: { module: { wCm: 60, hCm: 60 }, name: 'سقف مستوي', calc: 'sheets', material: 'بلاطة ٦٠', wastePct: 8, billing: 'net', pricePerM2: 0,
          accessories: [{ key: 'شبك_سقف', perM2: 1.6 }, { key: 'علاقة_سقف', perM2: 2.2 }, { key: 'زاوية_سقف', perPerimeterM: 1 }] },
        ceil_step: { module: { wCm: 60, hCm: 60 }, name: 'سقف محبس', calc: 'sheets', material: 'بلاطة ٦٠', wastePct: 10, billing: 'net', pricePerM2: 0,
          accessories: [{ key: 'شبك_سقف', perM2: 1.8 }, { key: 'علاقة_سقف', perM2: 2.6 }, { key: 'زاوية_سقف', perPerimeterM: 1.2 }] },
        ceil_hidden: { module: { wCm: 60, hCm: 60 }, name: 'سقف مخفي', calc: 'sheets', material: 'بلاطة ٦٠', wastePct: 12, billing: 'net', pricePerM2: 0,
          accessories: [{ key: 'شبك_سقف', perM2: 2 }, { key: 'علاقة_سقف', perM2: 3 }, { key: 'زاوية_سقف', perPerimeterM: 1.5 }] },
        ceil_gypsum: { module: { wCm: 120, hCm: 240 }, name: 'جبسون بورد', calc: 'sheets', material: 'جبسون', wastePct: 12, billing: 'net', pricePerM2: 0,
          accessories: [{ key: 'شبك_سقف', perM2: 1.4 }, { key: 'مسامير_سقف', perM2: 12 }] },
        ceil_light: { module: { wCm: 60, hCm: 60 }, name: 'سقف بإضاءة', calc: 'sheets', material: 'بلاطة ٦٠', wastePct: 10, billing: 'net', pricePerM2: 0,
          accessories: [{ key: 'شبك_سقف', perM2: 1.8 }, { key: 'علاقة_سقف', perM2: 2.6 }, { key: 'فتحة_إضاءة', qty: 1 }] }
      }
    },
    tenda: {
      name: 'تندة', pricePerKg: null, salePerM2: 0, estimated: true,
      labour: { fabricationPerM2: null, installPerM2: null, paintPerM2: null },
      defaultProfileSystem: 'tenda',
      profileSystems: {
        tenda: { name: 'تندة', source: 'unset', pricePerKg: null, weights: {}, weightsSource: 'unset',
          visual: { frameMm: 8, sashMm: 4, depthMm: 40 }, suits: ['tenda_straight'] }
      },
      systems: {
        tenda_straight: { module: { wCm: 300, hCm: 200 }, name: 'تندة مستقيمة', calc: 'sheets', material: 'قماش تندة', wastePct: 10, billing: 'net', pricePerM2: 0, areaMode: 'flat', slopeDeg: 20,
          accessories: [{ key: 'مواسير_تندة', perM2: 1.2 }, { key: 'حديد_تندة', perM2: 0.8 }, { key: 'دهان_تندة', perM2: 1 }, { key: 'أجرة_تركيب_تندة', perM2: 1 }] },
        tenda_curved: { module: { wCm: 300, hCm: 200 }, name: 'تندة مقوسة', calc: 'sheets', material: 'قماش تندة', wastePct: 12, billing: 'net', pricePerM2: 0, areaMode: 'flat', slopeDeg: 20,
          accessories: [{ key: 'مواسير_تندة', perM2: 1.4 }, { key: 'حديد_تندة', perM2: 1 }, { key: 'دهان_تندة', perM2: 1 }, { key: 'أجرة_تركيب_تندة', perM2: 1.2 }] },
        tenda_camber: { module: { wCm: 300, hCm: 200 }, name: 'تندة شمبر', calc: 'sheets', material: 'قماش تندة', wastePct: 12, billing: 'net', pricePerM2: 0, areaMode: 'flat', slopeDeg: 20,
          accessories: [{ key: 'مواسير_تندة', perM2: 1.5 }, { key: 'حديد_تندة', perM2: 1.1 }, { key: 'دهان_تندة', perM2: 1 }, { key: 'أجرة_تركيب_تندة', perM2: 1.2 }] },
        tenda_motor: { module: { wCm: 300, hCm: 200 }, name: 'تندة متحركة', calc: 'sheets', material: 'قماش تندة', wastePct: 12, billing: 'net', pricePerM2: 0, areaMode: 'flat', slopeDeg: 20,
          accessories: [{ key: 'مواسير_تندة', perM2: 1.5 }, { key: 'حديد_تندة', perM2: 1.2 }, { key: 'دهان_تندة', perM2: 1 }, { key: 'أجرة_تركيب_تندة', perM2: 1.4 }, { key: 'موتور_تندة', qty: 1 }] }
      }
    },
    pvc: {
      name: 'PVC', pricePerKg: 95, salePerM2: 0, estimated: true,
      // سلسلة البداية للـPVC: كاترا ١٢٠ بجدولها المنشور
      defaultProfileSystem: 'katra_s120',
      defaultProfileSystemByType: {},
      profileSystems: {
        katra_s120:catalogueProfile('katrapro'),
        katra_c70:catalogueProfile('katra_c70'),
        pvc60: {
          name: 'PVC ٦٠', vendor: '', source: 'estimate', pricePerKg: 95, weightsSource: 'estimate',
          weights: { frame: 0.95, sash: 0.75, interlock: 0.80, kick: 1.00, screen: 0.50 },
          visual: { frameMm: 60, sashMm: 50, depthMm: 60 },
          suits: ['sliding', 'casement', 'kitchen', 'door', 'fixed'],
          rules: {
            sliding: {
              2: { sashW: { base: 'W', offset: -4, div: 2 }, sashH: { base: 'H', offset: -5 },
                   glassW: { base: 'sashW', offset: -10, estimated: true }, glassH: { base: 'sashH', offset: -10, estimated: true } },
              4: { sashW: { base: 'W', offset: 2, div: 4 }, sashH: { base: 'H', offset: -5 },
                   glassW: { base: 'sashW', offset: -10, estimated: true }, glassH: { base: 'sashH', offset: -10, estimated: true } }
            },
            casement: {
              1: { sashW: { base: 'W', offset: 0 }, sashH: { base: 'H', offset: 0 },
                   glassW: { base: 'sashW', offset: -10, estimated: true }, glassH: { base: 'sashH', offset: -10, estimated: true } }
            }
          }
        },
        pvc70: {
          name: 'PVC ٧٠', vendor: '', source: 'estimate', pricePerKg: 105, weightsSource: 'estimate',
          weights: { frame: 1.15, sash: 0.90, interlock: 0.95, kick: 1.20, screen: 0.55 },
          visual: { frameMm: 70, sashMm: 58, depthMm: 70 },
          suits: ['sliding', 'casement', 'door', 'fixed'],
          rules: {
            sliding: {
              2: { sashW: { base: 'W', offset: -5, div: 2 }, sashH: { base: 'H', offset: -6 },
                   glassW: { base: 'sashW', offset: -12, estimated: true }, glassH: { base: 'sashH', offset: -12, estimated: true } }
            }
          }
        }
      }
    }
  },

  // سقف معلق: شغل بالمساحة. نفس محرك الألواح (calc: 'sheets') بس بخامة السقف.
  // كل نوع سقف (مستوي/محبس/مخفي/جبسون/مع إضاءة) نوع شغل لوحده بسعره.
  // مواد السقف في sheetMaterials تحت.

  // طرق الدفع: نفس أسامي المندوب، وبتتزاد من الشاشة. الافتراضي نقدي.
  paymentMethods: [
    { key: 'cash', name: 'نقدي' },
    { key: 'instapay', name: 'انستا باي' },
    { key: 'wallet', name: 'محفظة إلكترونية' },
    { key: 'bank', name: 'تحويل بنكي' },
    { key: 'cheque', name: 'شيك' }
  ],
  defaultPaymentMethod: 'cash',

  // القص بزاوية: الزاويه وبدلها بيانات. الزاويه ٩٠ مستقيم، ٤٥ نص عرض القطاع، ٢٢٫٥ نص × tan.
  miter: {
    defaultAngle: 90,
    profileWidthMm: 60,
    angles: [
      { deg: 90, name: '٩٠ (مستقيم)', kind: 'straight', factor: 0 },
      { deg: 45, name: '٤٥', kind: 'miter', factor: 1 },
      { deg: 22.5, name: '٢٢٫٥', kind: 'miter', factor: 0.4142 }
    ]
  },

  // عميل بسعره الخاص. الشكل: { 'اسم': { pricePerM2, priceByType: { sliding: 3200 } } }
  // في البرنامج الحقيقي دول بيتقروا من قاعدة البيانات، وهنا بيتبعتوا مع أمر الشغل.
  customers: {},

  // أرقام سوق تقديرية (بحث نوفمبر ٢٠٢٦) — للمراجعة بس، مش بتدخل أي حساب لوحدها.
  // الورشة تقرر تحطها في أسعارها أو لأ، واللي مش معروف بيفضل مش معروف.
  marketEstimates: {
    checkedAt: '2026-12-14',
    note: 'أرقام سوق تقديرية للمراجعة — مش أسعار الورشة.',
    rows: [
      { key: 'aluKgWindow', label: 'كيلو قطاعات شبابيك', value: '182–196 ج.م/كجم', source: 'elmotaoston.com', confidence: 'medium' },
      { key: 'aluKgDoor', label: 'كيلو قطاعات أبواب', value: '184–198 ج.م/كجم', source: 'elmotaoston.com', confidence: 'medium' },
      { key: 'aluKgKitchen', label: 'كيلو قطاعات مطابخ', value: '188–205 ج.م/كجم', source: 'elmotaoston.com', confidence: 'medium' },
      { key: 'm2Jumbo', label: 'متر جامبو (توريد وتركيب)', value: '5,900–7,100 ج.م', source: 'elmotaoston.com · tashe-decor.com', confidence: 'high' },
      { key: 'm2Tango', label: 'متر تانجو', value: '4,800–5,750 ج.م', source: 'elmotaoston.com · tashe-decor.com', confidence: 'high' },
      { key: 'm2PsLarge', label: 'متر BS كبير', value: '3,500 ج.م', source: 'elmotaoston.com', confidence: 'medium' },
      { key: 'm2PsSmall', label: 'متر BS صغير', value: '2,900 ج.م', source: 'elmotaoston.com', confidence: 'medium' },
      { key: 'glassSec6', label: 'زجاج سيكوريت ٦ مم', value: '900 ج.م/م²', source: 'securitglass.com (2026-08-14)', confidence: 'medium' },
      { key: 'glassSec8', label: 'زجاج سيكوريت ٨ مم', value: '1,100 ج.م/م²', source: 'securitglass.com', confidence: 'medium' },
      { key: 'glassSec10', label: 'زجاج سيكوريت ١٠ مم', value: '1,310 ج.م/م²', source: 'securitglass.com', confidence: 'medium' },
      { key: 'glassSec12', label: 'زجاج سيكوريت ١٢ مم', value: '1,950 ج.م/م²', source: 'securitglass.com', confidence: 'medium' },
      { key: 'barLength', label: 'طول العود القياسي', value: '6000 مم', source: 'عرف السوق', confidence: 'high' }
    ],
    unknown: ['إكسسوارات (بكرة/كالون/مفصلة/مقبض/شبك)', 'نسبة الهالك', 'سماحية القص', 'أجرة تصنيع المتر منفصلة']
  },

  // كتالوج الرخام: الورشة بتسجّل النوع واللون، وبعدها بيظهر في خانة الرخامة في التصميم
  marble: {}
};

/**
 * ترحيل سماحية القص القديمة. كانت بالسنتيمتر وافتراضيها ٥ سم = ٥٠ مم لكل طرف،
 * وده عشرة أضعاف المنشور (٣–٤٫٥ مم سماكة منشار + ١٠ مم قص أطراف للعود) وبيطوّل كل
 * قطعة ١٠ سم. الجديد بالمليمتر:
 *   - القيمة القديمة الافتراضية (٥ سم أو صفر) بتتشال، والسماحية تبقى ٠ مم.
 *   - أي رقم الورشة كتبته بنفسها بيتحوّل من سم لمم وبيفضل زي ما هو.
 * الترحيل بيتسجل في cut.migrated عشان الشاشة تقول اللي حصل — مفيش تعديل صامت.
 */
/**
 * ترحيل وزن متر الكاوتش: الإعدادات القديمة اتسجلت قبل ما الخانة توجد، فالكاوتش
 * بيتحسب صفر والتكلفة تطلع «ناقصة». بنضيف الوزن الافتراضي **بس** لو الخانة فاضية
 * و**السعر لسه هو الافتراضي القديم/الجديد** — يعني حد عدّل سعره بإيده ما يتلمسش.
 * بيرجّع true لو غيّر حاجة (عشان ينحفظ).
 */
export function migrateRubberWeight(settings) {
  if (!settings) return false;
  const acc = settings.accessories;
  if (!acc || typeof acc !== 'object') return false;
  const rubber = acc['كاوتش'];
  if (!rubber) return false;
  if (Number(rubber.kgPerM) > 0) return false;
  const price = Number(rubber.price);
  // ٧٦ كان الافتراضي القديم، ٨٥ الجديد — أي سعر تاني معناه الورشة سعّرت بإيدها
  if (Number.isFinite(price) && price > 0 && price !== 76 && price !== 85) return false;
  if (!Number.isFinite(price) || price <= 0) return false;
  rubber.kgPerM = 0.0833;
  return true;
}

export function migrateCutAllowance(settings) {
  if (!settings) return false;
  const cut = settings.cut || (settings.cut = {});
  const hasCm = cut.trimPerSideCm != null && cut.trimPerSideCm !== '';
  if (!hasCm) {
    if (cut.trimPerSideMm == null || cut.trimPerSideMm === '') { cut.trimPerSideMm = 0; return true; }
    return false;
  }
  const cm = Number(cut.trimPerSideCm);
  const wasOldDefault = !(cm > 0) || cm === 5;
  const mm = wasOldDefault ? 0 : Math.round(cm * 10 * 100) / 100;
  delete cut.trimPerSideCm;
  cut.trimPerSideMm = mm;
  cut.migrated = { fromCm: cm, toMm: mm, at: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), reason: 'unit', droppedDefault: wasOldDefault };
  return true;
}

// سعر كيلو القطاع: رقم مبدئي في كل خانة، والورشة تعدّله على فاتورة موردها.
// ألومنيوم ٢٥٠ ج/كجم، وPVC/UPVC ٩٥ ج/كجم (نفس رقم خامة الـPVC).
// ⚠ الرقم ده **مش موثق بمصدر ولا تاريخ** — مينا سأل عنه ٢٨ ديسمبر وإحنا لسه بنجهزه
// للإزالة. لحد ما يتشال: كل خامة/قطاع بيفضل معلّم «تقديري»، والتحذير الأحمر
// («تكلفة البند أعلى من سعره») ما بيظهرش عليه — بيظهر سطر هادي بس.
// أكريليك/سقف/تندة مالهاش سعر كيلو — بتتسعر باللوح أو بالمتر.
const profileKgStart = (p) => (p && p.material === 'pvc' ? 95 : 250);
for (const p of Object.values(DEFAULT_SETTINGS.profileSystems || {})) {
  if (!p || p.material === 'acryl' || p.material === 'sheet') continue;
  if (!(Number(p.pricePerKg) > 0) && (!p.material || p.material === 'aluminium' || p.material === 'pvc')) p.pricePerKg = profileKgStart(p);
}
for (const mat of Object.values(DEFAULT_SETTINGS.materials || {})) {
  for (const p of Object.values((mat && mat.profileSystems) || {})) {
    if (!p || !(p.material || mat.name === 'PVC')) continue;
    if (!(Number(p.pricePerKg) > 0)) p.pricePerKg = 95;
  }
}

export function cloneSettings(s = DEFAULT_SETTINGS) {
  const out = JSON.parse(JSON.stringify(s));
  // القطاع المرجعي (مثال منشور) بيانات تعليمية مش قطاع شغل: أي إعدادات جديدة
  // (ورشة، فرع، بروفايل جديد) مابتبدأش بيه. المصدر الوحيد ليه هو DEFAULT_SETTINGS.
  if (out && out.profileSystems && out.profileSystems.ref) delete out.profileSystems.ref;
  return out;
}

/**
 * دمج الإعدادات على مستوى الحقل.
 * تاب A فتح الإعدادات، تاب B غيّر الاسم، A غيّر التليفون: قبل كده A كان بيكتب نسخته
 * الكاملة من الذاكرة فيمسح تغيير B. دلوقتي بياخد من الذاكرة اللي اتغيّر عن وقت التحميل بس.
 */
export function mergeSettings(base, mine, theirs) {
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const walk = (b, m, t) => {
    if (!isObj(m)) return JSON.stringify(m) === JSON.stringify(b) ? t : m;
    const out = { ...(isObj(t) ? t : {}) };
    for (const k of Object.keys(m)) out[k] = walk(isObj(b) ? b[k] : undefined, m[k], isObj(t) ? t[k] : undefined);
    return out;
  };
  const merged = walk(base || {}, mine || {}, theirs || {});
  // «قطاع مرجعي (مثال منشور)» بيانات تعليمية: الدمج كان بيرجّعه من النسخة المخزّنة
  // كل مرة، فالترحيل ماكانش بيثبت. هنا بنشيله من الناتج نفسه — قبل ما يتكتب.
  if (isObj(merged.profileSystems) && merged.profileSystems.ref) delete merged.profileSystems.ref;
  return merged;
}

/**
 * فحص خانات حدود المقاسات السبع (٦ حدود + أقل طول باقة).
 * بترجع رسالة تقول الحد، أو null لو كله سليم. فاضية = مش مسجلة، وده مسموح.
 */
export function settingsLimitProblem(f) {
  const get = (k) => {
    const raw = f.get ? f.get(k) : f[k];
    if (raw == null || String(raw).trim() === '') return null;
    const v = Number(String(raw).replace(',', '.'));
    return Number.isFinite(v) ? v : NaN;
  };
  const fields = [
    ['limMinSashW', 'أقل عرض درفة', 1, 20000],
    ['limMaxSashW', 'أكبر عرض درفة', 1, 20000],
    ['limMinSashH', 'أقل ارتفاع درفة', 1, 20000],
    ['limMaxSashH', 'أكبر ارتفاع درفة', 1, 20000],
    ['limMinFrame', 'أقل عرض حلق', 1, 20000],
    ['limMaxLeaves', 'أقصى عدد درف', 1, 24],
    ['minOffcutCm', 'أقل طول باقة', 0, 2000]
  ];
  for (const [k, label, min, max] of fields) {
    const v = get(k);
    if (v == null) continue;
    if (!Number.isFinite(v)) return `${label}: لازم رقم (فاضي = مش مسجل)`;
    if (v < min || v > max) return `${label}: من ${arDigits(min)} لـ ${arDigits(max)}`;
    if (k === 'limMaxLeaves' && !Number.isInteger(v)) return `${label}: لازم عدد صحيح`;
  }
  const pairs = [
    ['limMinSashW', 'limMaxSashW', 'عرض الدرفة'],
    ['limMinSashH', 'limMaxSashH', 'ارتفاع الدرفة']
  ];
  for (const [a, b, label] of pairs) {
    const lo = get(a), hi = get(b);
    if (lo != null && hi != null && lo > hi) return `${label}: الأقل أكبر من الأكبر`;
  }
  return null;
}
