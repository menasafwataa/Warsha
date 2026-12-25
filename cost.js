import { INTEGRATED_HANDLE, handleAccessories, selectedPart, partPrice } from './designparts.js';
// من البنود إلى تكلفة حقيقية وسعر للعميل.
// بندين: شغل قطع (ألمنيوم + زجاج) وشغل ألواح (كلادينج/واجهات). الاتنين بيتحسبوا مع بعض في نفس أمر الشغل.

import { cutList, cutLengthMm } from './miter.js';
import { buildItem, rubberMeters } from './geometry.js';
import { nestItemsBy, totalWaste } from './nesting.js';
import { profileBar, profileCost, profileWidth } from './profiles.js';
import { consumedMm } from './nesting.js';
import { buildSheetItem } from './sheets.js';
import { isShaped, shapeAreaCm2, glassScaleOf } from './shapeadjust.js';

const r2 = (n) => Math.round(n * 100) / 100;
const roleNames = {
  frame: 'حلق', sash: 'درفة', sashW: 'درفة عرض', sashV: 'قائم درفة',
  interlock: 'قائم تشابك', kick: 'كعب', screen: 'حلق حماية'
};

/**
 * السعر بالمتر بيحدده أقرب مستوى ليه رقم:
 *   البند ← أمر الشغل للنوع ← أمر الشغل ← العميل للنوع ← العميل ← نوع الشغل ← الورشة
 * اللي فوق بيغلب اللي تحته، وأول رقم موجب هو اللي بيتطبق.
 */
export function priceFor(type, settings, ctx = {}) {
  const item = ctx.item || {};
  const order = ctx.order || {};
  const customer = ctx.customer || {};
  const typeDef = (settings.systems || {})[type] || {};
  const candidates = [
    ['البند', item.pricePerM2],
    ['أمر الشغل للنوع', (order.priceByType || {})[type]],
    ['أمر الشغل', order.pricePerM2],
    ['العميل للنوع', (customer.priceByType || {})[type]],
    ['العميل', customer.pricePerM2],
    ['اللون', item.finishPricePerM2],
    ['نوع الشغل', typeDef.pricePerM2],
    ['الورشة', (settings.pricing || {}).salePerM2]
  ];
  for (const [source, v] of candidates) {
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return { pricePerM2: n, source };
  }
  return { pricePerM2: null, source: 'مقترح' };
}

/**
 * المصاريف الإضافية: بنود مفتوحة على أمر الشغل (تحميل، نقل، تركيب، عمالة يومية...).
 * بتيجي من إعدادات الورشة (بنودها الافتراضية) + بنود أمر الشغل، وأمر الشغل بيغلب الإعدادات.
 * بند في الإعدادات عليه defaultOn بيتحط في كل أمر لوحده، وأمر الشغل يشيله بـ off: true.
 *
 * mode 'pass':   العميل بيدفع المبلغ زي ما هو، والتكلفة بترتفع بنفس المبلغ → الهامش عليها صفر.
 * mode 'markup': المبلغ تكلفة، والعميل بيدفع المبلغ + هامش المصاريف (extrasMarkupPct).
 * chargedTo 'workshop': بند على الورشة، بيرفع التكلفة بس ومش بيظهر للعميل.
 */
export function computeExtras(order = {}, settings = {}) {
  const defaults = settings.extras || [];
  const orderLines = (order && order.extras) || [];
  const byKey = new Map();
  for (const d of defaults) if (d.defaultOn) byKey.set(d.key, { ...d });
  for (const o of orderLines) {
    const key = o.key || o.name;
    const base = byKey.get(key) || defaults.find((d) => d.key === key) || {};
    if (o.off) { byKey.delete(key); continue; }
    byKey.set(key, { ...base, ...o });
  }

  const markupPct = Number(order && order.extrasMarkupPct != null ? order.extrasMarkupPct : settings.extrasMarkupPct);
  const pct = Number.isFinite(markupPct) ? markupPct : 0;

  const lines = [];
  const warnings = [];
  let cost = 0;
  let sale = 0;
  for (const e of byKey.values()) {
    const qty = Number(e.qty == null ? 1 : e.qty);
    const unitAmount = Number(e.amount == null ? 0 : e.amount);
    const amount = r2((Number.isFinite(qty) ? qty : 1) * (Number.isFinite(unitAmount) ? unitAmount : 0));
    if (!(amount > 0)) continue;                       // مبلغ صفر = البند مش بيتحسب
    const mode = e.mode === 'markup' ? 'markup' : 'pass';
    const chargedTo = e.chargedTo === 'workshop' ? 'workshop' : 'customer';
    const lineCost = amount;
    let lineSale = 0;
    if (chargedTo === 'customer') lineSale = mode === 'markup' ? r2(amount * (1 + pct / 100)) : amount;
    cost += lineCost;
    sale += lineSale;
    lines.push({
      key: e.key || e.name, name: e.name || e.key, unit: e.unit || 'مرة',
      qty: Number.isFinite(qty) ? qty : 1, unitAmount: r2(unitAmount), amount: r2(amount),
      mode, chargedTo, cost: r2(lineCost), sale: r2(lineSale),
      profit: r2(lineSale - lineCost), note: e.note || ''
    });
  }

  // نفس المصاريف محسوبة جوّه المصنعية؟ ده بيزوّد التكلفة مرتين، فلازم يتقال للورشة.
  const labour = settings.labour || {};
  const dupes = [
    [/تركيب/, 'installPerM2', 'تركيب'],
    [/دهان|بوية/, 'paintPerM2', 'دهان'],
    [/مصنعي|ورشة/, 'fabricationPerM2', 'مصنعية']
  ];
  for (const l of lines) {
    const text = `${l.name} ${l.key}`;
    for (const [re, field, label] of dupes) {
      if (re.test(text) && Number(labour[field]) > 0) {
        warnings.push(`«${l.name}» بند إضافي، والمصنعية فيها ${label} ${labour[field]} ج/م² — لو ده زيادة على المحسوب، صفّر ${label} المصنعية في الإعدادات.`);
      }
    }
  }

  return { lines, cost: r2(cost), sale: r2(sale), profit: r2(sale - cost), markupPct: pct, warnings };
}

export function buildAny(input, settings) {
  const def = settings.systems[input.system] || {};
  const calc = input.calc || def.calc || 'pieces';
  if (calc === 'sheets') return buildSheetItem(input, settings);
  const it = buildItem(input, settings);
  // الوحدة المقوّسة/الدائرية بتتحاسب بمساحة الشكل الحقيقية، مش العرض × الارتفاع
  if (isShaped(input)) {
    const count = Number(input.count) || 1;
    it.areaM2Raw = (shapeAreaCm2(input) / 10000) * count;
    it.areaM2 = Math.round(it.areaM2Raw * 1000) / 1000;
    it.shapeArea = true;
    const sc = glassScaleOf(input);
    if (Array.isArray(it.glassPanels)) it.glassPanels = it.glassPanels.map((g) => ({ ...g, areaScale: sc }));
  }
  // billableM2 = المساحة الخام (اللي الفلوس بتتحسب عليها)، areaM2 المعروض = بالتقريب
  const rawM2 = Number(it.areaM2Raw) > 0 ? Number(it.areaM2Raw) : it.areaM2;
  return { kind: 'pieces', ...it, billableM2: rawM2, labourAreaM2: it.areaM2 };
}

export function quote(items, settings, ctx = {}) {
  const S = settings;
  const ctxApproved = !!(ctx.order && ctx.order.priceApproved);
  const built = items.map((it) => buildAny(it, S));

  // بنود المستهلكات: النوع بيحدد الافتراضي لكل وحدة، وأمر الشغل يقدر يعدّل الكمية
  // (accessoryQty) أو يضيف بند (accessoryExtra) من غير ما الأصل في الإعدادات يتغير.
  items.forEach((it, i) => {
    const b = built[i];
    if (!b || !Array.isArray(b.accessories)) return;
    const qtyOver = it.accessoryQty || {};
    for (const a of b.accessories) {
      if (qtyOver[a.key] != null && qtyOver[a.key] !== '') a.qty = Number(qtyOver[a.key]) || 0;
    }
    // الإكسسوار اللي بيتحسب على كل ضلفة (عجل/مفصلة/كالون/مقبض) بيتضرب في عدد الدرف
    const perLeaf = it.accessoryLeaf || {};
    const leafCount = Math.max(1, Number(it.leaves) || 1);
    for (const a of b.accessories) {
      if (perLeaf[a.key]) a.qty = (Number(a.qty) || 0) * leafCount;
    }
    for (const [key, qty] of Object.entries(qtyOver)) {
      if (!b.accessories.some((a) => a.key === key) && Number(qty) > 0) b.accessories.push({ key, qty: Number(qty) });
    }
    for (const e of it.accessoryExtra || []) {
      if (!e || !e.key || !(Number(e.qty) > 0)) continue;
      const found = b.accessories.find((a) => a.key === e.key);
      if (found) found.qty += Number(e.qty);
      else b.accessories.push({ key: e.key, qty: Number(e.qty) });
    }
    b.accessories = handleAccessories(b.accessories, it.handleChoice);
  });
  const bar = S.bar;

  // ===== ألمنيوم: الأعواد كاملة، وطول العود بيجي من القطاع نفسه لو متسجل =====
  const piecesItems = built.filter((b) => b.kind === 'pieces');
  // القطع بتتوزع على الأعواد بطول القص (صافي + بدل الزاويه + سماحية القص)،
  // عشان الأعواد اللي بتتشرى تكفي القطع اللي هتتقص فعلًا.
  const defAngle = (S.miter && S.miter.defaultAngle) || 90;
  const angleOf = (i, p) => {
    const unitAngle = items[i] && items[i].cutAngle != null ? Number(items[i].cutAngle) : null;
    return unitAngle != null ? unitAngle : (p.angle != null ? Number(p.angle) : defAngle);
  };
  const packItems = piecesItems.map((b) => {
    const i = built.indexOf(b);
    const ps = S.profileSystems[b.profileSystem.id] || {};
    return {
      ...b,
      pieces: (b.pieces || []).map((p) => {
        const angle = angleOf(i, p);
        return { ...p, angle, cutMm: cutLengthMm(S, p.lengthMm, profileWidth(ps, p.role), angle) };
      })
    };
  });
  const nesting = nestItemsBy(packItems, (psId) => profileBar(S, S.profileSystems[psId] || {}), { defaultAngle: defAngle });
  let aluminium = 0;
  const profilesCost = [];
  const missing = [];
  // نواقص التكلفة لوحدها: سعر شراء قطاع/لوح/زجاج/إكسسوار أو أجرة مصنعية مش متسجلة.
  // لو واحد منها ناقص، التكلفة (وبالتالي الربح) مش معروفة — مش صفر.
  const costMissing = [];
  const missCost = (label) => { miss(label); if (!costMissing.includes(label)) costMissing.push(label); };
  const seen = new Set();
  const miss = (label) => { if (!seen.has(label)) { seen.add(label); missing.push(label); } };
  for (const n of nesting) {
    const ps = S.profileSystems[n.profileSystemId];
    const barLen = n.barLengthMm || bar.lengthMm;
    const meters = (n.barCount * barLen) / 1000;
    // التكلفة على الأمر = الأمتار المستهلكة + الهالك اللي مش هينفع تاني.
    // الأعواد الكاملة بتدخل المخزون كأصل، والبواقي الصالحة بترجع مخزون بقيمتها،
    // فمش بتتحمّل على الأمر (قرار مينا ١٩ ديسمبر).
    const cm = consumedMm(n);
    const chargeMeters = cm.chargeMm / 1000;
    // الأعواد لكل قطاع + جزء + لون: كل جزء بروفايل لوحده، وله وزنه وسعره.
    // عود واحد فيه أجزاء مختلفة (إطار + درفة): التكلفة بتتقسم على الأجزاء بنسبة
    // أمتار كل جزء × وزنه، لأن كل جزء له وزن/متر. غير كده الجزء الأول كان هياخد
    // وزن التاني والتكلفة تطلع غلط.
    const roles = n.roleMm && Object.keys(n.roleMm).length ? Object.keys(n.roleMm) : [n.role];
    const totalRoleMm = roles.reduce((a, r) => a + (Number(n.roleMm[r]) || 0), 0);
    const parts = roles.map((role) => {
      const share = totalRoleMm > 0 ? (Number(n.roleMm[role]) || 0) / totalRoleMm : 1 / roles.length;
      return { role, meters: chargeMeters * share };
    });
    let groupCost = 0;
    let groupKg = null;
    let groupBasis = null;
    for (const part of parts) {
      const pc = profileCost(ps, part.role, part.meters);
      for (const m of pc.missing) missCost(`${ps.name}: ${m}`);
      groupCost += pc.cost || 0;
      if (pc.kg != null) groupKg = (groupKg || 0) + pc.kg;
      groupBasis = pc.basis;
      profilesCost.push({
        profileSystemId: n.profileSystemId, role: part.role,
        name: `${roleNames[part.role] || part.role} — ${ps.name}`, color: n.color,
        bars: parts.length > 1 ? null : n.barCount, barLengthMm: barLen, meters: r2(meters * (part.meters / (chargeMeters || 1))), kg: pc.kg,
        usedMeters: r2((cm.cutMm / 1000) * (part.meters / (chargeMeters || 1))),
        scrapMeters: r2((cm.scrapMm / 1000) * (part.meters / (chargeMeters || 1))),
        chargeMeters: r2(part.meters),
        cost: pc.cost == null ? null : r2(pc.cost), basis: pc.basis, wastePct: n.wastePct
      });
    }
    aluminium += groupCost;
  }

  // ===== ألواح =====
  const sheetItems = built.filter((b) => b.kind === 'sheets');
  let sheetsCost = 0;
  const sheetLines = [];
  for (const s of sheetItems) {
    if (s.priceMissing) missCost(`${s.materialName}: سعر اللوح مش متسجل`);
    sheetsCost += s.materialCost;
    sheetLines.push({
      material: s.materialName, name: s.name, size: `${s.widthCm} × ${s.heightCm}`,
      count: s.count, perSheet: s.perSheet, sheets: s.sheets, wastePct: s.wastePct,
      areaM2: s.netAreaM2, cost: s.materialCost
    });
  }

  const choiceSales = built.map(() => ({ amount: 0, missing: false, missingCost: false }));
  const partLines = [];
  built.forEach((b, i) => {
    const it = items[i];
    const addPart = (type, id, qty, unit) => {
      const part = selectedPart(S, type, id);
      if (!part) { missCost(type === 'panel' ? 'الحشو المختار مش متسجل' : 'المقبض المختار مش متسجل'); choiceSales[i].missing = choiceSales[i].missingCost = true; return; }
      const costPrice = partPrice(part.cost), salePrice = partPrice(part.sale);
      if (costPrice == null) { missCost(`${part.name}: سعر الشراء مش متسجل`); choiceSales[i].missingCost = true; }
      if (salePrice == null) { miss(`${part.name}: سعر البيع مش متسجل`); choiceSales[i].missing = true; }
      const cost = r2(qty * (costPrice || 0));
      choiceSales[i].amount += r2(qty * (salePrice || 0));
      partLines.push({ type, id, name: part.name, qty, unit, cost });
    };
    if (it.profileFinishId) addPart('profile', it.profileFinishId, b.billableM2, 'م²');
    if (it.claddingId && b.kind === 'sheets') addPart('cladding', it.claddingId, b.billableM2, 'م²');
    if ((it.panelId || it.claddingId) && b.system === 'kitchen' && b.glassPanels?.length) {
      const area = b.glassPanels.reduce((sum, p) => sum + p.wCm * p.hCm * p.count * (p.areaScale || 1) / 10000, 0);
      addPart(it.claddingId ? 'cladding' : 'panel', it.claddingId || it.panelId, area, 'م²');
      // نفس مقاسات الحشو الحالية، من غير حساب زجاج أو كاوتش زجاج على اللوح.
      b.panelPieces = b.glassPanels;
      b.glassPanels = [];
      b.glassAreaM2 = b.glassWeightKg = 0;
    }
    if (it.handleChoice && it.handleChoice !== INTEGRATED_HANDLE) {
      const leaves = b.leaves?.length || 0;
      if (leaves) addPart('handle', it.handleChoice, leaves * b.count, 'قطعة');
    }
  });
  sheetsCost += partLines.filter(p => p.type === 'panel' || p.type === 'cladding').reduce((sum, p) => sum + p.cost, 0);

  const profileFinishCosts = partLines.filter(p => p.type === 'profile').reduce((sum,p)=>sum+p.cost,0);
  aluminium += profileFinishCosts;

  // ===== زجاج =====
  let glass = 0;
  const glassLines = [];
  const glassMap = new Map();
  for (const it of piecesItems) {
    for (const g of it.glassPanels) {
      const key = `${g.glassKey}|${g.wCm}x${g.hCm}|${g.areaScale || 1}`;
      if (!glassMap.has(key)) glassMap.set(key, { ...g, qty: 0 });
      glassMap.get(key).qty += g.count;
    }
  }
  for (const g of glassMap.values()) {
    const area = (g.wCm * g.hCm / 10000) * g.qty * (g.areaScale || 1);
    if (!(S.glass[g.glassKey].pricePerM2 > 0)) missCost(`${S.glass[g.glassKey].name}: سعر المتر مش متسجل`);
    const cost = area * (S.glass[g.glassKey].pricePerM2 || 0);
    glass += cost;
    glassLines.push({ ...g, areaM2: r2(area), cost: r2(cost) });
  }

  // ===== إكسسوار + كاوتش =====
  let accessories = 0;
  const accMap = new Map();
  for (const it of built) {
    for (const a of it.accessories) accMap.set(a.key, (accMap.get(a.key) || 0) + a.qty);
  }
  const accLines = [];
  for (const [key, rawQty] of accMap) {
    // إكسسوار مش في الإعدادات = رسالة عربي مفهومة، مش TypeError في وش الورشة
    const def = S.accessories[key] || { name: key, unit: 'قطعة', price: 0 };
    if (!S.accessories[key]) miss(`الإكسسوار «${key}» مش متسجل في الإعدادات — ضيفه بسعره`);
    // اللي بيتشرى بالقطعة بيتقرّب لفوق: مفيش ٥٧.٦ كليبس
    const qty = def.unit === 'قطعة' ? Math.ceil(rawQty) : r2(rawQty);
    if (!(def.price > 0)) missCost(`${def.name}: السعر مش متسجل`);
    const cost = qty * (def.price || 0);
    accessories += cost;
    accLines.push({ key, name: def.name, unit: def.unit, qty, cost: r2(cost) });
  }
  for (const p of partLines.filter(p => p.type === 'handle')) { accessories += p.cost; accLines.push({ ...p, key: `design-handle:${p.id}` }); }
  const rubberTotalM = piecesItems.reduce((a, it) => a + rubberMeters(it), 0);
  // الكاوتش بيتسجل بالكيلو، والمحرك بيقيسه بالمتر — من غير وزن الكيلو للمتر مفيش سعر بيتحسب
  const rubberDef = S.accessories.كاوتش || {};
  const rubberByMetre = rubberDef.unit === 'متر';
  // وزن المتر (كجم/متر) بيتسجل في كتالوج الإكسسوار — من غيره الكاوتش بيتحسب صفر
  // والتكلفة تطلع «معروفة» وهي ناقصة (كان بيقول الربح مؤكد وشاشة العرض تقول ناقص).
  const rubberKgPerM = Number(rubberDef.kgPerM) > 0 ? Number(rubberDef.kgPerM) : null;
  if (rubberTotalM > 0 && !(rubberDef.price > 0)) missCost('كاوتش زجاج: السعر مش متسجل');
  if (rubberTotalM > 0 && !rubberByMetre && !rubberKgPerM) missCost('كاوتش زجاج: محتاج وزن المتر (كجم/متر) عشان يتحسب');
  const rubberCost = rubberTotalM > 0
    ? (rubberByMetre ? rubberTotalM * (rubberDef.price || 0)
      : (rubberKgPerM ? rubberTotalM * rubberKgPerM * (rubberDef.price || 0) : 0))
    : 0;
  accessories += rubberCost;
  if (rubberTotalM > 0) {
    accLines.push({ key: 'كاوتش', name: 'كاوتش زجاج', unit: 'متر', qty: r2(rubberTotalM), cost: r2(rubberCost) });
  }

  // ===== مصنعية وتركيب ودهان =====
  const areaM2 = built.reduce((a, b) => a + b.areaM2, 0);
  const labourAreaM2 = built.reduce((a, b) => a + (b.kind === 'sheets' ? b.netAreaM2 : b.areaM2), 0);
  const billableM2 = built.reduce((a, b) => a + b.billableM2, 0);
  // المصنعية: لكل نوع شغل أرقامه لو الورشة حددتها، وإلا الأرقام العامة
  const labour = { fabrication: 0, install: 0, paint: 0 };
  for (const b of built) {
    const def = S.systems[b.system] || {};
    const rates = { ...S.labour, ...(def.labour || {}) };
    const a = b.kind === 'sheets' ? b.netAreaM2 : b.areaM2;
    if (rates.fabricationPerM2 == null) missCost(`مصنعية ${def.name || b.name}: السعر مش متسجل`);
    if (rates.installPerM2 == null) missCost(`تركيب ${def.name || b.name}: السعر مش متسجل`);
    if (rates.paintPerM2 == null) missCost(`دهان ${def.name || b.name}: السعر مش متسجل`);
    labour.fabrication += a * (rates.fabricationPerM2 || 0);
    labour.install += a * (rates.installPerM2 || 0);
    labour.paint += a * (rates.paintPerM2 || 0);
  }
  const labourTotal = labour.fabrication + labour.install + labour.paint;

  // أجور صنايعية مربوطة بالأمر: بتدخل التكلفة المباشرة مرة واحدة (مش مع مصاريف الورشة)
  const wages = (ctx.order && ctx.order.wages) || [];
  const wagesTotal = r2(wages.reduce((a, w) => a + (Number(w.amount) || 0), 0));

  // ===== الهالك: على القطاعات بس (مش على الزجاج ولا الإكسسوار) =====
  // الهالك الحقيقي من التقطيع (أطراف + منشار + بواقي مش بتنفع)، والورشة تقدر تحط حد أدنى
  // من الإعدادات. اللي بيتحسب هو الأعلى: الشغل اللي هالكه أكتر من العادة مش بيتحسب على إنه قليل.
  const nestTotals = totalWaste(nesting);
  const settingPct = Number((S.pricing || {}).wastePct != null ? S.pricing.wastePct : 0);
  // الهالك غير القابل للاستخدام بقى **جوه** تكلفة الألمنيوم (القطاع بيتحسب على الأمتار
  // المستهلكة + الهالك الحقيقي). فمينفعش يتضاف تاني كنسبة فوقها — كان هيبقى محسوب مرتين.
  // اللي بيفضل هنا هوامش الورشة اللي هي بتحددها في الإعدادات (احتياط سعري)، مش الهالك الفعلي.
  const wastePct = settingPct > 0 ? settingPct : 0;
  // لما القطاعات بتتحسب بأعواد كاملة، الباقي اتدفع خلاص جوه تمن العود —
  // فمفيش هالك يتحسب فوقه (وإلا الهالك يتحسب مرتين). الهالك بيظهر كسطر
  // بيقول إنه داخل في تمن الأعواد، مش كرقم مضاف.
  // الأساس لازم يكون «سعر العود الكامل» فعلًا (basis === 'bar')، مش مجرد وجود عدد أعواد
  // في خطة القص: المحرك بيسعّر بالمتر/الكيلو، فعدد الأعواد موجود في أي أمر — والشرط القديم
  // كان بيصفّر الهالك في كل أمر (٥٠٤ ج على شباك ١٢٠×١٢٠).
  const barsBasis = profilesCost.length > 0 && profilesCost.every((p) => p && p.basis === 'bar');
  const waste = barsBasis || !(wastePct > 0) ? 0 : r2(aluminium * wastePct / 100);
  const wasteBasis = barsBasis ? 'bars' : (waste > 0 ? 'meters' : 'none');

  const coreCost = r2(aluminium + waste + sheetsCost + glass + accessories + labourTotal + wagesTotal);

  // ===== مصاريف إضافية (تحميل، نقل، تركيب، عمالة يومية...) =====
  // بتتحسب على أمر الشغل، وبتتضاف على التكلفة وعلى سعر العميل، ومش بتدخل في سعر المتر.
  // قايمة القص: كل قطعة بطولها الصافي وزاويتها والطول المطلوب قصه
  const cutRows = [];
  built.forEach((b, i) => {
    // الزاويه بتاعة القطعة نفسها (الحلق ٤٥، القص المستقيم ٩٠)، وإلا الزاويه اللي الوحدة حددتها
    const unitAngle = items[i] && items[i].cutAngle != null ? Number(items[i].cutAngle) : null;
    const psId = b.profileSystem && b.profileSystem.id;
    for (const p of b.pieces || []) {
      const angle = unitAngle != null ? unitAngle
        : (p.angle != null ? Number(p.angle) : ((S.miter && S.miter.defaultAngle) || 90));
      cutRows.push({
        label: b.name, role: p.role, netMm: p.lengthMm, count: p.count, angleDeg: angle,
        psId, color: b.color || '', profileWidthMm: profileWidth(S.profileSystems[psId] || {}, p.role)
      });
    }
  });
  const cut = cutRows.length ? cutList(cutRows, S) : null;

  const extras = computeExtras(ctx.order || {}, S);
  const totalCost = coreCost + extras.cost;

  // ===== سعر العميل: لكل بند سعره، والأقرب للبند بيغلب =====
  // السعر المقترح من تكلفة الشغل نفسه، من غير المصاريف الإضافية (دي بتتقال لوحدها)
  const suggestedPerM2 = billableM2
    ? (coreCost * (1 + (S.pricing.suggestedMarginPct || 0) / 100)) / billableM2
    : 0;
  // سعر من التكلفة + الهامش: الورشة تختار (نسبة أو مبلغ ثابت للأمر) والبرنامج يحسب سعر العميل.
  // ده مش سعر متخترع: التكلفة كلها من أسعاره، والهامش رقمه هو.
  const marginCfg = S.pricing || {};
  // رقم واحد للهامش: الإعداد بيقرا suggestedMarginPct، وmarginPct نسخة قديمة للتوافق.
  const marginPct = Number(marginCfg.suggestedMarginPct != null ? marginCfg.suggestedMarginPct : marginCfg.marginPct) || 0;
  const marginAmount = Number(marginCfg.marginAmount) || 0;
  // سعر المتر في الإعدادات مش متسجل؟ البرنامج بيحسب سعر العميل من التكلفة + الهامش،
  // والرقم بيتكتب جنبه «تقديري — محسوب من التكلفة + X٪» في الشاشة والفاتورة والطبع.
  // ده مش رقم متخترع: التكلفة من أسعار الورشة، والهامش رقمها. (قرار ٣:٢٠ ص)
  const workshopPriceMissing = !(Number((S.pricing || {}).salePerM2) > 0);
  const hasMargin = marginPct > 0 || marginAmount > 0;
  // تكلفة ناقصة (سعر خامة مش مسجل) = مفيش سعر مقترح خالص.
  // قرار ٢٥ ديسمبر: سعر البيع مصدره سعر اللون، أو سعر المورد، أو «السعر مش متسجل».
  // مفيش مصدر رابع: «التكلفة + الهامش» بقى حساب داخلي في شاشة التكلفة/الربح بس،
  // ومش بيدخل سعر بيع في أي شاشة ولا ورقة ولا فاتورة.
  const autoPrice = false;
  // التقريب نص لأعلى على القرش: ٦٬٠٧٩٫٨٣ × ١٫٥ = ٩٬١١٩٫٧٤٥ → ٩٬١١٩٫٧٥ (زي الآلة الحاسبة).
  const halfUp2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100;
  const autoPerM2 = autoPrice ? halfUp2(((coreCost * (1 + marginPct / 100)) + marginAmount) / billableM2) : null;

  let sale = 0;
  let anySuggested = false;
  const priceLines = built.map((b, i) => {
    const p = priceFor(b.system, S, { item: items[i] || {}, order: ctx.order, customer: ctx.customer });
    const choice = choiceSales[i];
    if (p.pricePerM2 == null && autoPerM2 != null ? choice.missingCost : choice.missing) {
      anySuggested = true;
      return { name: b.name, system: b.system, areaM2: b.billableM2, total: null, pricePerM2: null, missingPrice: true, source: 'سعر الحشو أو المقبض مش متسجل' };
    }
    if (p.pricePerM2 == null && autoPerM2 != null) {
      // الإجمالي بيتحسب من السعر اللي بيتعرض بالقرش، مش من رقم فيه كسور مخفية:
      // العميل بيضرب سعر المتر في الأمتار لازم يطلع الإجمالي اللي تحته.
      const autoPerM2r = r2(autoPerM2);
      const autoTotal = r2(b.billableM2 * autoPerM2r);
      sale += autoTotal;
      return {
        name: b.name, system: b.system, areaM2: b.billableM2,
        pricePerM2: autoPerM2r, source: 'التكلفة + الهامش', total: autoTotal
      };
    }
    // مفيش سعر متسجل = مفيش سعر. البرنامج ما بيخترعش رقم مكان اللي مش مسجل.
    if (p.pricePerM2 == null) {
      anySuggested = true;
      miss(`${b.name}: سعر المتر مش متسجل`);
      return {
        name: b.name, system: b.system, areaM2: b.billableM2,
        pricePerM2: null, source: 'السعر مش متسجل', total: null, missingPrice: true
      };
    }
    // نفس القاعدة للسعر المتسجل: بنعرض سعر المتر اللي اتحسب بيه بالظبط (بالقرش)،
    // والإجمالي = الأمتار × السعر + إضافات اللون/المقبض. مفيش رقم بيتعرض مش هو اللي اتحسب.
    const unitPrice = r2(p.pricePerM2);
    const finishAdd = r2(choice.amount);
    const total = r2(b.billableM2 * unitPrice) + finishAdd;
    sale += total;
    return {
      name: b.name, system: b.system, areaM2: b.billableM2,
      pricePerM2: unitPrice, source: p.source, total: r2(total), finishAdditions: finishAdd
    };
  });
  // تحذيرات التكلفة المكررة: أجور حقيقية + مصنعية تقديرية على نفس الشغل
  const warnings = [...extras.warnings];
  // السعر أخد آخر حل (سعر الورشة العام) لأن النوع نفسه سعره مش متسجل —
  // البرنامج ما بيسكتش على ده: بيقول السعر جاي منين. (قرار مينا ٦:٢٥ م)
  if (priceLines.some((l) => l.source === 'الورشة')) {
    warnings.push('السعر من سعر الورشة العام، مش من النوع — سجّل سعر النوع عشان يبقى رقمه هو.');
  }
  if (wagesTotal > 0 && (labour.fabrication > 0 || labour.install > 0)) {
    warnings.push(`الأمر فيه أجور صنايعية ${wagesTotal} ج، والمصنعية فيها تقدير ${S.labour.fabricationPerM2 + S.labour.installPerM2} ج/م² — لو الأجور دي هي المصنعية الحقيقية، صفّر مصنعية المصنعية والتركيب في الإعدادات.`);
  }
  const suggested = anySuggested;
  const priceLocked = anySuggested;   // فيه بند لسه مالهوش سعر متسجل
  const pricePerM2 = billableM2 ? sale / billableM2 : 0;   // سعر المتر للشغل بس
  const itemsSale = r2(sale);
  const grandSale = priceLocked ? null : r2(itemsSale + extras.sale);

  return {
    items: built,
    areaM2: r2(areaM2),
    labourAreaM2: r2(labourAreaM2),
    billableM2: r2(billableM2),
    cost: {
      aluminium: r2(aluminium),
      waste: {
        pct: wastePct, amount: waste, basis: wasteBasis, settingPct, nestPct: nestTotals.scrapPct,
        wastePctAll: nestTotals.wastePct,
        source: nestTotals.scrapPct > settingPct ? 'تقطيع' : 'إعداد',
        wasteMm: nestTotals.wasteMm, reusableMm: nestTotals.reusableMm
      },
      sheets: r2(sheetsCost),
      glass: r2(glass),
      accessories: r2(accessories),
      labour: r2(labourTotal),
      labourParts: { fabrication: r2(labour.fabrication), install: r2(labour.install), paint: r2(labour.paint) },
      wages: wagesTotal,
      extras: extras.cost,
      core: r2(coreCost),
      total: r2(totalCost),
      // التكلفة معروفة بس لما كل سعر شراء/أجرة يكون متسجل. غير كده الرقم ناقص، والربح «مش معروف».
      known: costMissing.length === 0,
      missing: costMissing.slice()
    },
    // الربح لكل أمر: البيع − التكلفة. لو التكلفة ناقصة أو البيع مش مقفول، الربح مش معروف (مش صفر).
    profit: {
      amount: (costMissing.length === 0 && grandSale != null) ? r2(grandSale - totalCost) : null,
      known: costMissing.length === 0 && grandSale != null,
      missing: costMissing.slice(),
      saleKnown: grandSale != null
    },
    sale: grandSale,
    cut,
    extras,
    warnings,
    price: {
      perM2: r2(pricePerM2), suggested, total: grandSale, lines: priceLines,
      itemsTotal: itemsSale, extrasTotal: extras.sale,
      locked: priceLocked, missing,
      // وسم السعر التقديري: بيتحفظ مع الأمر والفاتورة، وبيختفي أول ما الورشة تسجل سعر المتر
      // الوسم بيقول كمان لو التكلفة نفسها ناقصة (أسعار شراء مش مسجلة): السعر التقديري
      // مبني على مجموع اللي مسجل بس، فلازم يبان مش يتقدم كأنه رقم مقفول.
      // الوسم يظهر بس لما سعر بند فعلاً اتحسب من التكلفة + الهامش. أمر مكتوب له سعر متر
      // (أمر الشغل/العميل/النوع) مكانه مش تقديري، حتى لو سعر الورشة العام مش متسجل.
      estimated: autoPrice && !ctxApproved && workshopPriceMissing && priceLines.some((l) => l.source === 'التكلفة + الهامش')
        ? { pct: r2(marginPct), amount: r2(marginAmount), costKnown: costMissing.length === 0, costMissing: costMissing.length }
        : null,
      belowCost: grandSale == null ? null : grandSale < totalCost,
      marginAmount: grandSale == null ? null : r2(grandSale - totalCost),
      marginPctOfSale: grandSale ? r2(((grandSale - totalCost) / grandSale) * 100) : 0,
      markupPctOnCost: totalCost && grandSale != null ? r2(((grandSale - totalCost) / totalCost) * 100) : 0
    },
    perM2: billableM2 ? { cost: r2(coreCost / billableM2), sale: r2(pricePerM2) } : null,
    detail: {
      profiles: profilesCost, sheets: sheetLines, glass: glassLines, accessories: accLines, designParts: partLines,
      waste: { pct: wastePct, amount: waste, basis: wasteBasis },
      labour: { fabrication: r2(labour.fabrication), install: r2(labour.install), paint: r2(labour.paint) },
      wages: wages.map((w) => ({ name: w.workerName || w.name || 'صنايعي', amount: r2(Number(w.amount) || 0), note: w.note || '' }))
    },
    totals: {
      bars: nesting.reduce((a, n) => a + n.barCount, 0),
      wastePct: wastePct, nestWastePct: nestTotals.wastePct, wasteAmount: waste,
      sheets: sheetItems.reduce((a, s) => a + s.sheets, 0),
      glassPanels: glassLines.reduce((a, g) => a + g.qty, 0),
      glassAreaM2: r2(glassLines.reduce((a, g) => a + g.areaM2, 0)),
      glassWeightKg: r2(piecesItems.reduce((a, it) => a + it.glassWeightKg, 0))
    }
  };
}

// ورقة العميل: متر × سعر واحد. مفيش تفصيل خامات ولا مصنعية ولا هامش.
export function customerQuote(items, settings, opts = {}) {
  const q = quote(items, settings, opts);
  const lines = q.items.map((it, i) => ({
    name: it.name,
    size: `${it.widthCm} × ${it.heightCm}`,
    areaM2: it.billableM2,
    pricePerM2: q.price.lines[i].pricePerM2,
    total: q.price.lines[i].total
  }));
  // المصاريف الإضافية بتظهر للعميل كسطر لوحده، وبسعرها اللي بيدفعه (مش التكلفة)
  const extraLines = (q.extras.lines || [])
    .filter((l) => l.chargedTo === 'customer' && l.sale > 0)
    .map((l) => ({
      name: l.name, qty: l.qty, unit: l.unit,
      amount: l.sale, note: l.note,
      unitAmount: l.qty ? r2(l.sale / l.qty) : l.sale
    }));
  const itemsTotal = lines.reduce((a, l) => a + l.total, 0);
  const extrasTotal = extraLines.reduce((a, l) => a + l.amount, 0);
  const total = r2(itemsTotal + extrasTotal);
  const deposit = opts.deposit ? r2(opts.deposit) : null;
  return {
    title: 'مقايسة', workshop: settings.workshop.name, lines,
    extras: extraLines, itemsTotal: r2(itemsTotal), extrasTotal: r2(extrasTotal),
    areaM2: r2(q.billableM2), pricePerM2: q.price.perM2, suggested: q.price.suggested,
    total, deposit,
    remaining: deposit == null ? null : r2(total - deposit)
  };
}
