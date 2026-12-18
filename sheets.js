// نوع الحساب التاني: شغل بالألواح (كلادينج، واجهات، ألواح). مساحة + هدر + قطع + إكسسوار.
// زي حساب القطع: كل حاجة من الإعدادات، والنوع نفسه هو اللي بيقول إنه ألواح (calc: 'sheets').
//
// التقطيع: القطع بتترص على اللوح بأقل هالك (مش قسمة مسطرة): كل قطعة بتدور على أضيق فراغ
// يستحملها، بالطول أو بالعرض، والفراغ الباقي بيتقسم لاتنين (قص مستقيم). الباقي اللي ميفيدش
// هو الهالك، وبيتحسب لكل لوح وللأمر كله.

import { colourExtra } from './colours.js';

const r2 = (n) => Math.round(n * 100) / 100;
const EPS = 1e-6;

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


// ===== تقطيع الألواح =====

/**
 * يرص القطع على الألواح بأقل عدد ألواح وأقل هالك.
 * @param {{wMm:number,hMm:number,count?:number,label?:string}[]} pieces قطع بالمليمتر
 * @param {{wMm:number,hMm:number,kerfMm?:number,grain?:'none'|'w'|'h'}} sheet اللوح المتاح
 * @returns {{sheetCount:number,wastePct:number,usedAreaMm2:number,sheetAreaMm2:number,sheets:Array}}
 */
export function nestSheets(pieces, sheet, opts = {}) {
  const SW = Number(sheet && sheet.wMm);
  const SH = Number(sheet && sheet.hMm);
  if (!(SW > 0) || !(SH > 0)) throw new Error('مقاس اللوح غير صحيح');
  const kerf = Number(sheet.kerfMm) > 0 ? Number(sheet.kerfMm) : 0;
  // اتجاه العرق: لو اللوح ليه اتجاه، القطعة ما تتقلبش
  const rotateAllowed = sheet.grain !== 'w' && sheet.grain !== 'h' && opts.rotate !== false;

  const list = [];
  for (const p of pieces) {
    const w = Number(p.wMm);
    const h = Number(p.hMm);
    const n = Number(p.count == null ? 1 : p.count);
    if (!(w > 0) || !(h > 0)) throw new Error('مقاس قطعة غير صحيح');
    if (!(n >= 1)) throw new Error('عدد قطع غير صحيح');
    const fitsNormal = w <= SW + EPS && h <= SH + EPS;
    const fitsRotated = rotateAllowed && h <= SW + EPS && w <= SH + EPS;
    if (!fitsNormal && !fitsRotated) {
      throw new Error(`قطعة ${r2(w / 10)}×${r2(h / 10)} سم أكبر من اللوح ${r2(SW / 10)}×${r2(SH / 10)} سم`);
    }
    for (let i = 0; i < Math.round(n); i++) list.push({ wMm: w, hMm: h, label: p.label || '' });
  }
  if (!list.length) {
    return { sheetW: SW, sheetH: SH, kerfMm: kerf, sheetCount: 0, wastePct: 0, usedAreaMm2: 0, sheetAreaMm2: 0, sheets: [] };
  }

  // MaxRects: بنحتفظ بأكبر الفراغات المستطيلة، وكل قطعة بتتحط في أضيق فراغ يستحملها
  // (Best Short Side Fit)، وبعدها الفراغات اللي بتتقاطع معاها بتتقسم لأربع. ده بيوصل لهالك
  // أقل بكتير من «أول فراغ» في قطع المطابخ المستطيلة.
  const packOne = (order, scoreOf = 'bssf') => {
    const sheets = [];
    const newSheet = () => {
      const sh = { pieces: [], free: [{ x: 0, y: 0, w: SW, h: SH }] };
      sheets.push(sh);
      return sh;
    };
    const splitFree = (free, placed) => {
      const out = [];
      for (const f of free) {
        const noOverlap = placed.x >= f.x + f.w - EPS || placed.x + placed.w <= f.x + EPS
          || placed.y >= f.y + f.h - EPS || placed.y + placed.h <= f.y + EPS;
        if (noOverlap) { out.push(f); continue; }
        // شمال
        if (placed.x > f.x + EPS) out.push({ x: f.x, y: f.y, w: placed.x - f.x, h: f.h });
        // يمين
        if (placed.x + placed.w < f.x + f.w - EPS) out.push({ x: placed.x + placed.w, y: f.y, w: f.x + f.w - (placed.x + placed.w), h: f.h });
        // فوق
        if (placed.y > f.y + EPS) out.push({ x: f.x, y: f.y, w: f.w, h: placed.y - f.y });
        // تحت
        if (placed.y + placed.h < f.y + f.h - EPS) out.push({ x: f.x, y: placed.y + placed.h, w: f.w, h: f.y + f.h - (placed.y + placed.h) });
      }
      // الفراغات اللي جوه فراغ أكبر مالهاش لازمة
      return out.filter((a, i) => !out.some((b, j) => j !== i
        && a.x >= b.x - EPS && a.y >= b.y - EPS
        && a.x + a.w <= b.x + b.w + EPS && a.y + a.h <= b.y + b.h + EPS
        && (a.w > b.w + EPS || a.h > b.h + EPS || j < i)));
    };
    for (const p of order) {
      let best = null;
      for (const sh of sheets) {
        for (const f of sh.free) {
          for (const rot of (rotateAllowed ? [false, true] : [false])) {
            const w = rot ? p.hMm : p.wMm;
            const h = rot ? p.wMm : p.hMm;
            if (w > f.w + EPS || h > f.h + EPS) continue;
            const shortSide = Math.min(f.w - w, f.h - h);
            const longSide = Math.max(f.w - w, f.h - h);
            // ثلاث طرق تقييم: أقصر ضلع فاضل · أقل مساحة فاضلة · أسفل-يسار
            const score = scoreOf === 'baf' ? (f.w * f.h - w * h) * 1e3 + shortSide
              : scoreOf === 'bl' ? (f.y + h) * 1e9 + f.x * 1e3 + shortSide
                : shortSide * 1e9 + longSide;
            if (!best || score < best.score) best = { sh, f, w, h, rot, score };
          }
        }
      }
      if (!best) {
        const sh = newSheet();
        const f = sh.free[0];
        const rot = rotateAllowed && (p.wMm > f.w + EPS || p.hMm > f.h + EPS);
        best = { sh, f, w: rot ? p.hMm : p.wMm, h: rot ? p.wMm : p.hMm, rot, score: 0 };
      }
      const { sh, f, w, h, rot } = best;
      const placed = { x: f.x, y: f.y, w, h };
      sh.pieces.push({ x: placed.x, y: placed.y, wMm: w, hMm: h, rotated: !!rot, label: p.label });
      // سماكة المنشار: القطعة بتحجز مكانها + سماكة القص
      const blocked = { x: placed.x, y: placed.y, w: w + kerf, h: h + kerf };
      sh.free = splitFree(sh.free, blocked);
    }
    return sheets;
  };

  const orders = [
    [...list].sort((a, b) => b.wMm * b.hMm - a.wMm * a.hMm),
    [...list].sort((a, b) => Math.max(b.wMm, b.hMm) - Math.max(a.wMm, a.hMm) || b.wMm * b.hMm - a.wMm * a.hMm),
    [...list].sort((a, b) => b.hMm - a.hMm || b.wMm - a.wMm),
    [...list].sort((a, b) => b.wMm - a.wMm || b.hMm - a.hMm),
    [...list].sort((a, b) => (b.wMm + b.hMm) - (a.wMm + a.hMm) || b.wMm * b.hMm - a.wMm * a.hMm),
    // الأكبر مساحة الأول لكن مع تفضيل اللي يشبه مقاس اللوح
    [...list].sort((a, b) => (b.wMm / SW + b.hMm / SH) - (a.wMm / SW + a.hMm / SH) || b.wMm * b.hMm - a.wMm * a.hMm)
  ];
  const sheetArea = SW * SH;
  // ترتيبات عشوائية ثابتة البذرة: بندوّر على ترتيب أفضل من الترتيبات المرتبة،
  // والنتيجة بتفضل نفسها كل مرة (مفيش عشوائية حقيقية في وش المستخدم).
  const rnd = (seed) => { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; };
  for (let k = 1; k <= 40; k++) {
    const r = rnd(k * 7919);
    const shuffled = [...list].map((p) => ({ p, key: r() + (p.wMm * p.hMm) / (SW * SH) }))
      .sort((a, b) => b.key - a.key).map((x) => x.p);
    orders.push(shuffled);
  }
  let best = null;
  for (const scoreOf of ['bssf', 'baf', 'bl']) {
    for (const order of orders) {
      const sheets = packOne(order, scoreOf);
      const used = sheets.reduce((a, s) => a + s.pieces.reduce((b, p) => b + p.wMm * p.hMm, 0), 0);
      // الأهم: عدد ألواح أقل. بعده: مساحة مستخدمة أكبر في نفس عدد الألواح
      const score = sheets.length * 1e15 + (sheets.length * sheetArea - used);
      if (!best || score < best.score) best = { sheets, used, score, scoreOf };
    }
  }

  const sheetsOut = best.sheets.map((s, i) => {
    const used = s.pieces.reduce((a, p) => a + p.wMm * p.hMm, 0);
    const offcutMm2 = s.free.reduce((a, r) => a + r.w * r.h, 0);
    return {
      index: i + 1,
      pieces: s.pieces,
      count: s.pieces.length,
      usedAreaMm2: Math.round(used),
      offcutMm2: Math.round(offcutMm2),
      wastePct: sheetArea ? r2(((sheetArea - used) / sheetArea) * 100) : 0
    };
  });
  const sheetAreaAll = sheetArea * sheetsOut.length;
  return {
    sheetW: SW, sheetH: SH, kerfMm: kerf,
    sheetCount: sheetsOut.length,
    sheets: sheetsOut,
    usedAreaMm2: Math.round(best.used),
    sheetAreaMm2: Math.round(sheetAreaAll),
    wastePct: sheetAreaAll ? r2(((sheetAreaAll - best.used) / sheetAreaAll) * 100) : 0
  };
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

  const pieces = piecesPerUnit * count;
  const wastePct = input.wastePct != null ? num(input.wastePct, 'الهالك')
    : (def.wastePct != null ? def.wastePct : (S.sheetDefaults || {}).wastePct || 0);
  if (!(wastePct >= 0) || wastePct >= 100) throw new Error('نسبة الهالك لازم بين ٠ و١٠٠');

  // التقطيع الحقيقي: الوحدات بتترص على اللوح بأقل هالك، مش قسمة مسطرة
  const sheetMm = {
    wMm: Number(mat.sheetWCm) * 10, hMm: Number(mat.sheetHCm) * 10,
    // سماكة المنشار من نفس المكان اللي شاشة الإعدادات بتكتب فيه (settings.bar.kerfMm).
    // قبل كده كانت بتقرا settings.cut.kerfMm اللي مفيش شاشة بتكتب فيه، فالتخطيط دايمًا على ٤ مم
    // بينما الورشة مسجلة ١٠ — فرق لوح كامل في التخطيط.
    kerfMm: Number(
      (S.cut && S.cut.kerfMm != null) ? S.cut.kerfMm
        : (S.bar && S.bar.kerfMm != null ? S.bar.kerfMm : 4)
    ),
    grain: def.grain || 'none'
  };
  const pieceList = [{ wMm: modW * 10, hMm: modH * 10, count: pieces, label: def.name }];
  let pack;
  try {
    pack = nestSheets(pieceList, sheetMm);
  } catch (e) {
    throw new Error(`الوحدة ${modW}×${modH} سم ${e.message}`);
  }
  const perSheet = pack.sheets.length ? Math.max(...pack.sheets.map((s) => s.count)) : 0;
  const sheetsNeeded = pack.sheetCount;

  // الهدر بيتضاف وحدات كاملة (مش كسور لوح): ١٢ وحدة و١٠٪ = وحدة زيادة.
  // كده شغل وحدة واحدة مش بيشتري لوحين.
  const spare = Math.round(pieces * wastePct / 100);
  const packWithSpare = spare > 0
    ? nestSheets([{ ...pieceList[0], count: pieces + spare }], sheetMm)
    : pack;
  const sheets = packWithSpare.sheetCount;

  const sheetAreaM2 = (mat.sheetWCm * mat.sheetHCm) / 10000;
  const sheetAreaM2b = sheetAreaM2;
  // سعر المتر باللون: سعر المادة + زيادة اللون (زيادة لكل مادة/لون في settings.colorPrices،
  // وإلا زيادة اللون العامة). القماش مش قطاع، فمفتاح الزيادة هنا هو مفتاح المادة.
  const colourName = input.color || 'أبيض';
  const colourEx = colourExtra(S, materialKey, colourName);
  const matPerM2 = mat.pricePerM2 != null ? Number(mat.pricePerM2) + colourEx.extraPerM2 : null;
  const pricePerSheet = mat.pricePerSheet != null ? mat.pricePerSheet
    : (matPerM2 != null ? matPerM2 * sheetAreaM2b : null);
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
    color: colourName,
    colourExtraPerM2: colourEx.extraPerM2,
    colourExtraSource: colourEx.source,
    pricePerM2Colour: matPerM2 != null ? r2(matPerM2) : null,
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
    nestWastePct: pack.wastePct,
    sheets,
    sheetPlan: {
      sheetW: pack.sheetW, sheetH: pack.sheetH, kerfMm: pack.kerfMm,
      pieceWCm: r2(modW), pieceHCm: r2(modH),
      sheets: pack.sheets, wastePct: pack.wastePct,
      sheetCount: pack.sheetCount, sparePieces: spare
    },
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
