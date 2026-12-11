// نوع الحساب التاني: شغل بالألواح (كلادينج، واجهات، ألواح). مساحة + هدر + قطع + إكسسوار.
// زي حساب القطع: كل حاجة من الإعدادات، والنوع نفسه هو اللي بيقول إنه ألواح (calc: 'sheets').

const r2 = (n) => Math.round(n * 100) / 100;

function num(v, label) {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  if (!Number.isFinite(n)) throw new Error(`${label}: لازم رقم`);
  return n;
}

// كام لوح بيدخل في اللوح الواحد: بنجرب الاتجاهين (عادي ومقلوب) وناخد الأحسن
export function fitCount(wCm, hCm, mat) {
  const a = Math.floor(mat.sheetWCm / wCm) * Math.floor(mat.sheetHCm / hCm);
  const b = Math.floor(mat.sheetWCm / hCm) * Math.floor(mat.sheetHCm / wCm);
  return Math.max(a, b, 0);
}

export function buildSheetItem(input, settings) {
  const S = settings;
  const def = S.systems[input.system];
  if (!def) throw new Error(`نوع شغل غير معروف: ${input.system}`);

  const W = num(input.widthCm, 'العرض');
  const H = num(input.heightCm, 'الارتفاع');
  if (!(W > 0) || !(H > 0)) throw new Error('العرض والارتفاع لازم يكونوا أكبر من صفر');

  const count = input.count == null ? 1 : num(input.count, 'العدد');
  if (!Number.isInteger(count) || count < 1) throw new Error('العدد لازم رقم صحيح ١ أو أكثر');

  const materialKey = input.material || def.material;
  const mat = (S.sheetMaterials || {})[materialKey];
  if (!mat) throw new Error(`مادة غير معروفة: ${materialKey}`);

  const cutouts = (input.cutouts || []).map((c) => ({
    wCm: num(c.wCm, 'عرض القطع'), hCm: num(c.hCm, 'ارتفاع القطع'), count: c.count == null ? 1 : num(c.count, 'عدد القطع')
  }));
  const grossM2 = (W * H) / 10000;
  // فتحة الجهاز (ثلاجة، غسالة، بوتاجاز، ديسبنسر): مساحتها مش لوح، والخلوص حوالين الجهاز
  const app = def.appliance || null;
  const appCutM2 = app ? (Number(app.openingWCm) * Number(app.openingHCm)) / 10000 : 0;
  const cutM2 = cutouts.reduce((a, c) => a + (c.wCm * c.hCm / 10000) * c.count, 0) + appCutM2;
  const netM2 = grossM2 - cutM2;
  if (!(netM2 > 0)) throw new Error('القطع أكبر من مساحة اللوح — راجع المقاسات');

  // الواجهة الكبيرة بتتقسم وحدات (module): الوحدة هي اللي بتتقص من اللوح
  const modW = input.moduleWCm || (def.module && def.module.wCm) || W;
  const modH = input.moduleHCm || (def.module && def.module.hCm) || H;
  if (!(modW > 0) || !(modH > 0)) throw new Error('مقاس الوحدة غير صحيح');
  const cols = Math.ceil(W / modW);
  const rows = Math.ceil(H / modH);
  const piecesPerUnit = cols * rows;

  const perSheet = fitCount(modW, modH, mat);
  if (perSheet < 1) throw new Error(`الوحدة ${modW}×${modH} أكبر من اللوح ${mat.sheetWCm}×${mat.sheetHCm}`);

  const pieces = piecesPerUnit * count;
  const sheetsNeeded = Math.ceil(pieces / perSheet);
  const wastePct = input.wastePct != null ? num(input.wastePct, 'الهالك')
    : (def.wastePct != null ? def.wastePct : (S.sheetDefaults || {}).wastePct || 0);
  if (!(wastePct >= 0) || wastePct >= 100) throw new Error('نسبة الهالك لازم بين ٠ و١٠٠');

  // الهدر بيتضاف وحدات كاملة (مش كسور لوح): ١٢ وحدة و١٠٪ = وحدة زيادة.
  // كده شغل وحدة واحدة مش بيشتري لوحين.
  const spare = Math.round(pieces * wastePct / 100);
  const sheets = Math.ceil((pieces + spare) / perSheet);

  const sheetAreaM2 = (mat.sheetWCm * mat.sheetHCm) / 10000;
  const sheetAreaM2b = sheetAreaM2;
  const pricePerSheet = mat.pricePerSheet != null ? mat.pricePerSheet
    : (mat.pricePerM2 != null ? mat.pricePerM2 * sheetAreaM2b : null);
  const priceMissing = !(pricePerSheet > 0);

  // الإكسسوار: بالمتر المربع، أو باللوح، أو بمتر المحيط
  const perimeterM = (2 * (W + H) / 100) * count;
  const accessories = [];
  for (const a of def.accessories || []) {
    let qty = 0;
    if (a.perM2) qty += a.perM2 * netM2;
    if (a.perPanel) qty += a.perPanel * count;
    if (a.perPerimeterM) qty += a.perPerimeterM * perimeterM;
    if (a.qty != null) {
      const perUnit = a.qty === 'hinges' ? (H <= 120 ? 2 : H <= 180 ? 3 : 4) : Number(a.qty) || 0;
      qty += perUnit * count;
    }
    if (qty > 0) accessories.push({ key: a.key, qty: Math.round(qty * 100) / 100 });
  }

  // الميل: التندة بتتقاس أفقية (الطول × البروز) أو على الميل. الافتراضي أفقي،
  // والنوع هو اللي بيقول، والوحدة تقدر تغيّر. الاتنين بيترجعوا عشان الشاشة تعرضهم.
  const slopeDeg = input.slopeDeg != null ? num(input.slopeDeg, 'زاوية الميل')
    : (def.slopeDeg != null ? def.slopeDeg : 0);
  const areaMode = input.areaMode || def.areaMode || 'flat';
  if (areaMode !== 'flat' && areaMode !== 'slope') throw new Error(`طريقة المساحة غير معروفة: ${areaMode}`);
  const slopeFactor = slopeDeg > 0 ? 1 / Math.cos((slopeDeg * Math.PI) / 180) : 1;
  const flatM2 = netM2 * count;
  const slopeM2 = flatM2 * slopeFactor;

  const billing = input.billing || def.billing || (S.sheetDefaults || {}).billing || 'net';
  if (billing !== 'net' && billing !== 'gross') throw new Error(`طريقة الفوترة غير معروفة: ${billing}`);
  const billableM2 = areaMode === 'slope'
    ? slopeM2 * (billing === 'gross' ? grossM2 / (netM2 || 1) : 1)
    : (billing === 'gross' ? grossM2 * count : flatM2);

  return {
    kind: 'sheets',
    system: input.system,
    name: def.name,
    color: input.color || 'أبيض',
    widthCm: W,
    heightCm: H,
    count,
    materialKey,
    materialName: mat.name,
    areaM2: r2(grossM2 * count),
    netAreaM2: r2(netM2 * count),
    flatM2: r2(flatM2),
    slopeM2: r2(slopeM2),
    slopeDeg,
    slopeFactor: r2(slopeFactor),
    areaMode,
    billableM2: r2(billableM2),
    billing,
    cutouts,
    appliance: app ? {
      name: app.name, openingWCm: Number(app.openingWCm), openingHCm: Number(app.openingHCm),
      clearanceCm: Number(app.clearanceCm) || 0
    } : null,
    cutM2: r2(cutM2 * count),
    moduleWCm: r2(modW),
    moduleHCm: r2(modH),
    cols,
    rows,
    pieceCount: pieces,
    perSheet,
    sheetsNeeded,
    wastePct,
    sheets,
    sheetAreaM2: r2(sheetAreaM2),
    sheetPrice: pricePerSheet == null ? null : r2(pricePerSheet),
    priceMissing,
    materialCost: r2(sheets * (pricePerSheet || 0)),
    accessories,
    perimeterM: r2(perimeterM),
    glassPanels: [],
    glassAreaM2: 0,
    glassWeightKg: 0,
    profileSystem: null,
    warnings: [
      ...(Math.abs(W / modW - cols) > 1e-9 || Math.abs(H / modH - rows) > 1e-9
        ? ['الواجهة مش متقسمة بالتساوي على الوحدات — آخر وحدة أضيق، ومحسوبة لوح كامل'] : []),
      ...(cutouts.some((c) => c.wCm >= modW || c.hCm >= modH)
        ? ['فيه قطع بحجم الوحدة أو أكبر — راجع مقاساته'] : [])
    ]
  };
}
