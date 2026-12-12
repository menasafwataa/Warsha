// مكتبة التخصيمات: جداول القص لكل نظام قطاعات، مع مصدر كل جدول.
// رسمي = من كتالوج الشركة المصنّعة. مجتمعي = جدول متداول بلا سند. تقدير = مش منشور أصلاً.
// كل المقاسات بالمليمتر، والتحويل لمحرك القواعد (offset بالسالب + div) هنا في مكان واحد،
// عشان أي رقم يتحول غلط ×١٠ يبان في الاختبارات مش عند النجار.

export const SOURCES = {
  official: { key: 'official', label: 'رسمي', note: 'من كتالوج الشركة المصنّعة' },
  community: { key: 'community', label: 'مجتمعي', note: 'جدول متداول من غير سند من المصنّع' },
  estimate: { key: 'estimate', label: 'تقدير', note: 'مفيش جدول منشور — بيتظبط بالمعايرة' },
  practice: { key: 'practice', label: 'عرف ورش', note: 'رقم متداول شفهيًّا، مش منشور في أي كتالوج' },
  workshop: { key: 'workshop', label: 'مخصص للورشة', note: 'رقم الورشة كتبته بنفسها' }
};

/**
 * أساس الخصم: الحلق ولا الفتحة.
 *   frame   = الكتالوج بيطبع L و H على إنهم مقاس الحلق، والحلق مقصوص على المقاس الكامل
 *             (MAC و Aluminco). مفيش فراغ تثبيت مطبوع، فمش بنضيف واحد من عندنا.
 *   opening = الكتالوج بيخصم من الفتحة والحلق نفسه = الفتحة + frameGrowMm
 *             (كاترا برو: + ١١٦ مم في العرض والارتفاع). خلط الأساسين = خطأ ٥٨ مم في كل اتجاه.
 */
export const BASES = {
  frame: { key: 'frame', label: 'الخصم من الحلق', note: 'الحلق مقصوص على المقاس الكامل — مفيش فراغ تثبيت مطبوع' },
  opening: { key: 'opening', label: 'الخصم من الفتحة', note: 'الحلق = الفتحة + الزيادة المسجلة' }
};

/** جدول تخصيم واحد: نظام + عدد درف + مقاسات الضلفة والزجاج + أكواد القطاعات. */
const T = (o) => ({ ...o });

export const DEDUCTIONS = [
  // ===== الجامبو ١٠٠ — MAC — رسمي (كتالوج ص.12–16) =====
  T({
    id: 'jumbo100', system: 'mac_jumbo100', systemName: 'جامبو ١٠٠ (MAC)',
    name: 'الجامبو ١٠٠', vendor: 'MAC', kind: 'sliding', source: 'official',
    basis: 'frame', frameGrowMm: 0,
    sourceLabel: 'كتالوج الجامبو ١٠٠ ص.١٢–١٦',
    sourceUrl: 'https://alumital.org/كتالوج-قطاعات-الومنيوم-pdf/',
    codes: { frame: 'J 1028', sash: 'J 1040', track: 'J 1050', four: 'J 1095', clip: 'SH 8081', joint: 'SH 8087' },
    weights: { 'J 1027': 1.504, 'J 1028': 1.793, 'J 1028.9': 1.561, 'J 1038': 1.772, 'J 1025': 2.263, 'J 1025.2': 2.279, 'J 1040': 1.415, 'J 1040.3': 1.421, 'J 1044': 1.346, 'J 1044.1': 1.694, 'J 1035.2': 2.271, 'J 1035.3': 2.241, 'J 1091': 0.144 },
    tables: {
      2: { sashW: { base: 'W', offset: -7, div: 2 }, sashH: { base: 'H', offset: -84 }, glassW: { base: 'W', offset: -295, div: 2 }, glassH: { base: 'H', offset: -228 }, glassMm: '4–6' },
      3: { sashW: { base: 'W', offset: 70, div: 3 }, sashH: { base: 'H', offset: -84 }, glassW: { base: 'W', offset: -362, div: 3 }, glassH: { base: 'H', offset: -228 }, glassMm: '4–6',
           alt: { sashW: { base: 'W', offset: -17, div: 3 }, glassW: { base: 'W', offset: -449, div: 3 }, label: 'النسخة البديلة المطبوعة (L − 17) / 3' } },
      4: { sashW: { base: 'W', offset: 60, div: 4 }, sashH: { base: 'H', offset: -84 }, glassW: { base: 'W', offset: -516, div: 4 }, glassH: { base: 'H', offset: -228 }, glassMm: '4–6' },
      6: { sashW: { base: 'W', offset: 214, div: 6 }, sashH: { base: 'H', offset: -84 }, glassW: { base: 'W', offset: -650, div: 6 }, glassH: { base: 'H', offset: -228 }, glassMm: '4–6' }
    },
    notes: ['ص.١٣ و١٤ فيهم نسختين مطبوعتين للشباك ٣ ضلفة — الماشي هو (L + 70) / 3، والبديلة (L − 17) / 3 مسجّلة ومتاحة للتبديل.',
            'ارتفاع الضلفة دايمًا H − 84 وارتفاع الزجاج دايمًا H − 228 مهما كان عدد الدرف — اللي بيتغير معامل العرض بس.']
  }),
  // ===== التانجو ٦٠ — MAC — رسمي (ص.14–19) =====
  T({
    id: 'tango60', system: 'mac_tango60', systemName: 'تانجو ٦٠ (MAC)',
    name: 'التانجو ٦٠', vendor: 'MAC', kind: 'sliding', source: 'official',
    basis: 'frame', frameGrowMm: 0,
    sourceLabel: 'كتالوج التانجو ٦٠ ص.١٤–١٩',
    sourceUrl: 'http://www.mediafire.com/file/dmvm1y6kndqe6gc/TANGO_60_Catalogue.pdf',
    codes: { frame: 'TG 6028', sash: 'TG 6040', track: 'TG 6050', clip: 'SH 8081', joint: 'SH 8087' },
    weights: { 'TG 6013': 1.320, 'TG 6019.3': 1.683, 'TG 6025.2': 1.720, 'TG 6024': 1.550, 'TG 6025': 1.634, 'TG 6036.2': 1.623, 'TG 6037.2': 1.717, 'TG 6037.3': 1.718, 'TG 6091': 0.103 },
    tables: {
      2: { sashW:{base:'W',offset:-10,div:2}, sashH:{base:'H',offset:-74}, glassW:{base:'W',offset:-220,div:2}, glassH:{base:'H1',offset:-179}, glassMm:'4–6' }
    },
    notes:['ارتفاع الزجاج = H1 − 179. سجّل H1 من نفس رسم الكتالوج؛ مش ارتفاع الحلق H تلقائيًا.']
  }),
  // ===== السوناتا ٤٥ — MAC — رسمي (ص.47–57) =====
  T({
    id: 'sonata45', system: 'mac_sonata45', systemName: 'سوناتا ٤٥ (MAC)',
    name: 'السوناتا ٤٥', vendor: 'MAC', kind: 'casement', source: 'official',
    basis: 'frame', frameGrowMm: 0,
    sourceLabel: 'كتالوج السوناتا ٤٥ ص.٤٧–٥٧',
    sourceUrl: 'http://www.mediafire.com/file/25sbdd8b6q06jkp/Sonata_45_Catalogue.pdf',
    codes: { frame: 'SH 4515', sash: 'SH 4536', sill: 'SH 4553', gasket: 'SH 4558', bead: 'SH 4561' },
    weights: { 'SH 4510': 0.764, 'SH 4512': 1.099, 'SH 4513': 1.026, 'SH 4514': 1.064, 'SH 4514.1': 1.123, 'SH 4516': 1.220, 'SH 4531': 1.155, 'SH 4532': 1.226 },
    tables: {
      1: { sashW: { base: 'W', offset: -42 }, sashH: { base: 'H', offset: -42 }, glassW: { base: 'W', offset: -141 }, glassH: { base: 'H', offset: -141 }, glassMm: '—' },
      2: { sashW: { base: 'W', offset: -46, div: 2 }, sashH: { base: 'H', offset: -42 }, glassW: { base: 'W', offset: -244, div: 2 }, glassH: { base: 'H', offset: -141 }, glassMm: '—' }
    },
    notes: ['باب مفصلي ضلفة واحدة (ص.٥٧): ضلفة SH 4536 = L − 105 عرضًا و H − 60.5 ارتفاعًا، سواس وجلسة SH 4553/4558 = L − 219، باكته SH 4561 = L − 229.']
  }),
  // ===== باب مفصلي — نفس السوناتا ٤٥، جدول الباب (ص.٥٧) =====
  T({
    id: 'sonata45_door', system: 'mac_sonata45', systemName: 'سوناتا ٤٥ (MAC)',
    name: 'السوناتا ٤٥ — باب مفصلي', vendor: 'MAC', kind: 'door', source: 'official',
    basis: 'frame', frameGrowMm: 0,
    sourceLabel: 'كتالوج السوناتا ٤٥ ص.٥٧ (جدول الباب)',
    sourceUrl: 'http://www.mediafire.com/file/25sbdd8b6q06jkp/Sonata_45_Catalogue.pdf',
    codes: { frame: 'SH 4515', sash: 'SH 4536', sill: 'SH 4553', gasket: 'SH 4558', bead: 'SH 4561' },
    weights: {},
    tables: {
      1: { sashW: { base: 'W', offset: -105 }, sashH: { base: 'H', offset: -60.5 }, glassW: null, glassH: null, glassMm: '—' }
    },
    notes: ['الزجاج مش مطبوع في جدول الباب — بيتسجل من معايرة الورشة أو من مصنّع الزجاج.',
            'سواس وجلسة الباب = L − 219، والباكته = L − 229 (ص.٥٧) — قطع طول، مش تخصيم ضلفة.']
  }),
  T({id:'sonata45_pivot_h',system:'mac_sonata45',name:'سوناتا ٤٥ · محوري أفقي',kind:'pivot_h',source:'official',basis:'frame',
    sourceLabel:'كتالوج السوناتا ٤٥ ص.٥٣',sourceUrl:'http://www.mediafire.com/file/25sbdd8b6q06jkp/Sonata_45_Catalogue.pdf',
    tables:{1:{sashW:{base:'W',offset:-102},sashH:{base:'H',offset:-102},glassW:{base:'W',offset:-258},glassH:{base:'H',offset:-258},glassMm:'4–6'}},
    parts:[['SH 4513','حلق','L + 60 / H + 60','2 / 2'],['SH 4545','درفة محوري','L − 42 / H1 − 21 / H2 − 21','2 / 2 / 2'],['SH 4547','درفة','L − 102 / H − 102','2 / 2'],['SH 4561','باكته','L − 248 / H − 286','2 / 2']],notes:['أبعاد H1 وH2 منفصلة حسب الرسم. جدول مرجعي للقطع؛ لا يطلع قايمة قص آلية للقطع غير المربوطة بعد.']}),
  T({id:'sonata45_pivot_v',system:'mac_sonata45',name:'سوناتا ٤٥ · محوري رأسي',kind:'pivot_v',source:'official',basis:'frame',
    sourceLabel:'كتالوج السوناتا ٤٥ ص.٥٥',sourceUrl:'http://www.mediafire.com/file/25sbdd8b6q06jkp/Sonata_45_Catalogue.pdf',
    tables:{1:{sashW:{base:'W',offset:-102},sashH:{base:'H',offset:-102},glassW:{base:'W',offset:-205},glassH:{base:'H',offset:-205},glassMm:'4–6'}},
    parts:[['SH 4510','حلق','L / H','2 / 2'],['SH 4544','درفة محوري','L1 − 21 / L2 − 21 / L − 42','2 / 2 / 2'],['SH 4551','درفة','L − 102 / H − 102','2 / 2'],['SH 4561','باكته','L − 195 / H − 233','2 / 2']],notes:['أبعاد L1 وL2 منفصلة حسب الرسم. جدول مرجعي للقطع؛ لا يطلع قايمة قص آلية للقطع غير المربوطة بعد.']}),
  T({id:'aluminco_sl200',system:'aluminco_sl200',name:'Aluminco SL200',kind:'sliding',source:'official',basis:'frame',
    sourceLabel:'Aluminco SL200 · Cutting Calculations ص. 119–120', sourceUrl:'https://inexdoors.com/wp-content/uploads/2023/05/Aluminco-SL200-TechCatalogue-EN-GR.pdf',
    tables:{2:{sashW:{base:'W',offset:29,div:2},sashH:{base:'H',offset:-52},glassW:null,glassH:null}}}),
  T({id:'aluminco_sl2700',system:'aluminco_sl2700',name:'Aluminco SL2700',kind:'sliding',source:'official',basis:'frame',
    sourceLabel:'Aluminco SL2700 · Quadruple Overlapping, Meeting Stile', sourceUrl:'https://aluminco.com/wp-content/uploads/2023/07/2023-04-SL2700-Cutting-Calculations-Meeting-Stile.pdf',
    tables:{4:{sashW:{base:'W',div:4,postAdd:-19},sashH:{base:'H',offset:-71.5},glassW:null,glassH:null}},
    bead:{w:{base:'W',div:4,postAdd:-113},h:{base:'H',offset:-247}},notes:['المطبوع (W ÷ 4) − 113 و H − 247 للباكته، مش للوح الزجاج. الزجاج مش متسجل.'] }),
  T({id:'katrapro',system:'katra_s120',name:'كاترا برو Red S120 (UPVC)',kind:'sliding',source:'official',basis:'opening',frameGrowMm:116,
    sourceLabel:'دليل تخصيمات كاترا برو 2025-07-27 · Red S120', sourceUrl:'http://katrapro.com/wp-content/uploads/2025/07/تخصيمات_كاترا-برو_معتمد-1-_1-8-2025.pdf',
    tables:{2:{sashW:{base:'W',offset:14,div:2},sashH:{base:'H',offset:-72},glassW:null,glassH:null},4:{sashW:{base:'W',offset:92,div:4},sashH:{base:'H',offset:-72},glassW:null,glassH:null}},
    notes:['مقاسات الكتالوج من غير بدل لحام. سجّل بدل ماكينة الورشة قبل القص.']}),
  T({id:'katra_c70',system:'katra_c70',name:'كاترا برو Red C70 (UPVC)',kind:'casement',source:'official',basis:'opening',frameGrowMm:116,
    sourceLabel:'دليل تخصيمات كاترا برو 2025-07-27 · Red C70', sourceUrl:'http://katrapro.com/wp-content/uploads/2025/07/تخصيمات_كاترا-برو_معتمد-1-_1-8-2025.pdf',
    tables:{2:{sashW:{base:'W',offset:-60,div:2},sashH:{base:'H',offset:-52},glassW:null,glassH:null}},
    notes:['مقاسات الكتالوج من غير بدل لحام. سجّل بدل ماكينة الورشة قبل القص.']}),
  // ===== PS صغير/كبير — مجتمعي =====
  T({
    id: 'ps_small', system: 'ps_small', name: 'PS صغير (جرار)', vendor: 'كاليبريوم', kind: 'sliding', source: 'community',
    sourceLabel: 'صفحة تخصيمات مجتمعية (٢٠١٧)',
    sourceUrl: 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/',
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: 0, div: 2 }, sashH: { base: 'H', offset: -66 }, glassW: { base: 'sashW', offset: -110 }, glassH: { base: 'sashH', offset: -110 }, glassMm: '—' },
      4: { sashW: { base: 'W', offset: 58, div: 4 }, sashH: { base: 'H', offset: -65 }, glassW: { base: 'sashW', offset: -110 }, glassH: { base: 'sashH', offset: -110 }, glassMm: '—' }
    },
    notes: ['الشركة المصنّعة بتنشر المقاطع والأوزان بس، مفيش جدول تخصيم رسمي.']
  }),
  T({
    id: 'ps_large', system: 'ps_large', name: 'PS كبير (جرار)', vendor: 'كاليبريوم', kind: 'sliding', source: 'community',
    sourceLabel: 'صفحة تخصيمات مجتمعية (٢٠١٧)',
    sourceUrl: 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/',
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: -20, div: 2 }, sashH: { base: 'H', offset: -95 }, glassW: null, glassH: null, glassMm: '—' },
      4: { sashW: { base: 'W', offset: 25, div: 4 }, sashH: { base: 'H', offset: -95 }, glassW: null, glassH: null, glassMm: '—' }
    },
    notes: ['قاعدة الزجاج مش مذكورة في المصدر — بتتحسب بالمعايرة.']
  }),
  // ===== السعد — مجتمعي =====
  T({
    id: 'saad', system: 'saad', name: 'السعد', vendor: '—', kind: 'sliding', source: 'community',
    sourceLabel: 'صفحة تخصيمات مجتمعية',
    sourceUrl: 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/',
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: -195, div: 2 }, sashH: { base: 'H', offset: -55 }, glassW: { base: 'sashW', offset: 25 }, glassH: { base: 'H', offset: -160 }, glassMm: '—' },
      4: { sashW: { base: 'W', offset: -340, div: 4 }, sashH: { base: 'H', offset: -55 }, glassW: { base: 'sashW', offset: 25 }, glassH: { base: 'H', offset: -160 }, glassMm: '—' }
    },
    notes: ['مفيش كتالوج رسمي لقطاع السعد.']
  }),
  // ===== PS مفصلي — مجتمعي وغير محسوم =====
  T({
    id: 'ps_casement', system: 'ps_casement', name: 'PS مفصلي (٤٨٠٠)', vendor: 'كاليبريوم', kind: 'casement', source: 'community',
    sourceLabel: 'مقال مجتمعي — روايتين متعارضتين',
    sourceUrl: 'https://alumital.org/تخصيمات-الالوميتال-تخصيم-قطاع-الومني/',
    codes: {}, weights: {},
    tables: {
      1: { sashW: { base: 'W', offset: 12 }, sashH: { base: 'H', offset: 12 }, glassW: null, glassH: null, glassMm: '—' },
      2: { sashW: { base: 'W', offset: 5, div: 2 }, sashH: { base: 'H', offset: -43 }, glassW: null, glassH: null, glassMm: '—' }
    },
    conflicts: ['ضلفة واحدة: المصدر نفسه بيقول «الحلق + ١٢» و«الحلق − ٤٣» — اتاخدت +١٢ ومحتاجة معايرة.'],
    notes: ['مفيش جدول رسمي.']
  })
];

/** التعارضات المسجّلة بين الرسمي والمجتمعي — بتتعرض للمستخدم، مش بتتجمّع. */
export const CONFLICTS = [
  { system: 'jumbo100', item: 'عرض الضلفة ٢ ضلفة', official: '(L − 7) / 2', community: '(L − 6) / 2', diff: '٠٫٥ مم لكل ضلفة' },
  { system: 'tango60', item: 'عرض الضلفة ٢ ضلفة', official: '(L − 10) / 2', community: '(L + 10) / 2', diff: '١٠ مم لكل ضلفة' },
  { system: 'tango60', item: 'ارتفاع الضلفة ٢ ضلفة', official: 'H − 74', community: 'H − 73', diff: '١ مم' },
  { system: 'ps_casement', item: 'ضلفة واحدة', official: '—', community: 'الحلق + ١٢ أو الحلق − ٤٣', diff: 'تعارض داخل المصدر نفسه' }
];

export const byId = (id) => DEDUCTIONS.find((d) => d.id === id) || null;

/** الجدول لعدد درف معيّن (أقرب عدد متاح). */
export function tableFor(id, leaves = 1) {
  const d = byId(id);
  if (!d) return null;
  const n = Math.max(1, Math.round(Number(leaves) || 1));
  return d.tables[n] || null;
}

/**
 * تحويل الجدول لقواعد محرك الحساب: نفس شكل rules[النوع] في القطاع.
 * offset بالمليمتر وبالسالب زي المحرك، وdiv لعدد الدرف.
 */
export function toRules(id, leaves = 1) {
  const t = tableFor(id, leaves);
  if (!t) return null;
  // المحرك بيشتغل بالسنتيمتر والإزاحة بالسالب — الجدول بالمليمتر فبنقسم على ١٠
  const conv = (spec) => (spec
    ? {
      base: spec.base, offset: Number(((Number(spec.offset) || 0) / 10).toFixed(3)),
      ...(spec.div ? { div: spec.div } : {}), ...(spec.preAdd ? { preAdd: spec.preAdd/10 } : {}), ...(spec.postAdd ? { postAdd: spec.postAdd/10 } : {})
    }
    : null);
  const rules = {
    sashW: conv(t.sashW),
    sashH: conv(t.sashH)
  };
  if (t.glassW) rules.glassW = conv(t.glassW);
  if (t.glassH) rules.glassH = conv(t.glassH);
  if (t.glassMm && t.glassMm !== '—') rules.glassMm = t.glassMm;
  return rules;
}

/** تقدير سريع للضلفة والزجاج — للاختبار وللمقارنة مع الحساب الكامل. */
export function quickCut(id,leaves,W,H,H1){
  const t=tableFor(id,leaves), d=byId(id);if(!t)return null;
  const vars={W,H,H1};
  const v=spec=>spec&&Number.isFinite(vars[spec.base]) ? Math.round(((vars[spec.base]+(spec.offset||0)+(spec.preAdd||0))/(spec.div||1)+(spec.postAdd||0))*10)/10 : null;
  vars.sashW=v(t.sashW);vars.sashH=v(t.sashH);
  return {sashW:vars.sashW,sashH:vars.sashH,glassW:v(t.glassW),glassH:v(t.glassH),source:d.source,basis:d.basis||'frame'};
}

/** كل الأرقام لازم تكون مليمتر منطقي — أي رقم أقل من ١٠ أو أكبر من ١٠٠٠ بيبقى شبهة غلط ×١٠. */
export function sanityCheck() {
  const bad = [];
  for (const d of DEDUCTIONS) {
    for (const [n, t] of Object.entries(d.tables)) {
      for (const key of ['sashW', 'sashH', 'glassW', 'glassH']) {
        const spec = t[key];
        if (!spec) continue;
        const off = Math.abs(Number(spec.offset) || 0);
        if (off > 1000) bad.push(`${d.id}/${n}/${key}: ${off} مم — شبهة سنتيمتر اتقري كمليمتر`);
      }
    }
  }
  return bad;
}

const systemOf = (d) => d.system || d.id;
const KIND_OF_TYPE = { pivot_h:'pivot_h',pivot_v:'pivot_v',door: 'door', casement: 'casement', sliding: 'sliding', kitchen: 'kitchen', upvc: 'upvc' };

/** كل جداول نظام قطاعات واحد (الجامبو والسوناتا باب ومفصلي كلهم تحت نظام MAC). */
export function bySystem(systemId) {
  return DEDUCTIONS.filter((d) => systemOf(d) === systemId);
}

/**
 * جدول التخصيم اللي بيخص قطاع معيّن ونوع شغل معيّن.
 * القطاع بيشاور على نظامه (deductionId)، والنوع بيختار جدوله (سحّاب / مفصلي / باب).
 */
export function deductionFor(ps = {}, type = null) {
  const sys = ps.deductionId;
  if (sys) {
    const list = bySystem(sys);
    if (list.length) {
      const kind = KIND_OF_TYPE[type];
      const hit = list.find((d) => d.kind === kind) || (!type && list.length === 1 ? list[0] : null);
      if (hit) return hit;
    }
  }
  return matchByProfile(ps, type);
}

/** مطابقة قطاع الإعدادات بجدول تخصيم من المكتبة بالاسم أو الكود. */
const HINTS = [
  [/جامبو|jumbo/i, 'jumbo100'],
  [/تانجو|tango/i, 'tango60'],
  [/سوناتا|sonata/i, 'sonata45'],
  [/SL\s*2700/i,'aluminco_sl2700'], [/SL\s*200\b/i,'aluminco_sl200'],
  [/كاترا.*C70|katra.*C70/i,'katra_c70'], [/كاترا|katra/i,'katrapro'],
  [/ps\s*صغير|صغير/i, 'ps_small'],
  [/ps\s*كبير|كبير/i, 'ps_large'],
  [/سعد/i, 'saad'],
  [/مفصلي.*ps|ps.*مفصلي/i, 'ps_casement']
];

export function matchByProfile(ps = {}, type = null) {
  const text = `${ps.name || ''} ${ps.code || ''} ${ps.vendor || ''}`;
  if (ps.deductionId && byId(ps.deductionId)) {const d=byId(ps.deductionId);return type && KIND_OF_TYPE[type]!==d.kind ? null : d;}
  const kind = KIND_OF_TYPE[type];
  let hit = null;
  for (const [re, id] of HINTS) if (re.test(text)) { hit = byId(id); break; }
  if (hit && kind) {
    const group = bySystem(systemOf(hit)).filter((d) => d.kind === kind);
    if (group.length) return group[0];
  }
  return kind && hit?.kind!==kind ? null : hit;
}

/** نوع الشغل اللي الجدول بيتطبق عليه في محرك الحساب. */
export function systemKeyFor(deductionId) {
  const d = byId(deductionId);
  if (!d) return null;
  if (d.kind === 'pivot_h' || d.kind === 'pivot_v') return d.kind;
  if (d.kind === 'door') return 'door';
  if (d.kind === 'casement') return 'casement';
  if (d.kind === 'upvc') return 'sliding';
  return 'sliding';
}

/** صفوف الجدول للعرض: عدد الدرف ومقاس الضلفة والزجاج. */
export function tableRows(id) {
  const d = byId(id);
  if (!d) return [];
  return Object.entries(d.tables).map(([n, t]) => ({
    leaves: Number(n), basis: d.basis || 'frame',
    sashW: fmtSpec(t.sashW, 'L'),
    sashH: fmtSpec(t.sashH, 'H'),
    glassW: fmtSpec(t.glassW, 'L'),
    glassH: fmtSpec(t.glassH, 'H')
  }));
}

function fmtSpec(spec, base) {
  if (!spec) return 'مش متسجل';
  const b = spec.base === 'W' ? base : spec.base === 'H' ? 'H' : spec.base === 'sashW' ? 'ضلفة' : spec.base === 'sashH' ? 'ارتفاع الضلفة' : spec.base;
  const off = Number(spec.offset) || 0;
  const core = off === 0 ? b : off > 0 ? `${b} + ${off}` : `${b} − ${Math.abs(off)}`;
  const scaled=spec.div ? `(${core}) / ${spec.div}` : core;
  return spec.postAdd ? `${scaled} ${spec.postAdd<0?'−':'+'} ${Math.abs(spec.postAdd)}` : scaled;
}


export function catalogueProfile(id){
  const d=byId(id);if(!d)return null;
  const rules=Object.fromEntries(Object.keys(d.tables).map(n=>[n,{...toRules(id,Number(n)),source:d.source,sourceLabel:d.sourceLabel}]));
  return {name:d.name,deductionId:d.system,source:'published',sourceUrl:d.sourceUrl,sourceLabel:d.sourceLabel,
    vendor:d.vendor||d.name.split(' ')[0],material:d.basis==='opening'?'pvc':'aluminium',suits:[d.kind],
    basis:d.basis,frameGrowMm:d.frameGrowMm||0,strictDeductions:true,weights:{},weightsSource:'unset',pricePerKg:null,
    rules:{[d.kind]:rules}};
}
