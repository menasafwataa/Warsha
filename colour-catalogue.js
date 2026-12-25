// كتالوج ألوان الألومنيوم — منقول حرفيًا من بحث منشورات المصنّعين (ملف alum-catalogue-data.json).
// مفيش كود ولا اسم ولا سعر متألّف هنا: أي رقم في الملف ده موجود في مصدره، واللي ملقيناش له كود
// منشور بيتسجل بالاسم بس (code: '') وما بيتعرضش كأنه كود مصنع.

export const CATALOGUE_CHECKED = "2026-12-12";
export const CATALOGUE_NOTE = "أكواد وأسماء ألوان منشورة من المصنّع، منقولة كما هي. أي رقم غير موجود هنا يعني إن المصنّع مش ناشر رقم.";

export const COLOUR_TYPES = [
  { key: 'profile', label: 'قطاع' },
  { key: 'panel', label: 'حلو' },
  { key: 'cladding', label: 'كلادينج' },
  { key: 'fabric', label: 'قماش' }
];

export const CATALOGUE = {
  profile: [
    {"maker": "RAL — شورت لست مصري", "country": "EG", "groups": [{"key": "ral", "label": "RAL", "items": [{"code": "RAL 9016", "name": "أبيض المرور"}, {"code": "RAL 9010", "name": "أبيض نقي"}, {"code": "RAL 9003", "name": "أبيض الإشارة"}, {"code": "RAL 9005", "name": "أسود فاحم"}, {"code": "RAL 7016", "name": "رمادي أنثراسيت"}, {"code": "RAL 7015", "name": "رمادي أردوازي"}, {"code": "RAL 7035", "name": "رمادي فاتح"}, {"code": "RAL 7001", "name": "رمادي فضي"}, {"code": "RAL 1013", "name": "أبيض محاري (بيج)"}, {"code": "RAL 1015", "name": "عاجي فاتح"}, {"code": "RAL 8017", "name": "بني شوكولاتة"}, {"code": "RAL 3000", "name": "أحمر لهبي"}, {"code": "RAL 5010", "name": "أزرق جنطيانا"}, {"code": "RAL 5014", "name": "أزرق حمامي"}, {"code": "RAL 6005", "name": "أخضر طحلبي"}, {"code": "RAL 9006", "name": "ألومنيوم أبيض معدني"}]}], "notes": ["أكواد RAL منشورة في مقال مصري عن الألوان الإلكتروستاتيكية، مش كتالوج مصنع."], "source": "https://newmix-eg.com/ar/articles/electrostatic-colors-ral-codes"},
    {"maker": "Enalum", "country": "EG", "groups": [{"key": "ral", "label": "RAL (شورت لست المصنّع)", "items": [{"code": "RAL 9016", "name": "أبيض المرور"}, {"code": "RAL 9006", "name": "ألومنيوم أبيض معدني"}, {"code": "RAL 9007", "name": ""}, {"code": "RAL 7016", "name": "رمادي أنثراسيت"}, {"code": "RAL 9005", "name": "أسود فاحم"}, {"code": "RAL 8019", "name": ""}, {"code": "RAL 8017", "name": "بني شوكولاتة"}, {"code": "RAL 1015", "name": "عاجي فاتح"}, {"code": "RAL 3003", "name": ""}, {"code": "RAL 5010", "name": "أزرق جنطيانا"}, {"code": "RAL 6005", "name": "أخضر طحلبي"}, {"code": "RAL 9010", "name": "أبيض نقي"}]}, {"key": "anodising", "label": "أنودة", "items": [{"code": "", "name": "فضي", "noCode": true}, {"code": "", "name": "شامبانيا", "noCode": true}, {"code": "", "name": "برونز", "noCode": true}, {"code": "", "name": "أسود", "noCode": true}]}], "notes": ["المصنّع بيقول فيه ألوان خشبية، من غير ما ينشر أسماء أو أكواد."], "source": "https://enalum.com/manufacturing.html"},
    {"maker": "Alumeg", "country": "EG", "groups": [{"key": "anodising", "label": "أنودة", "items": [{"code": "", "name": "فضي", "noCode": true}, {"code": "", "name": "برونز", "noCode": true}, {"code": "", "name": "أسود", "noCode": true}, {"code": "", "name": "ذهبي", "noCode": true}]}, {"key": "accessories", "label": "ألوان الإكسسوار", "items": [{"code": "", "name": "أسود", "noCode": true}, {"code": "", "name": "أبيض", "noCode": true}, {"code": "", "name": "بيج", "noCode": true}]}], "notes": ["درجات الأنودة عند المصنّع: لامع، ممشط، مطفي (درجات تشطيب مش ألوان).", "البودرة: Jotun / Akzo Nobel."], "source": "https://alumeg.com/ar/coating-systems"},
    {"maker": "Alumil Egypt", "aliases": ["ألوميل", "الوميل", "Alumil"], "country": "GR/EG", "groups": [], "notes": ["البودرة: RAL range.", "عدد درجات السابليميشن المنشورة: 21، من غير أكواد.", "المصنّع مش ناشر أكواد ألوان.", "مفيش كتالوج ألوان منشور."], "source": "https://www.alumil.com/egypt/aluminium-systems/surface-treatments/sublimation"},
    {"maker": "Al-Salam (PS)", "aliases": ["السلام", "السلام بي إس", "PS"], "country": "EG", "groups": [], "notes": ["بينشر أنظمة قطاعات بس. مفيش كتالوج ألوان، واللون بيتحدد لكل فتحة."], "source": "https://alsalamps.com/"},
  ],
  panel: [
    {"maker": "City Wood", "country": "TR (Stillay)", "groups": [{"key": "fam-0", "label": "لاكيه", "items": [{"code": "250", "name": "LACQUER MAGNOLIA"}, {"code": "251", "name": "LACQUER SLATE GREY"}, {"code": "252", "name": "LACQUER HELLGRAU"}]}, {"key": "fam-1", "label": "فيلفت مضاد للبصمات", "items": [{"code": "220", "name": "VELVET WHITE"}, {"code": "221", "name": "VELVET KASCHMIR"}, {"code": "222", "name": "VELVET VANILLA"}, {"code": "223", "name": "VELVET PEARL GROU"}, {"code": "224", "name": "VELVET BLACK"}, {"code": "225", "name": "VELVET GRAPHITE"}, {"code": "226", "name": "VELVET NAVY BLUE"}, {"code": "227", "name": "VELVET TUNDRA GRAY"}, {"code": "228", "name": "VELVET DUST GRAY"}, {"code": "229", "name": "VELVET GREEN"}, {"code": "304", "name": "VELVET FJORD"}, {"code": "309", "name": "VELVET RIVER STONE"}, {"code": "316", "name": "VELVET TILE"}]}, {"key": "fam-2", "label": "HG سوليد", "items": [{"code": "421", "name": "HG WHITE"}, {"code": "422", "name": "HG CREAM"}, {"code": "423", "name": "HG BLACK"}, {"code": "426", "name": "HG BORDEAUX"}, {"code": "427", "name": "HG BROWN"}, {"code": "428", "name": "HG DAMSON"}, {"code": "429", "name": "HG VISION CAPPUCINO"}, {"code": "431", "name": "HG BIANCO"}, {"code": "433", "name": "HG FUCHSIA"}, {"code": "493", "name": "HG VIOLET"}, {"code": "517", "name": "HG ORANGE"}, {"code": "519", "name": "HG TURQUISE BLUE"}, {"code": "533", "name": "HG ANTHRACITE"}, {"code": "536", "name": "HG NAVY BLUE"}, {"code": "537", "name": "HG SAND BEIGE"}, {"code": "538", "name": "HG SMOKED"}, {"code": "539", "name": "HG GREY"}, {"code": "540", "name": "HG LIGHT CUPPUCINO"}, {"code": "541", "name": "HG LIGHT GREY"}, {"code": "542", "name": "HG SAND GREY"}, {"code": "543", "name": "HG GREEN"}, {"code": "544", "name": "HG GREEN"}, {"code": "545", "name": "HG VANILIA"}, {"code": "546", "name": "HG GREEN"}, {"code": "547", "name": "HG WOLFRAM GRAY"}, {"code": "548", "name": "HG WOLFRAM GRAY"}]}, {"key": "fam-3", "label": "HG خشبي", "items": [{"code": "434", "name": "HG METALLIC ELM"}, {"code": "436", "name": "HG WHITE OAK"}, {"code": "437", "name": "HG WHITE MAPLE"}, {"code": "438", "name": "HG LATIN WALNUT"}, {"code": "439", "name": "HG OREGON WALNUT"}, {"code": "440", "name": "HG MILANO WALNUT"}, {"code": "442", "name": "HG BAMBO"}, {"code": "490", "name": "HG ANTIQUE LIGHT"}, {"code": "491", "name": "HG ANTIQUE BROWN"}]}, {"key": "fam-4", "label": "إمبوس وبلاتينيوم وليوناردو", "items": [{"code": "549", "name": "PLATINUM PURPLE"}, {"code": "550", "name": "PLATINUM WHITE"}, {"code": "551", "name": "PLATINUM CAPPUCINO"}, {"code": "552", "name": "PLATINUM BROWN"}, {"code": "553", "name": "PLATINUM NAVY BLUE"}, {"code": "554", "name": "PLATINUM DARK GREEN"}, {"code": "555", "name": "PLATINUM LIGHT GREEN"}, {"code": "556", "name": "PLATINUM BLACK"}, {"code": "557", "name": "LEONARDO GRAY"}, {"code": "558", "name": "LEONARDO DARK GRAY"}, {"code": "559", "name": "LEONARDO GOLD"}, {"code": "560", "name": "LEONARDO COPPER"}]}, {"key": "fam-5", "label": "رخام", "items": [{"code": "561", "name": "HG WHITE MARBLE"}, {"code": "562", "name": "HG BLACK MARBLE"}]}], "notes": [], "source": "https://citywoodegypt.com/assets/img/pdf/catalouge/pvc.pdf"},
  ],
  panelNotes: ["حشو ألومنيوم — لوح ألومنيوم جوه الضلفة. بيتحدد مع لون القطاع، وملقيتش كتالوج منشور ليه لوحده.", "كلادينج — ألواح ألومنيوم مركبة. أكواد ميجا بوند وويل بوند في صفحة الكلادينج.", "بولي وود — 3DR: كونتر مغطى PET، وجه لامع ووجه سوبر مط. مقاس اللوح ١٢٢٠ في ٢٨٠٠ مم وسماكته ١٨ مم. الألوان مش منشورة.", "أبواب PVC — City Wood، تصنيع Stillay في تركيا. الأكواد منشورة في صفحة الحشو.", "ميلامين MDF وكونتر — موديكور في بدر: ميلامين وHPL فورميكا وشرايط حواف. الأسماء مش منشورة كنص على الموقع.", "تشطيبات خشبية — X4 Wood: أكتر من ٣٥ تشطيب خشبي للأبواب والألواح، من غير أكواد منشورة.", "ساندوتش بانل — Icon: شارت ألوان RAL بصورة، من غير أسماء أو أكواد كنص.", "أبواب WPC — بابيكو: أبواب WPC بمقاسات وضمان، من غير كتالوج ألوان منشور."],
  fabric: [
    {"maker": "Monza 580 جم/م² (Texchem — إسبانيا)", "country": "ES", "groups": [
      {"key": "white", "label": "أبيض", "items": [
        {"code": "6172", "name": "أبيض"},
        {"code": "6952", "name": "عاجي RAL 9010"}
      ]},
      {"key": "beige", "label": "بيج ورملي", "items": [
        {"code": "6511", "name": "مرمري RAL 1013"},
        {"code": "6954", "name": "شامبانيا RAL 1015"},
        {"code": "6189", "name": "بيج RAL 1001"},
        {"code": "6960", "name": "رملي"},
        {"code": "6965", "name": "غزالي"}
      ]},
      {"key": "yellow", "label": "أصفر وبرتقالي", "items": [
        {"code": "6177", "name": "أصفر RAL 1003"},
        {"code": "6181", "name": "برتقالي RAL 2004"}
      ]},
      {"key": "red", "label": "أحمر وبني", "items": [
        {"code": "6179", "name": "أحمر RAL 3020"},
        {"code": "6514", "name": "نبيتي RAL 3005"},
        {"code": "6976", "name": "بني RAL 8014"}
      ]},
      {"key": "green", "label": "أخضر", "items": [
        {"code": "6176", "name": "أخضر RAL 6026"},
        {"code": "6971", "name": "أخضر طحلبي RAL 6005"}
      ]},
      {"key": "blue", "label": "أزرق", "items": [
        {"code": "6973", "name": "أزرق بحري RAL 5015"},
        {"code": "6169", "name": "أزرق فاتح RAL 5005"},
        {"code": "6197", "name": "أزرق غامق RAL 5002"},
        {"code": "6805", "name": "أزرق مارينو RAL 5013"}
      ]},
      {"key": "grey", "label": "رمادي وأسود", "items": [
        {"code": "6175", "name": "رمادي فاتح RAL 7038"},
        {"code": "6141", "name": "أسود RAL 9005"}
      ]}
    ], "notes": [
      "أكواد القماش المنشورة (٦١٥٥/٦١٥٢/٦١٧٢ لعرض ١٥٠/٢٥٠/٣٠٠ سم). الكود هنا لعرض ٣٠٠ سم اللي بيوافق لوح الورشة ٢٠٠×٣٠٠.",
      "الشارت المنشور مافيهوش قماش مخطط، فمفيش كود مخطط هنا. لو مينا بيستعمل مخطط بيتكتب بالاسم على البند من غير كود.",
      "السعر مش منشور في الشارت: بيتسجل من فاتورة المورد في إعدادات المواد، وزيادة اللون بتتسجل هنا."
    ], "source": "https://www.texchem.info.pl/en/offer/pvc-materials/pvc-for-covers-trucks/spanish-pvc-material-colors-580-grm2-8x8/"},
  ],
  cladding: [
    {"maker": "MegaBond", "country": "", "groups": [{"key": "metallic", "label": "معدني", "items": [{"code": "MP 001", "name": "Pure Silver"}, {"code": "MP 017", "name": "Rose Silver"}, {"code": "MP 019", "name": "Glacier Green"}, {"code": "MP 206", "name": "Golden Brass"}, {"code": "MP 214", "name": "Champagne Silver"}, {"code": "MP 219", "name": "Glittering Silver"}, {"code": "MP 220", "name": "Dark Silver"}, {"code": "MP 225", "name": "Golden Sand"}, {"code": "MP 230", "name": "Golden Pearl"}, {"code": "MP 246", "name": "Dark Pearl"}, {"code": "MP 283", "name": "Champagne Gold"}, {"code": "MP 288", "name": "Pearl Bronze"}, {"code": "MP 299", "name": "Dark Champagne"}, {"code": "MP 350", "name": "Concrete Silver"}, {"code": "MP 485", "name": "Silver Grey"}, {"code": "MP 3105", "name": "Copper Metallic"}, {"code": "MP 081", "name": "Coffee Brown"}]}, {"key": "solid", "label": "سادة", "items": [{"code": "MP 888", "name": "Pure White"}, {"code": "MP 101", "name": "Traffic White"}, {"code": "MP 110", "name": "White Matt"}, {"code": "MP 213", "name": "Dark White"}, {"code": "MP 542", "name": "Milk White"}, {"code": "MP 637", "name": "Cream White Metro"}, {"code": "MP 7135", "name": "Papyrus White Metro"}, {"code": "MP 9103", "name": "Single White"}, {"code": "MP 102", "name": "New Grey"}, {"code": "MP 103", "name": "Grey"}, {"code": "MP 215", "name": "Rat Grey"}, {"code": "MP 475", "name": "Dark Grey"}, {"code": "MP 7106", "name": "Light Brown"}, {"code": "MP 156", "name": "Pure Brown"}, {"code": "MP 3104", "name": "Gloss Purple Coffee"}, {"code": "MP 9005", "name": "Glossy Black"}, {"code": "MP 9010", "name": "Mute Black"}, {"code": "MP 216", "name": "Navy Blue"}, {"code": "MP 217", "name": "Ultramarine Blue Rajhi"}, {"code": "MP 234", "name": "Royal Blue"}, {"code": "MP 4176", "name": "Light Blue"}, {"code": "MP 104", "name": "Sky Blue"}, {"code": "MP 865", "name": "Turquoise"}, {"code": "MP 5118", "name": "Sasco Turquoise"}, {"code": "MP 6105", "name": "Moss Green"}, {"code": "MP 123", "name": "Dark Green"}, {"code": "MP 211", "name": "Post Green"}, {"code": "MP 124", "name": "Lime Green"}, {"code": "MP 212", "name": "Pure Yellow"}, {"code": "MP 1123", "name": "Traffic Yellow"}, {"code": "MP 1123G", "name": "Glossy Yellow"}, {"code": "MP 2104", "name": "Pure Orange"}, {"code": "MP 376", "name": "Flame Red"}, {"code": "MP 3120", "name": "Hot Red"}, {"code": "MP 555", "name": "Red Rose"}, {"code": "MP 4180", "name": "Carmine Red Metro"}, {"code": "MP 260", "name": "Signal Violet"}, {"code": "MP 1070", "name": "White Diamond"}, {"code": "MP 1117", "name": "Black Diamond"}]}, {"key": "anodisedWoodMarble", "label": "أنودة / خشب / رخام", "items": [{"code": "MP 301", "name": "Silver Mirror"}, {"code": "MP 302", "name": "Golden Mirror"}, {"code": "MP 401", "name": "Silver Brush"}, {"code": "MP 3005", "name": "Golden Brush"}, {"code": "MP 1008", "name": "American Walnut Wood"}, {"code": "MP 1010", "name": "Oak Wood"}, {"code": "MP 1028", "name": "Marble"}, {"code": "MP 1029", "name": "Granite"}]}], "notes": ["دليل تسعير ٢٣ نوفمبر ٢٠٢٦: مثال منشور لوح ١٥٠٠ جنيه على ٢٫٩٨ م² = ٥٠٣ جنيه للمتر، مش سعر بيع مؤكد."], "source": "https://megabond.com/colors/"},
    {"maker": "WellBond", "country": "EG", "groups": [{"key": "colours", "label": "الألوان", "items": [{"code": "wb-1005", "name": "Metal silver"}, {"code": "wb-1003", "name": "Bright silver"}, {"code": "wb-1001", "name": "Silver brushed"}, {"code": "wb-ms-01", "name": "Silver mirror"}, {"code": "wb-1048", "name": "Dark champagne"}, {"code": "wb-1033", "name": "Pure gray"}, {"code": "wb-385", "name": "Metalic gray"}, {"code": "wb-1034", "name": "Dark grey silver"}, {"code": "wb-7006", "name": "Pure brown"}, {"code": "wb-782", "name": "Moka brown"}, {"code": "wb-9927", "name": "Coffee"}, {"code": "wb-1058", "name": "Golden"}, {"code": "wb-1084", "name": "Golden brass"}, {"code": "wb-ms-02", "name": "Gold mirror"}, {"code": "wb-1009", "name": "Pure black"}, {"code": "wb-999", "name": "Black brushed"}, {"code": "wb-1012", "name": "Red"}, {"code": "wb-1014", "name": "Costa red"}, {"code": "wb-8101", "name": "Red sparkle"}, {"code": "wb-1007", "name": "Pure white"}, {"code": "wb-1011", "name": "White"}, {"code": "wb-9010", "name": "Ivory white"}, {"code": "wb-1089", "name": "Milk white"}, {"code": "wb-1085", "name": "Glossy yellow"}, {"code": "wb-1062", "name": "Champagne blue"}, {"code": "wb-9919", "name": "Light blue"}, {"code": "wb-1017", "name": "Orange"}, {"code": "wb-9956", "name": "Traffic purple"}, {"code": "wb-9959", "name": "Grass green"}, {"code": "wb-1041", "name": "Deep green"}, {"code": "wb-1046", "name": "Jade green"}, {"code": "wb-97005", "name": "Pearl"}, {"code": "wb-1073", "name": "Light Wood"}, {"code": "wb-1074", "name": "Dark Wood"}, {"code": "wb-96005", "name": "Brown"}, {"code": "wb-9961", "name": "Apple green"}, {"code": "wb-9922", "name": "Purple"}, {"code": "wb-8103", "name": "Black sparkle"}, {"code": "wb-1002", "name": "Blue brushed"}, {"code": "wb-1000", "name": "Gold brushed"}]}], "notes": ["المصدر بيكرر wb-1007 وwb-1084."], "source": "https://wellbond.com.eg/colours/"},
    {"maker": "ماركات تانية", "country": "", "groups": [], "notes": ["إيجيبت أفريكا — كتالوج ألوان ACP بصيغة PDF على موقعهم، من غير أكواد كنص.", "تكنو بوند — أنواع A2 وB1 وLDPE. مفيش كتالوج ألوان منشور على الموقع.", "يوني بوند مصر — الوكيل بيقول ٧٣ لون وتشطيب، والقايمة نفسها مش منشورة."], "source": ""},
  ]
};

/** كل الألوان في قايمة واحدة مسطّحة: للبحث والاختيار. */
export function catalogueEntries() {
  const rows = [];
  for (const [type, makers] of Object.entries(CATALOGUE)) {
    if (!Array.isArray(makers)) continue;
    for (const m of makers) for (const g of m.groups || []) for (const it of g.items || []) {
      rows.push({ type, maker: m.maker, group: g.label, code: it.code, name: it.name, noCode: !!it.noCode });
    }
  }
  return rows;
}
