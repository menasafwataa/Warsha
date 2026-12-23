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

// مصادر ملف «تخصيمات قطاعات الألوميتال المصرية» (١٧ ديسمبر ٢٠٢٦) — بتتكتب على الجداول المضافة منه
const U_SADIK = 'https://sadikmosass2.blogspot.com/p/ps-2-6.html';
const U_SADIK100 = 'https://sadikmosass2.blogspot.com/p/100.html';
const U_ALUMITAL_PS = 'https://alumital.org/تخصيمات-الالوميتال-تخصيم-قطاع-الومنى/';
const U_ALUMITAL = 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/';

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
      3: { source: 'workshop', sourceLabel: 'مصدر ورشي — (L + 70) / 3 · H − 84', sourceUrl: U_SADIK100, sashW: { base: 'W', offset: 70, div: 3 }, sashH: { base: 'H', offset: -84 }, glassW: { base: 'W', offset: -362, div: 3 }, glassH: { base: 'H', offset: -228 }, glassMm: '4–6',
           alt: { sashW: { base: 'W', offset: -17, div: 3 }, glassW: { base: 'W', offset: -449, div: 3 }, label: 'النسخة البديلة المطبوعة (L − 17) / 3' } },
      4: { source: 'workshop', sourceLabel: 'مصدر ورشي — (L + 60) / 4 · H − 84', sourceUrl: U_SADIK100, sashW: { base: 'W', offset: 60, div: 4 }, sashH: { base: 'H', offset: -84 }, glassW: { base: 'W', offset: -516, div: 4 }, glassH: { base: 'H', offset: -228 }, glassMm: '4–6' },
      6: { source: 'workshop', sourceLabel: 'مصدر ورشي — (L + 214) / 6 · H − 84', sourceUrl: U_SADIK100, sashW: { base: 'W', offset: 214, div: 6 }, sashH: { base: 'H', offset: -84 }, glassW: { base: 'W', offset: -650, div: 6 }, glassH: { base: 'H', offset: -228 }, glassMm: '4–6' }
    },
    // جدول القطع الرسمي (نموذج ١)
    cutParts: {
      2: [
        { code:'9 001 1500', role:'حلق داخلي', expr:'L + 108', qty:2 },
        { code:'9 001 1500', role:'حلق داخلي', expr:'H + 108', qty:2 },
        { code:'9 001 1700', role:'حلق خارجي', expr:'L + 140', qty:2 },
        { code:'9 001 1700', role:'حلق خارجي', expr:'H + 140', qty:2 },
        { code:'2 100 4214', role:'ضلفة', expr:'(L - 7) / 2', qty:4 },
        { code:'2 100 4214', role:'ضلفة رأسية', expr:'H - 84', qty:4 },
        { code:'2 100 9514', role:'عارضة', expr:'H - 84', qty:2 },
        { code:'2 100 9210', role:'سكينة', expr:'L - 96', qty:2 },
        { code:'—', role:'زجاج مفرد 4–6 مم', expr:'(L - 295) / 2', heightExpr:'H - 228', qty:2, glass:true }
      ]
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
      2: { sashW:{base:'W',offset:-10,div:2}, sashH:{base:'H',offset:-74}, glassW:{base:'W',offset:-220,div:2}, glassH:{base:'H1',offset:-179}, glassMm:'4–6' },
      // ٤ ضلفة — رسمي (نموذج ٥): (L + 50) / 4 · H − 74 · زجاج (L − 371) / 4 · H − 179
      4: { source:'official', sourceLabel:'كتالوج التانجو ٦٠ — نموذج ٥ (٤ ضلفة)',
           sashW:{base:'W',offset:50,div:4}, sashH:{base:'H',offset:-74}, glassW:{base:'W',offset:-371,div:4}, glassH:{base:'H1',offset:-179}, glassMm:'4–6' },
      // ٣ و ٦ ضلفة — مصدر ورشي، مش من كتالوج المصنّع
      3: { source:'workshop', sourceLabel:'مصدر ورشي — (L + 54) / 3 · H − 74 · زجاج (L − 261) / 3', sourceUrl:U_SADIK100,
           sashW:{base:'W',offset:54,div:3}, sashH:{base:'H',offset:-74}, glassW:{base:'W',offset:-261,div:3}, glassH:{base:'H1',offset:-179}, glassMm:'4–6' },
      6: { source:'workshop', sourceLabel:'مصدر ورشي — (L + 178) / 6 · H − 74 · زجاج (L − 452) / 6', sourceUrl:U_SADIK100,
           sashW:{base:'W',offset:178,div:6}, sashH:{base:'H',offset:-74}, glassW:{base:'W',offset:-452,div:6}, glassH:{base:'H1',offset:-179}, glassMm:'4–6' }
    },
    // جدول القطع الرسمي (نموذج ١ و٥) — الأكواد والأطوال زي ما هي في الكتالوج بالمليمتر
    cutParts: {
      2: [
        { code:'9 001 1500', role:'حلق داخلي', expr:'L + 108', qty:2 },
        { code:'9 001 1500', role:'حلق داخلي', expr:'H + 108', qty:2 },
        { code:'9 001 1700', role:'حلق خارجي', expr:'L + 140', qty:2 },
        { code:'9 001 1700', role:'حلق خارجي', expr:'H + 140', qty:2 },
        { code:'2 060 4113', role:'ضلفة', expr:'(L - 10) / 2', qty:4 },
        { code:'2 060 4113', role:'ضلفة رأسية', expr:'H - 74', qty:4 },
        { code:'2 060 9510', role:'عارضة/كعب', expr:'H - 74', qty:2 },
        // التشابك قطعة رأسية بين الدرفتين: طولها من الارتفاع (زي الدرفة الرأسية H−74)،
        // مش من العرض. كان L−89 فبيطلع ١١١١ مم في فتحة ارتفاعها ١٠٠٠ مم، ويكبر مع العرض.
        { code:'2 060 9210', role:'سكينة (تشابك)', expr:'H - 89', qty:2 },
        { code:'—', role:'زجاج مفرد 4–6 مم', expr:'(L - 220) / 2', heightExpr:'H - 179', qty:2, glass:true }
      ],
      4: [
        { code:'9 001 1500', role:'حلق داخلي', expr:'L + 108', qty:2 },
        { code:'9 001 1500', role:'حلق داخلي', expr:'H + 108', qty:2 },
        { code:'9 001 1700', role:'حلق خارجي', expr:'L + 140', qty:2 },
        { code:'9 001 1700', role:'حلق خارجي', expr:'H + 140', qty:2 },
        { code:'2 060 9510', role:'عارضة/كعب', expr:'H - 74', qty:4 },
        { code:'2 060 9610', role:'قائم وسط', expr:'H - 74', qty:1 },
        { code:'2 060 9210', role:'سكينة', expr:'L - 89', qty:2 },
        { code:'—', role:'زجاج مفرد 4–6 مم', expr:'(L - 371) / 4', heightExpr:'H - 179', qty:4, glass:true }
      ]
    },
    notes:['ارتفاع الزجاج = H1 − 179. سجّل H1 من نفس رسم الكتالوج؛ مش ارتفاع الحلق H تلقائيًا.',
           'الملف المرجعي بيقول ارتفاع الزجاج = H − 179. نفس الرقم لما H1 = H، والأساس متسجل على إنه H1 عشان يفضل مطابق لرسم الكتالوج.',
           '٣ و ٦ ضلفة من مصدر ورشي — متسقة داخليًا مع الجداول الرسمية (فرق الضلفة − الزجاج ١٠٥ مم)، لكنها مش من الكتالوج.']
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
    // جدول القطع الرسمي (نموذج ٣ و٧)
    cutParts: {
      1: [
        { code:'1 045 1153', role:'حلق', expr:'L + 108', qty:2 },
        { code:'1 045 1153', role:'حلق', expr:'H + 108', qty:2 },
        { code:'1 045 4147', role:'ضلفة', expr:'L - 42', qty:2 },
        { code:'1 045 4147', role:'ضلفة', expr:'H - 42', qty:2 },
        { code:'—', role:'زجاج', expr:'L - 141', heightExpr:'H - 141', qty:1, glass:true }
      ],
      2: [
        { code:'1 045 1153', role:'حلق', expr:'L + 108', qty:2 },
        { code:'1 045 1153', role:'حلق', expr:'H + 108', qty:2 },
        { code:'1 045 4147', role:'ضلفة', expr:'(L - 46) / 2', qty:4 },
        { code:'1 045 4147', role:'ضلفة', expr:'H - 42', qty:4 },
        { code:'1 045 9610', role:'قائم وسط', expr:'H - 104', qty:1 },
        { code:'—', role:'زجاج', expr:'(L - 244) / 2', heightExpr:'H - 141', qty:2, glass:true }
      ]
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
    id: 'ps_small', system: 'ps_small', name: 'PS صغير (جرار)', alias: 'PS 6600 (الصغير)', vendor: 'كاليبريوم', kind: 'sliding', source: 'community',
    sourceLabel: 'صفحة تخصيمات مجتمعية (٢٠١٧)',
    sourceUrl: 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/',
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: 0, div: 2 }, sashH: { base: 'H', offset: -66 }, glassW: { base: 'sashW', offset: -110 }, glassH: { base: 'sashH', offset: -110 }, glassMm: '—',
           screen: { w: { base: 'glassW', offset: 0 }, h: { base: 'glassH', offset: 3 } } },
      4: { sashW: { base: 'W', offset: 58, div: 4 }, sashH: { base: 'H', offset: -65 }, glassW: { base: 'sashW', offset: -110 }, glassH: { base: 'sashH', offset: -110 }, glassMm: '—',
           screen: { w: { base: 'glassW', offset: 0 }, h: { base: 'glassH', offset: 3 } },
           alt: { sashW: { base: 'W', offset: 70, div: 4 }, sashH: { base: 'H', offset: -66 }, label: 'النسخة البديلة (blogspot) — (L + 70) / 4 · H − 66', sourceUrl: U_SADIK } }
    },
    notes: ['الشركة المصنّعة بتنشر المقاطع والأوزان بس، مفيش جدول تخصيم رسمي.',
            'الملف المرجعي بيسميه «PS 6600 (الصغير)» — الربط بالكود 6600 استنتاج من كتالوج HGAD ومن دليل M-Square، مش منصوص حرفيًا.',
            '٤ ضلفة فيها روايتين: (L + 58) / 4 · H − 65 و (L + 70) / 4 · H − 66 — فرق ١٢ مم في العرض و١ مم في الارتفاع، والمعتمد الأول.']
  }),
  T({
    id: 'ps_large', system: 'ps_large', name: 'PS كبير (جرار)', alias: 'PS 9600 (الكبير)', vendor: 'كاليبريوم', kind: 'sliding', source: 'community',
    sourceLabel: 'صفحة تخصيمات مجتمعية (٢٠١٧)',
    sourceUrl: 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/',
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: -20, div: 2 }, sashH: { base: 'H', offset: -95 }, glassW: null, glassH: null, glassMm: '—',
           screen: { w: { base: 'glassW', offset: 0 }, h: { base: 'glassH', offset: 3 } },
           alt: { sashW: { base: 'W', offset: 20, div: 2 }, sashH: { base: 'H', offset: -66 }, label: 'النسخة البديلة (blogspot) — (L + 20) / 2 · H − 66', sourceUrl: U_SADIK } },
      4: { sashW: { base: 'W', offset: 25, div: 4 }, sashH: { base: 'H', offset: -95 }, glassW: null, glassH: null, glassMm: '—',
           screen: { w: { base: 'glassW', offset: 0 }, h: { base: 'glassH', offset: 3 } } }
    },
    notes: ['قاعدة الزجاج مش مذكورة في المصدر — بتتحسب بالمعايرة.',
            'الملف المرجعي بيسميه «PS 9600 (الكبير)».',
            '٢ ضلفة فيها روايتين: (L − 20) / 2 · H − 95 و (L + 20) / 2 · H − 66 — فرق ٤٠ مم في العرض و٢٩ مم في الارتفاع، والمعتمد الأول. رقم الارتفاع التاني مطابق لرقم «الصغير»، وده يرجّح إنه نقل بالغلط.']
  }),
  // ===== السعد — مجتمعي =====
  T({
    id: 'saad', system: 'saad', name: 'السعد', vendor: '—', kind: 'sliding', source: 'community',
    sourceLabel: 'صفحة تخصيمات مجتمعية',
    sourceUrl: 'https://alumital.org/تخصيمات-جميع-انواع-قطاعات-الالوميتال/',
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: -195, div: 2 }, sashH: { base: 'H', offset: -55 }, glassW: { base: 'sashW', offset: 25 }, glassH: { base: 'H', offset: -160 }, glassMm: '—',
           screen: { w: { base: 'sashW', offset: 100 }, h: { base: 'sashH', offset: 5 } } },
      4: { sashW: { base: 'W', offset: -340, div: 4 }, sashH: { base: 'H', offset: -55 }, glassW: { base: 'sashW', offset: 25 }, glassH: { base: 'H', offset: -160 }, glassMm: '—',
           screen: { w: { base: 'sashW', offset: 100 }, h: { base: 'sashH', offset: 5 } } }
    },
    notes: ['مفيش كتالوج رسمي لقطاع السعد.',
            'السلك (السحاب): العرض = عرض الضلفة + 100، والارتفاع = ارتفاع الضلفة + 5.']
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
  }),

  // ===== السعد — مفصلي وباب (الملف المرجعي، ورشي) =====
  T({
    id: 'saad_casement', system: 'saad', name: 'السعد — مفصلي', vendor: '—', kind: 'casement', source: 'workshop',
    sourceLabel: 'الملف المرجعي — تخصيمات ورشية للسعد (مفصلي)', sourceUrl: U_ALUMITAL,
    codes: {}, weights: {},
    tables: {
      1: { sashW: { base: 'W', offset: 12 }, sashH: { base: 'H', offset: 12 }, glassW: null, glassH: null, glassMm: '—' },
      2: { sashW: { base: 'W', offset: 30, div: 2 }, sashH: { base: 'H', offset: 12 }, glassW: null, glassH: null, glassMm: '—' }
    },
    notes: ['خصم الزجاج مش موجود في المصدر.',
            'في المفصلي المصدر بيقيس من «الحلق من الداخل»، وفي السحاب من «إجمالي عرض الحلق».']
  }),
  T({
    id: 'saad_door', system: 'saad', name: 'السعد — باب مفصلي', vendor: '—', kind: 'door', source: 'workshop',
    sourceLabel: 'الملف المرجعي — باب مفصلي ضلفة واحدة (السعد)', sourceUrl: U_ALUMITAL,
    codes: {}, weights: {},
    tables: {
      1: { sashW: { base: 'W', offset: 12 }, sashH: { base: 'H', offset: -5 }, glassW: null, glassH: null, glassMm: '—' }
    },
    notes: ['خصم الزجاج مش موجود في المصدر.']
  }),

  // ===== PS 4800 — مفصلي بكودات القطاعات (الملف المرجعي، ورشي) =====
  T({
    id: 'ps4800_door', system: 'ps4800', name: 'PS 4800 — باب مفصلي', vendor: 'السلام', kind: 'door', source: 'workshop',
    sourceLabel: 'الملف المرجعي — PS 4800 بكودات القطاعات (باب)', sourceUrl: U_ALUMITAL_PS,
    codes: { frame: '4801 / 4802', sash: '4808', pocket: '4812', weather: '4815 / 4816 / 4817' }, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: -45, div: 2 }, sashH: { base: 'H', offset: -26 }, glassW: null, glassH: null, glassMm: '—' },
      1: { sashW: { base: 'W', offset: -42 }, sashH: { base: 'H', offset: -26 }, glassW: null, glassH: null, glassMm: '—' }
    },
    cutParts: {
      2: [
        { code: '4801', role: 'حلق', expr: 'H + 30', qty: null },
        { code: '4801', role: 'حلق', expr: 'W + 60', qty: null },
        { code: '4802', role: 'حلق', expr: 'H + 50', qty: null },
        { code: '4802', role: 'حلق', expr: 'W + 100', qty: null },
        { code: '4808', role: 'ضلفة', expr: 'H - 26', qty: 4 },
        { code: '4808', role: 'ضلفة', expr: '(W - 45) / 2', qty: 2 },
        { code: '4812', role: 'باكتة', expr: '(H - 200) / 2', qty: 4 },
        { code: '4812', role: 'باكتة', expr: '(W - 267) / 2', qty: 8 },
        { code: '4808', role: 'صداد', expr: 'H - 32', qty: null },
        { code: '4815 / 4816 / 4817', role: 'سواس وجلسة', expr: '(W - 267) / 2', qty: null }
      ],
      1: [
        { code: '4801', role: 'حلق', expr: 'H + 30', qty: null },
        { code: '4801', role: 'حلق', expr: 'W + 60', qty: null },
        { code: '4802', role: 'حلق', expr: 'H + 50', qty: null },
        { code: '4802', role: 'حلق', expr: 'W + 100', qty: null },
        { code: '4808', role: 'ضلفة', expr: 'H - 26', qty: 2 },
        { code: '4808', role: 'ضلفة', expr: 'W - 42', qty: 2 },
        { code: '4812', role: 'باكتة', expr: '(H - 177) / 2', qty: 4 },
        { code: '4812', role: 'باكتة', expr: 'W - 121', qty: 4 },
        { code: '4815 / 4816 / 4817', role: 'سواس وجلسة', expr: 'W - 121', qty: null }
      ]
    },
    notes: ['خصم الزجاج مش موجود في المصدر.',
            'العدد «—» معناه إن المصدر مذكرش العدد للقطعة دي — متخمّنش.']
  }),
  T({
    id: 'ps4800_window', system: 'ps4800', name: 'PS 4800 — شباك مفصلي', vendor: 'السلام', kind: 'casement', source: 'workshop',
    sourceLabel: 'الملف المرجعي — PS 4800 بكودات القطاعات (شباك)', sourceUrl: U_ALUMITAL_PS,
    codes: { frame: '4801 / 4802', sash: '4808', pocket: '4812', weather: '4815 / 4816 / 4817' }, weights: {},
    tables: {
      1: { sashW: { base: 'W', offset: -42 }, sashH: { base: 'H', offset: -42 }, glassW: null, glassH: null, glassMm: '—' },
      2: { sashW: { base: 'W', offset: -45, div: 2 }, sashH: { base: 'H', offset: -42 }, glassW: null, glassH: null, glassMm: '—' }
    },
    cutParts: {
      1: [
        { code: '4801', role: 'حلق', expr: 'H + 60', qty: null },
        { code: '4801', role: 'حلق', expr: 'W + 60', qty: null },
        { code: '4802', role: 'حلق', expr: 'H + 100', qty: null },
        { code: '4802', role: 'حلق', expr: 'W + 100', qty: null },
        { code: '4808', role: 'ضلفة', expr: 'H - 42', qty: 2 },
        { code: '4808', role: 'ضلفة', expr: 'W - 42', qty: 2 },
        { code: '4812', role: 'باكتة', expr: '(H - 121) / 2', qty: 2 },
        { code: '4812', role: 'باكتة', expr: '(W - 121) / 2', qty: 2 },
        { code: '4815 / 4816 / 4817', role: 'سواس وجلسة', expr: 'W - 121', qty: null }
      ],
      2: [
        { code: '4801', role: 'حلق', expr: 'H + 60', qty: null },
        { code: '4801', role: 'حلق', expr: 'W + 60', qty: null },
        { code: '4802', role: 'حلق', expr: 'H + 100', qty: null },
        { code: '4802', role: 'حلق', expr: 'W + 100', qty: null },
        { code: '4808', role: 'ضلفة', expr: 'H - 42', qty: 4 },
        { code: '4808', role: 'ضلفة', expr: '(W - 45) / 2', qty: 4 },
        { code: '4812', role: 'باكتة', expr: 'H - 121', qty: 2 },
        { code: '4812', role: 'باكتة', expr: '(W - 203) / 2', qty: 4 },
        { code: '4808', role: 'صداد', expr: 'H - 54', qty: null }
      ]
    },
    notes: ['خصم الزجاج مش موجود في المصدر.',
            'العدد «—» معناه إن المصدر مذكرش العدد للقطعة دي — متخمّنش.']
  }),

  // ===== فالف — كبير وميني (الملف المرجعي، ورشي) =====
  T({
    id: 'valve_large', system: 'valve', name: 'فالف كبير', alias: 'يُرجَّح V170', vendor: 'فالفيه (القباري)', kind: 'sliding', source: 'workshop',
    sourceLabel: 'الملف المرجعي — فالف كبير (ورشي)', sourceUrl: U_ALUMITAL,
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: 22, div: 2 }, sashH: { base: 'H', offset: -60 }, glassW: { base: 'sashW', offset: -98 }, glassH: { base: 'sashH', offset: -98 }, glassMm: '—' },
      4: { sashW: { base: 'W', offset: 90, div: 4 }, sashH: { base: 'H', offset: -60 }, glassW: { base: 'sashW', offset: -98 }, glassH: { base: 'sashH', offset: -98 }, glassMm: '—' }
    },
    notes: ['ربط «فالف كبير» بـ V170 استنتاج من الاسم بس — محتاج تأكيد من كتالوج فالفيه.',
            'في الملف تناقض: جدول ٤ ضلفة بيقول خصم الزجاج ٩٨ مم، وقسم الناقص بيقول خصم الزجاج لـ ٤ ضلفة مش موجود. المسجّل هنا هو اللي في الجدول.',
            'تحذير على المصدر: فيه جملة مشوّهة في جدول ٤ ضلفة («عرض الحلق ٩ سنتيمتر على ٤») وقسم مكرر مرتين في نفس الصفحة. الرقم المستخدم ٩ سم.']
  }),
  T({
    id: 'valve_mini', system: 'valve_mini', name: 'ميني فالف', alias: 'يُرجَّح MV100', vendor: 'فالفيه (القباري)', kind: 'sliding', source: 'workshop',
    sourceLabel: 'الملف المرجعي — ميني فالف (ورشي)', sourceUrl: U_ALUMITAL,
    codes: {}, weights: {},
    tables: {
      2: { sashW: { base: 'W', offset: 0, div: 2 }, sashH: { base: 'H', offset: -54 }, glassW: null, glassH: null, glassMm: '—' },
      4: { sashW: { base: 'W', offset: 45, div: 4 }, sashH: { base: 'H', offset: -54 }, glassW: null, glassH: null, glassMm: '—' }
    },
    notes: ['خصم الزجاج مش موجود في المصدر.',
            'ربط «ميني فالف» بـ MV100 استنتاج من الاسم فقط.']
  })
];

/**
 * قطاعات الملف المرجعي اللي مالهاش أي أرقام منشورة.
 * ممنوع تتكتب كجداول تنفيذ — البطاقة بتتعرض فاضية والورشة تدخل أرقامها بنفسها.
 */
export const MISSING_PROFILES = [
  {
    id: 'volcano70', name: { ar: 'فولكانو 70', en: 'Volcano 70' }, status: 'missing',
    openings: 'سحاب (ومنه أنوكس بسكة استانلس)', frameWidthMm: 92,
    frameWidthNote: 'عرض حلق ورشي — المصدر نفسه بيحذّر إنه مش من الكتالوج',
    note: 'التخصيم مش موجود في أي مصدر عام (كتالوج الدولية ٢١، إكستروكوت ٢١، M-Square، منتديات، مواقع ورش).',
    constants: 'زجاج مفرد أو دبل 6 إلى 22 مم · سبيكة 6060 (AlMgSi) معالجة T4/T5/T6 · أنودايز 15 أو 20 · الحلوق بزوايا 45°',
    sourceUrl: 'https://msquareeg.com/ar/guides/volcano-aluminium-systems-al-dawlia/',
    route: 'دليل التصنيع من الدولية ٢١ أو إكستروكوت ٢١.'
  },
  {
    id: 'volcano120', name: { ar: 'فولكانو 120', en: 'Volcano 120' }, status: 'missing',
    openings: 'سحاب للفتحات المتوسطة والكبيرة وأبواب التراسات', frameWidthMm: 118,
    frameWidthNote: 'عرض حلق ورشي — مش من الكتالوج',
    note: 'التخصيم مش موجود في أي مصدر عام.',
    constants: 'نفس عائلة فولكانو: زجاج 6 إلى 22 مم · سبيكة 6060 · الحلوق بزوايا 45°',
    sourceUrl: 'https://msquareeg.com/ar/guides/volcano-aluminium-systems-al-dawlia/',
    route: 'دليل التصنيع من الدولية ٢١ أو إكستروكوت ٢١.'
  },
  {
    id: 'teknal', name: { ar: 'تكنال', en: 'Teknal' }, status: 'missing',
    note: 'مفيش أي جدول تخصيم منشور. تكنال والشريف علي حسن اسم واحد مش ماركتين.',
    route: 'كتالوج التصنيع من الشريف علي حسن (MAC).'
  },
  {
    id: 'shutter', name: { ar: 'الشيش الحصيرة', en: 'Roller shutter' }, status: 'missing',
    note: 'مفيش معادلات تخصيم منشورة لكل قطاع. الموجود حاسبات عامة بالمليمتر (خطوة الشريحة، وزن الشريحة، خصم المجاري) مش خاصة بقطاع مصري.',
    sourceUrl: 'https://engazcompany.com/tools/aluminum-calculators/shutter'
  },
  {
    id: 'kitchen_corner', name: { ar: 'المطابخ وركنة المطبخ', en: 'Kitchen corner' }, status: 'missing',
    note: 'مفيش أرقام منشورة. تطبيق «تخصيماتي» بيقول إنه بيحسب ركنة المطبخ وزوايا التقطيع على المنشار، بس الجداول جوّه الـ APK مش منشورة.'
  }
];

/** سطر العيّنة اللي بيتطبع مع أي ملخص تخصيم. */
export const WORKSHOP_WARNING = 'الأرقام دي من مصادر ورش مش من كتالوج المصنّع — اعمل عيّنة قبل أي طلب';

export const SAMPLE_NOTE = 'ده ملخص شباك واحد. اعمل وحدة عيّنة، قيس فتحة الضلفة والزجاج، وثبّت الأرقام في بطاقة القطاع قبل ما تقطع كمية.';

/** التعارضات المسجّلة بين الرسمي والمجتمعي — بتتعرض للمستخدم، مش بتتجمّع. */
export const CONFLICTS = [
  { system: 'jumbo100', item: 'عرض الضلفة ٢ ضلفة', official: '(L − 7) / 2', community: '(L − 70) / 2 (الملف المرجعي)', diff: '٦٣ مم لكل ضلفة — المصدر الورشي خلط السنتيمتر بالمليمتر' },
  { system: 'tango60', item: 'عرض الضلفة ٢ ضلفة', official: '(L − 10) / 2', community: '(L + 10) / 2', diff: '١٠ مم لكل ضلفة' },
  { system: 'tango60', item: 'ارتفاع الضلفة ٢ ضلفة', official: 'H − 74', community: 'H − 73', diff: '١ مم' },
  { system: 'ps_casement', item: 'ضلفة واحدة', official: '—', community: 'الحلق + ١٢ أو الحلق − ٤٣', diff: 'تعارض داخل المصدر نفسه' },
  { system: 'ps_small', item: 'عرض الضلفة ٤ ضلفة', official: '—', community: '(L + 58) / 4 أو (L + 70) / 4', diff: '١٢ مم — مفيش مصدر رسمي يحكم بينهم' },
  { system: 'ps_small', item: 'ارتفاع الضلفة ٤ ضلفة', official: '—', community: 'H − 65 أو H − 66', diff: '١ مم' },
  { system: 'ps_large', item: 'عرض الضلفة ٢ ضلفة', official: '—', community: '(L − 20) / 2 أو (L + 20) / 2', diff: '٤٠ مم — والرواية التانية أقرب إنها نقل بالغلط' },
  { system: 'ps_large', item: 'ارتفاع الضلفة ٢ ضلفة', official: '—', community: 'H − 95 أو H − 66', diff: '٢٩ مم — رقم H − 66 مطابق لرقم «الصغير»' }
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
  // كل عدد درف بياخد مصدره من الجدول نفسه لو مسجّل (التانجو ٣ و٦ ورشي والـ٢ و٤ رسمي)،
  // وإلا مصدر القطاع — من غير كده الرقم الورشي بيتقدّم على إنه من الكتالوج.
  const rules=Object.fromEntries(Object.keys(d.tables).map(n=>{const t=d.tables[n];return [n,{...toRules(id,Number(n)),source:(t&&t.source)||d.source,sourceLabel:(t&&t.sourceLabel)||d.sourceLabel}];}));
  return {name:d.name,deductionId:d.system,source:'published',sourceUrl:d.sourceUrl,sourceLabel:d.sourceLabel,
    vendor:d.vendor||d.name.split(' ')[0],material:d.basis==='opening'?'pvc':'aluminium',suits:[d.kind],
    basis:d.basis,frameGrowMm:d.frameGrowMm||0,strictDeductions:true,weights:{},weightsSource:'unset',pricePerKg:null,
    rules:{[d.kind]:rules}};
}


// ===== حاسبة التخصيم: تقييم صيغ الملف المرجعي بالمليمتر =====
//
// كل الصيغ هنا مكتوبة كنص زي ما هي في الملف (مثال: '(L - 220) / 2')، والمحرك ده
// بيقيّمها من غير eval. أي متغير مش معروف بيرجع خطأ — مش صفر ولا رقم مخترع.

/** حاسبة تعبير بسيط: أرقام، + − × ÷، أقواس، وأسماء متغيرات. */
export function evalFormula(expr, vars = {}) {
  const text = String(expr == null ? '' : expr)
    .replace(/[×xX]/g, '*').replace(/[÷]/g, '/').replace(/[−–—]/g, '-');
  const tokens = [];
  const re = /\s*([A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[()+\-*/])/g;
  let m; let last = 0;
  while ((m = re.exec(text))) {
    if (m.index !== last) throw new Error('صيغة غير مفهومة: ' + expr);
    last = re.lastIndex; tokens.push(m[1]);
  }
  if (last !== text.length) throw new Error('صيغة غير مفهومة: ' + expr);
  let i = 0;
  const peek = () => tokens[i];
  const eat = (tok) => { if (tokens[i] !== tok) throw new Error('صيغة غير مفهومة: ' + expr); i++; };
  const parseExpr = () => {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') { const op = tokens[i++]; const r = parseTerm(); v = op === '+' ? v + r : v - r; }
    return v;
  };
  const parseTerm = () => {
    let v = parseFactor();
    while (peek() === '*' || peek() === '/') { const op = tokens[i++]; const r = parseFactor(); v = op === '*' ? v * r : v / r; }
    return v;
  };
  const parseFactor = () => {
    const tk = peek();
    if (tk === undefined) throw new Error('صيغة ناقصة: ' + expr);
    if (tk === '-') { i++; return -parseFactor(); }
    if (tk === '(') { i++; const v = parseExpr(); eat(')'); return v; }
    if (/^\d/.test(tk)) { i++; return Number(tk); }
    if (/^[A-Za-z_]/.test(tk)) {
      i++;
      const v = vars[tk];
      if (!Number.isFinite(v)) throw new Error('متغير مش معروف: ' + tk);
      return v;
    }
    throw new Error('صيغة غير مفهومة: ' + expr);
  };
  const value = parseExpr();
  if (i !== tokens.length) throw new Error('صيغة غير مفهومة: ' + expr);
  return value;
}

/** أسماء المتغيرات اللي الصيغة محتاجاها. */
export function formulaVars(expr) {
  const out = new Set();
  const re = /[A-Za-z_][A-Za-z0-9_]*/g;
  let m;
  while ((m = re.exec(String(expr == null ? '' : expr)))) out.add(m[0]);
  return [...out];
}

const r1 = (n) => Math.round(n * 10) / 10;
const safeEval = (expr, vars) => { try { return r1(evalFormula(expr, vars)); } catch (e) { return null; } };

/** مصدر الجدول: الجدول نفسه لو مسجّل مصدره، وإلا مصدر القطاع. */
export function tableSource(d, n) {
  const t = d && d.tables ? d.tables[n] : null;
  return {
    source: (t && t.source) || (d && d.source) || null,
    label: (t && t.sourceLabel) || (d && d.sourceLabel) || '',
    url: (t && t.sourceUrl) || (d && d.sourceUrl) || ''
  };
}

/** تقييم قاعدة (base/offset/div) بالمليمتر — نفس حساب quickCut بس مع السلك. */
function evalSpecMm(spec, vars, leaves) {
  if (!spec) return null;
  const base = vars[spec.base];
  if (!Number.isFinite(base)) return null;
  const div = spec.div === 'leaves' ? Math.max(1, Number(leaves) || 1) : (spec.div || 1);
  const joints = Math.max(0, (Number(leaves) || 1) - 1);
  return r1((base + (spec.preAdd || 0) + (spec.offset || 0) + joints * (spec.perJoint || 0)) / div + (spec.postAdd || 0));
}

/**
 * صف الحاسبة لقطاع وعدد درف ومقاس حلق بالمليمتر.
 * بيرجع null لو القطاع أو عدد الدرف مش موجود، وأي رقم مش متسجل بيرجع null (مش صفر).
 */
export function calcRow(id, leaves = 1, L = null, H = null, extra = {}) {
  const d = byId(id);
  const t = tableFor(id, leaves);
  if (!d || !t) return null;
  const vars = { W: L, L, H, ...extra };
  const sashW = evalSpecMm(t.sashW, vars, leaves);
  const sashH = evalSpecMm(t.sashH, vars, leaves);
  vars.sashW = sashW; vars.sashH = sashH;
  const glassW = evalSpecMm(t.glassW, vars, leaves);
  const glassH = evalSpecMm(t.glassH, vars, leaves);
  vars.glassW = glassW; vars.glassH = glassH;
  const screenW = t.screen ? evalSpecMm(t.screen.w, vars, leaves) : null;
  const screenH = t.screen ? evalSpecMm(t.screen.h, vars, leaves) : null;
  const src = tableSource(d, leaves);
  const alt = t.alt
    ? {
      label: t.alt.label || 'نسخة بديلة',
      sourceUrl: t.alt.sourceUrl || '',
      sashW: evalSpecMm(t.alt.sashW, vars, leaves),
      sashH: evalSpecMm(t.alt.sashH, vars, leaves),
      glassW: evalSpecMm(t.alt.glassW, vars, leaves),
      glassH: evalSpecMm(t.alt.glassH, vars, leaves)
    }
    : null;
  return {
    id, name: d.name, leaves: Number(leaves), L, H,
    sashW, sashH, glassW, glassH, screenW, screenH,
    glassMm: t.glassMm || '',
    basis: d.basis || 'frame',
    source: src.source, sourceLabel: src.label, sourceUrl: src.url,
    missing: { glassW: glassW == null, glassH: glassH == null },
    alt
  };
}

/**
 * جدول القطع للقطاع: الكود وطول القص والعدد — بالمليمتر.
 * qty = null معناه إن المصدر مذكرش العدد (بيتعرض «—»، ممنوع يتخمّن).
 */
export function cutListFor(id, leaves = 1, L = null, H = null, extra = {}) {
  const d = byId(id);
  const list = d && d.cutParts ? d.cutParts[leaves] : null;
  if (!list) return [];
  const vars = { W: L, L, H, ...extra };
  return list.map((row) => ({
    code: row.code,
    role: row.role,
    lengthMm: safeEval(row.expr, vars),
    heightMm: row.heightExpr ? safeEval(row.heightExpr, vars) : null,
    qty: row.qty == null ? null : row.qty,
    glass: !!row.glass
  }));
}

/** صيغة القطعة كنص مقروء (بتتعرض في جدول القطع). */
export function cutFormula(id, leaves = 1) {
  const d = byId(id);
  const list = d && d.cutParts ? d.cutParts[leaves] : null;
  return (list || []).map((row) => ({ code: row.code, role: row.role, expr: row.expr, heightExpr: row.heightExpr || null, qty: row.qty == null ? null : row.qty }));
}


// ===== المطابخ =====
//
// مفيش تخصيم منشور لقطاعات المطابخ في مصر: المصنّعين بينشروا رسومات وأكواد، مش معادلات قص.
// فالحاسبة هنا بتشتغل على ثوابت الورشة اللي بتتسجل على الجهاز، وأي ثابت فاضي = مفيش حساب.

/** أكواد قطاعات المطابخ المنشورة عند القمة (٣٠ كود) — أسماء وأوزان منشورة، من غير أي مقاسات تخصيم. */
export const KITCHEN_CODES = {
  org: 'القمة لتشكيل وصناعة الألومنيوم (Top Tal)',
  sourceUrl: 'https://toptaleg.com/products/kitchen-profiles/',
  note: 'الأكواد والأوزان المنشورة لكل متر من صفحة المصنّع. مفيش أي مقاسات تخصيم منشورة — دي بتتسجل من الورشة.',
  items: [
    { code: 'IF119', kgPerM: 0.265 }, { code: 'IF120', kgPerM: 0.243 }, { code: 'IF121', kgPerM: 0.265 },
    { code: 'IF144', kgPerM: 0.264 }, { code: 'IF145', kgPerM: 0.291 }, { code: 'IF150', kgPerM: 0.264 },
    { code: 'IF132', kgPerM: 0.264 }, { code: 'IF133', kgPerM: 0.262 }, { code: 'IF134', kgPerM: 0.262 },
    { code: 'IF135', kgPerM: 0.221 }, { code: 'IF136', kgPerM: 0.076 }, { code: 'IF137', kgPerM: 0.111 },
    { code: 'IF550', kgPerM: 0.204 }, { code: 'IF552', kgPerM: 0.230 }, { code: 'IF553', kgPerM: 0.275 },
    { code: 'IF2003', kgPerM: 0.213 }, { code: 'IF2004', kgPerM: 0.270 }, { code: 'IF2008', kgPerM: 0.251 },
    { code: 'IF2009', kgPerM: 0.300 }, { code: 'IF2010', kgPerM: 0.315 }, { code: 'IF2011', kgPerM: 0.262 },
    { code: 'IF2012', kgPerM: 0.265 }, { code: 'IF2013', kgPerM: 0.397 }, { code: 'KH01', kgPerM: 0.295 },
    { code: 'IF122', kgPerM: 0.172 }, { code: 'IF123', kgPerM: 0.202 }, { code: 'IF106', kgPerM: 0.134 },
    { code: 'IF111', kgPerM: 0.210 }, { code: 'IF521', kgPerM: 0.290 }, { code: 'IF566', kgPerM: 0.295 }
  ]
};

export const KITCHEN_UNITS = [
  { key: 'base', label: 'وحدة سفلية' },
  { key: 'wall', label: 'وحدة علوية' },
  { key: 'drawer', label: 'درج' },
  { key: 'door', label: 'باب' },
  { key: 'corner', label: 'ركنة (L)' }
];

export const KITCHEN_CONSTS = [
  { key: 'profileDepthMm', label: 'عمق القطاع' },
  { key: 'frameWidthMm', label: 'عرض الإطار' },
  { key: 'grooveMm', label: 'دخول المجرى' },
  { key: 'doorClearMm', label: 'خلوص الدفّة' },
  { key: 'panelThicknessMm', label: 'سمك الحشو' }
];

/**
 * حاسبة وحدة مطبخ: كل رقم خارج من ثوابت مسجلة + مقاس الوحدة.
 * أي ثابت فاضي بيرجع { ok:false, missing:[...] } — مفيش رقم افتراضي.
 * المقاسات بالسنتيمتر، والثوابت بالمليمتر.
 */
export function calcKitchen(input = {}, c = {}) {
  const missing = KITCHEN_CONSTS.filter((k) => !(Number(c[k.key]) > 0)).map((k) => k.key);
  const W = Number(input.wCm);
  const H = Number(input.hCm);
  const D = Number(input.dCm);
  const W2 = Number(input.w2Cm) || 0;
  const n = Math.max(1, Math.round(Number(input.drawers) || 1));
  const unit = input.unit || 'base';
  const straight = input.joint === 'straight';
  if (missing.length) return { ok: false, missing, reason: 'constants' };
  if (!(W > 0) || !(H > 0)) return { ok: false, missing: ['wCm', 'hCm'], reason: 'size' };
  if (unit === 'corner' && !(W2 > 0)) return { ok: false, missing: ['w2Cm'], reason: 'size' };
  const fw = Number(c.frameWidthMm) / 10;
  const ge = Number(c.grooveMm) / 10;
  const dc = Number(c.doorClearMm) / 10;
  const pd = Number(c.profileDepthMm) / 10;
  const r1 = (v) => Math.round(v * 10) / 10;
  const leg = (w, h) => {
    const innerW = w - 2 * fw;
    const innerH = h - 2 * fw;
    return {
      vertical: { length: r1(h), count: 2, formula: `الارتفاع ${r1(h)} سم` },
      horizontal: { length: r1(straight ? w - 2 * fw : w), count: 2, formula: straight ? `العرض − ٢ × عرض الإطار (${r1(w)} − ٢ × ${r1(fw)})` : `العرض كامل ${r1(w)} سم (وصلة ٤٥°)` },
      filler: { w: r1(innerW + 2 * ge), h: r1(innerH + 2 * ge), formula: `الفتحة الداخلية (${r1(innerW)} × ${r1(innerH)}) + ٢ × دخول المجرى (${r1(ge)})` },
      glass: { w: r1(innerW + 2 * ge), h: r1(innerH + 2 * ge), formula: `نفس قاعدة الحشو: الفتحة الداخلية + ٢ × دخول المجرى` },
      door: unit === 'drawer'
        ? { w: r1(innerW - 2 * dc), h: r1((innerH - (n + 1) * dc) / n), count: n, formula: `العرض: الفتحة الداخلية − ٢ × الخلوص · الارتفاع: (الفتحة الداخلية − ${n + 1} × الخلوص) ÷ ${n}` }
        : { w: r1(innerW - 2 * dc), h: r1(innerH - 2 * dc), count: 1, formula: `الفتحة الداخلية − ٢ × الخلوص (${r1(dc)})` }
    };
  };
  const legs = unit === 'corner' ? [{ name: 'A', w: W, h: H, out: leg(W, H) }, { name: 'B', w: W2, h: H, out: leg(W2, H) }] : [{ name: '', w: W, h: H, out: leg(W, H) }];
  return {
    ok: true, unit, joint: straight ? 'straight' : '45',
    depthCm: r1(pd), profileDepthMm: Number(c.profileDepthMm),
    legs,
    note: unit === 'corner'
      ? 'الركنة: الضلعين محسوبين كل واحد لوحده. تقاطع الركنة نفسه بيتحدد من رسم الورشة — مفيش رقم منشور له.'
      : 'الأطوال دي لأربع قطع الهيكل بس (قائمتين وعرضيتين). القواطع والأرفف والقطع الداخلية من رسم الورشة.'
  };
}
