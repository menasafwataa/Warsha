import { isApplianceGap } from './designparts.js';
// تقرير المواد الخام: اللي الورشة بتاخده معاها وتشتري بيه وتقص عليه.
//
// تقرير النماذج: كل وحدة لوحدها — الكمية والعرض والارتفاع، وبعدين لكل قطاع:
// الكود، والرسم، وكل قطعة بعددها وطولها وطريقة تقطيعها وعدد الأعواد.
// تقرير المشروع: نفس الحاجات مجمّعة على كل الوحدات.
//
// مفيش سعر بيتخترع هنا: اللي مش متسجل بيطلع «مش متسجل» وبيتقال في آخر التقرير.

import { buildAny } from './cost.js';
import { marbleMetres, marblePrice, marbleKeyOf, marbleTakeoff } from './marble.js';
import { nest, nestMixed, totalWaste } from './nesting.js';
import { cutLengthMm } from './miter.js';
import { profileWidth, profileBar, profileCost, profileLabel, materialName, weightPerM, num } from './profiles.js';
import { consumedMm } from './nesting.js';
import { isShaped, adjustPiecesForShape, shapeAreaCm2, glassScaleOf } from './shapeadjust.js';

const r2 = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;

export const ROLE_NAMES = {
  frame: 'حلق', sash: 'درفة', sashW: 'درفة عرض', sashV: 'قائم درفة',
  interlock: 'قائم تشابك', kick: 'كعب', screen: 'حلق حماية',
  post: 'قائم', rail: 'قضيب', slat: 'شريحة', panel: 'لوح', pipe: 'ماسورة'
};
export const roleName = (role) => ROLE_NAMES[role] || role;

/** بدل الزاويه على الطرف الواحد: ٩٠ مستقيم، غير كده نصف العرض × tan الزاويه. */
export function angleAllowanceMm(widthMm, angleDeg) {
  const w = num(widthMm);
  const a = num(angleDeg);
  if (!(w > 0) || a == null) return 0;
  if (Math.abs(a - 90) < 0.01) return 0;
  return r2((w / 2) * Math.tan((a * Math.PI) / 180));
}

/** طريقة التقطيع من الزاويه. */
export function cuttingMethod(angleDeg) {
  const a = num(angleDeg);
  if (a == null) return 'قص مستقيم';
  if (Math.abs(a - 90) < 0.01) return 'قص مستقيم';
  if (Math.abs(a - 45) < 0.01) return 'زاوية ٤٥';
  if (Math.abs(a - 22.5) < 0.01) return 'زاوية ٢٢٫٥';
  if (Math.abs(a - 135) < 0.01) return 'زاوية ١٣٥';
  return `زاوية ${a}`;
}

const angleKey = (a) => (num(a) == null ? 90 : num(a));

function methodOf(list) {
  const set = new Set(list.map((p) => angleKey(p.angleDeg)));
  if (set.size === 1) return cuttingMethod([...set][0]);
  const names = [...set].sort((a, b) => b - a).map((a) => (a === 90 ? 'مستقيم' : `${a}°`));
  return names.join(' + ');
}

/**
 * التقرير كامل من مسودة أمر شغل + إعدادات الورشة (الخامة متطبقة بالفعل).
 * @returns {{units:Array, groups:Array, glass:Array, accessories:Array, totals:Object, warnings:Array, missing:Array}}
 */
/**
 * وزن الوحدة بالكيلوجرام: طول كل قطعة × وزن المتر بتاع قطاعها + وزن الزجاج.
 * لو وزن متر أي قطاع مش مسجل، بيرجع null (مش محسوب) — الوزن الناقص أخطر من «مش معروف».
 */
export function unitWeightKg({ groups = [], glassPanels = [], count = 1 } = {}, settings = {}) {
  const profiles = settings.profiles || [];
  const byId = new Map(profiles.map((p) => [p.id, p]));
  const systems = settings.profileSystems || {};
  let kg = 0;
  let unknown = false;
  for (const g of groups) {
    const prof = byId.get(g.psId) || systems[g.psId] || {};
    for (const p of g.pieces || []) {
      const kgm = weightPerM(prof, p.role || g.role);
      if (kgm == null) { unknown = true; continue; }
      kg += ((p.cutMm || p.netMm || 0) / 1000) * (p.count || 1) * kgm;
    }
  }
  for (const gp of glassPanels) {
    const th = num(((settings.glass || {})[gp.glassKey] || {}).thicknessMm, 0);
    if (!(th > 0)) { if (gp.count) unknown = true; continue; }
    kg += ((num(gp.wCm) * num(gp.hCm)) / 10000) * (gp.count || 1) * th * 2.5;
  }
  const n = Math.max(1, Math.round(num(count, 1)));
  return unknown ? null : r2(kg * n);
}

export function materialsReport(draft = {}, settings = {}) {
  const unitsIn = (draft.units || []).filter((u) => Number(u.widthCm) > 0 && Number(u.heightCm) > 0);
  const warnings = [];
  const missing = new Set();
  const units = [];
  const groupMap = new Map();
  const glassMap = new Map();
  const accMap = new Map();

  for (const u of unitsIn) {
    if (isApplianceGap(u)) continue;
    const input = {
      system: u.system, widthCm: Number(u.widthCm), heightCm: Number(u.heightCm),
      count: Number(u.count) || 1, color: u.color || 'أبيض', glass: u.glass || 'سنجل 6',
      profileSystem: u.profileSystem, leaves: u.leaves != null ? Number(u.leaves) : undefined,
      sashes: u.sashes != null ? Math.max(1, Number(u.sashes) || 1) : undefined,
      material: u.material
    };
    let built;
    try {
      built = buildAny(input, settings);
    } catch (e) {
      warnings.push(`${u.name || u.system}: ${e.message}`);
      continue;
    }
    // الشكل غير المستطيل: مساحة الحصر بمساحة الشكل، وقطع القوس بأطواله المفرودة
    let shapeNotes = [];
    let glassScale = 1;
    if (built.kind === 'pieces' && isShaped(u)) {
      const count = Number(u.count) || 1;
      built.areaM2 = r2((shapeAreaCm2(u) / 10000) * count);
      glassScale = glassScaleOf(u);
      const adj = adjustPiecesForShape(built.pieces || [], u);
      built.pieces = adj.pieces;
      shapeNotes = adj.notes;
    }
    if (built.kind !== 'pieces') {
      // شغل ألواح (سقف معلق، جبسون، تندة...): ليه تقرير ألواح مش تقرير قطاعات
      // الإكسسوار (شبك، سلك تعليق، زاوية...) بيتجمع مع باقي الإكسسوار في نفس التقرير،
      // وسعر اللوح بيتحسب من سعر المادة. قبل كده كانوا بيتحسبوا في المحرك وبيضيعوا هنا،
      // فتكلفة المواد كانت تطلع صفر والأمر ملوش تكلفة مستهلكات.
      for (const a of built.accessories || []) accMap.set(a.key, (accMap.get(a.key) || 0) + (Number(a.qty) || 0));
      const matDef = (settings.sheetMaterials || {})[built.materialKey] || {};
      const sheetArea = (Number(matDef.sheetWCm) * Number(matDef.sheetHCm)) / 10000;
      const perSheet = matDef.pricePerSheet != null ? Number(matDef.pricePerSheet)
        : (Number(matDef.pricePerM2) > 0 && sheetArea > 0 ? Number(matDef.pricePerM2) * sheetArea : null);
      const sheetCost = perSheet != null && perSheet > 0 ? r2(perSheet * (built.sheets || 0)) : null;
      if (sheetCost == null) missing.add(`${built.materialName || 'اللوح'}: سعر اللوح مش متسجل`);
      const accOfUnit = (built.accessories || []).map((a) => {
        const def = (settings.accessories || {})[a.key] || { name: a.key, unit: 'قطعة' };
        const q = def.unit === 'قطعة' ? Math.ceil(Number(a.qty) || 0) : r2(Number(a.qty) || 0);
        const price = num(def.price);
        return { key: a.key, name: def.name || a.key, unit: def.unit || 'قطعة', qty: q, price, cost: price > 0 ? r2(q * price) : null };
      });
      units.push({
        id: u.id, name: built.name, size: `${u.widthCm} × ${u.heightCm}`, count: Number(u.count) || 1,
        areaM2: r2(built.netAreaM2 || built.areaM2 || 0), kind: 'sheets', groups: [],
        sheets: {
          material: built.materialName, sheets: built.sheets, wastePct: built.wastePct,
          nestWastePct: built.nestWastePct, plan: built.sheetPlan || null,
          pricePerSheet: perSheet, cost: sheetCost, accessories: accOfUnit
        }
      });
      continue;
    }

    const psId = built.profileSystem.id;
    const color = built.color || '';
    const ps = (settings.profileSystems || {})[psId] || {};
    const bar = profileBar(settings, ps);
    const unitGroups = [];
    // كل أجزاء نفس القطاع واللون بتتقص من نفس العود: الحلق والدرفة والتشابك
    // مش كل واحد عود لوحده. القطاع بكود مختلف عود لوحده.
    const perSys = new Map();
    const sysKeyOf = (role) => `${ps.code ? 'c:' + ps.code : 'p:' + psId}|${color}`;

    for (const p of built.pieces) {
      const angle = angleKey(p.angle);
      const w = profileWidth(ps, p.role);
      // نفس طول القص اللي في قايمة القص (بدل الزاويه + سماحية القص) عشان الأرقام تتفق
      const cutMm = cutLengthMm(settings, p.lengthMm, w, angle);
      const allow = r2(cutMm - p.lengthMm);
      const key = sysKeyOf(p.role);
      if (!perSys.has(key)) perSys.set(key, []);
      perSys.get(key).push({ role: p.role, netMm: r2(p.lengthMm), cutMm, angleDeg: angle, allowanceMm: allow, count: p.count });
    }

    let unitBars = 0;
    for (const [sysKey, pieces] of perSys) {
      let res;
      try {
        res = nest(pieces.map((p) => ({ lengthMm: p.cutMm, count: p.count })), bar);
      } catch (e) {
        warnings.push(`${built.name} — ${roleName(pieces[0].role)}: ${e.message}`);
        res = { barCount: 0, wastePct: 0, offcutsMm: [], reusableMm: 0 };
      }
      unitBars += res.barCount;
      const roles = [...new Set(pieces.map((p) => p.role))];
      const row = {
        psId, psName: ps.name || psId, code: ps.code || '', color, role: roles[0], roles,
        roleName: roles.map(roleName).join(' + '),
        pieces: pieces.map((p) => ({ ...p, method: cuttingMethod(p.angleDeg) })),
        count: pieces.reduce((a, p) => a + p.count, 0),
        bars: res.barCount, barLengthMm: bar.lengthMm,
        wastePct: res.wastePct, offcutsMm: res.offcutsMm,
        method: methodOf(pieces),
        oversize: pieces.filter((p) => p.cutMm > bar.lengthMm - bar.endTrimMm).length
      };
      unitGroups.push(row);

      const gk = sysKey;
      if (!groupMap.has(gk)) {
        groupMap.set(gk, {
          psId, psName: ps.name || psId, code: ps.code || '', color, label: profileLabel(ps),
          material: ps.material || 'aluminium', materialName: materialName(ps.material || 'aluminium'),
          barLengthMm: bar.lengthMm, bundleBars: num(ps.bundleBars), pricePerKg: num(ps.pricePerKg),
          pricePerM: num(ps.pricePerM), weightPerM: num(ps.weightPerM), weights: ps.weights || {},
          widthMm: num(ps.widthMm), visual: ps.visual || {}, role: roles[0], roles: [], roleMm: {},
          roleName: '', pieces: [], angles: []
        });
      }
      const g = groupMap.get(gk);
      for (const r of roles) if (!g.roles.includes(r)) g.roles.push(r);
      for (const p of pieces) {
        g.roleMm[p.role] = (g.roleMm[p.role] || 0) + (p.cutMm || 0) * (p.count || 1);
        const found = g.pieces.find((x) => x.netMm === p.netMm && x.angleDeg === p.angleDeg && x.role === p.role);
        if (found) found.count += p.count;
        else g.pieces.push({ ...p, count: p.count });
      }
      g.roleName = g.roles.map(roleName).join(' + ');
    }

    // المقبض بالسنتيمتر: أي قطاع دوره مقبض/بروفيل مدمج بيتجمع طوله لكل وحدة
    const handleCm = (() => {
      let mm = 0;
      for (const g of unitGroups) {
        if (!/handle|profile|مقبض/i.test(`${g.role} ${g.roleName || ''}`)) continue;
        for (const p of g.pieces) mm += (p.cutMm || p.netMm || 0) * p.count;
      }
      return mm > 0 ? r2(mm / 10) : null;
    })();
    const unitWeight = unitWeightKg({ groups: unitGroups, glassPanels: built.glassPanels || [], count: built.count }, settings);
    const weightUnknown = unitWeight == null;
    units.push({
      id: u.id, name: built.name, size: `${built.widthCm} × ${built.heightCm}`, count: built.count,
      areaM2: r2(built.areaM2), kind: 'pieces', bars: unitBars,
      weightKg: unitWeight, weightUnknown, handleCm,
      groups: unitGroups.map((g) => ({
        psId: g.psId, psName: g.psName, code: g.code, color: g.color, role: g.role, roleName: g.roleName,
        method: g.method, count: g.count, bars: g.bars, barLengthMm: g.barLengthMm,
        pieces: g.pieces, oversize: g.oversize
      })),
      glass: (built.glassPanels || []).map((g) => ({ wCm: g.wCm, hCm: g.hCm, count: g.count, glassKey: g.glassKey })),
      shapeNotes: shapeNotes.length ? shapeNotes : undefined,
      accessories: (built.accessories || []).map((a) => ({ key: a.key, qty: a.qty })),
      warnings: built.warnings || []
    });
    for (const w of built.warnings || []) warnings.push(`${built.name}: ${w}`);

    // سُمك الزجاج لكل حويز: لو الوحدة ليها أنواع زجاج لكل حويز، كل لوح بيتنسب لحويزه
    const sashGlass = Array.isArray(u.glassBySash) && u.glassBySash.length ? u.glassBySash : null;
    const sashN = Math.max(1, Math.min(8, Number(u.sashes) || 1));
    const panels = built.glassPanels || [];
    for (let pi = 0; pi < panels.length; pi++) {
      const g0 = panels[pi];
      const g = sashGlass && sashN > 1
        ? { ...g0, glassKey: sashGlass[Math.min(sashN - 1, Math.floor((pi * sashN) / Math.max(1, panels.length)))] || g0.glassKey }
        : g0;
      const sc = glassScale || 1;
      const k = `${g.glassKey}|${g.wCm}x${g.hCm}|${sc}`;
      if (!glassMap.has(k)) glassMap.set(k, { ...g, qty: 0, areaScale: sc });
      glassMap.get(k).qty += g.count;
    }
    for (const a of built.accessories || []) {
      accMap.set(a.key, (accMap.get(a.key) || 0) + a.qty);
    }
  }

  // تجميع المشروع: كل قطاع (بكوده) + لون لوحده — أجزاء نفس القطاع بتتقص من نفس
  // العود. القطاع بكود مختلف عود لوحده، والتكلفة بتتقسم على الأجزاء بوزن كل جزء.
  const groups = [];
  for (const g of groupMap.values()) {
    let res;
    try {
      const barBase = {
        lengthMm: g.barLengthMm,
        kerfMm: num((settings.bar || {}).kerfMm) != null ? num(settings.bar.kerfMm) : 4,
        endTrimMm: num((settings.bar || {}).endTrimMm) != null ? num(settings.bar.endTrimMm) : 10,
        minOffcutMm: num((settings.bar || {}).minOffcutMm) != null ? num(settings.bar.minOffcutMm) : 300
      };
      const cutCfg = settings.cut || {};
      const extraBars = (cutCfg.tryShortBar === false ? [] : [num(cutCfg.shortBarMm, 3000)])
        .map((n) => Number(n)).filter((n) => n > 0 && n < barBase.lengthMm);
      const piecesForNest = g.pieces.map((p) => ({ lengthMm: p.cutMm, count: p.count, angleDeg: p.angleDeg, netMm: p.netMm, role: p.role || g.role }));
      // عود ٣ متر كمان: المحرك بيجرّب الطولين وياخد أقل خامة مشتراة (نفس التكلفة أقل أمتار)
      res = extraBars.length
        ? nestMixed(piecesForNest, barBase, [barBase.lengthMm, ...extraBars])
        : nest(piecesForNest, barBase);
    } catch (e) {
      warnings.push(`${g.label} — ${g.roleName}: ${e.message}`);
      res = { barCount: 0, wastePct: 0, wasteMm: 0, usedMm: 0, cutMm: 0, reusableMm: 0, offcutsMm: [], plans: [] };
    }
    const roleBars = res.barCount;
    const meters = r2((roleBars * g.barLengthMm) / 1000);
    // التكلفة على الأمر = المستهلك + الهالك غير القابل للاستخدام (مش الأعواد الكاملة)
    const cm = consumedMm(res);
    const chargeMeters = cm.chargeMm / 1000;
    // العود الواحد فيه أجزاء مختلفة، وكل جزء له وزن/متر — فالتكلفة بتتقسم على
    // الأجزاء بنسبة أمتار كل جزء. غير كده الجزء الأول ياخد وزن التاني.
    const roles = (g.roles && g.roles.length) ? g.roles : [g.role];
    const totalRoleMm = roles.reduce((a, r) => a + (Number(g.roleMm && g.roleMm[r]) || 0), 0);
    let cost = { cost: 0, kg: null, missing: [] };
    for (const r of roles) {
      const share = totalRoleMm > 0 ? (Number(g.roleMm[r]) || 0) / totalRoleMm : 1 / roles.length;
      const pc = profileCost(g, r, chargeMeters * share);
      for (const m of pc.missing) missing.add(`${g.label}: ${m}`);
      if (pc.cost == null) cost.cost = null;
      else if (cost.cost != null) cost.cost += pc.cost;
      if (pc.kg != null) cost.kg = (cost.kg || 0) + pc.kg;
    }
    const packs = g.bundleBars > 0 ? Math.ceil(res.barCount / g.bundleBars) : null;
    groups.push({
      psId: g.psId, psName: g.psName, code: g.code, label: g.label, color: g.color || '',
      material: g.material, materialName: g.materialName,
      profileSystem: g.psId,
      role: g.role, roles, roleName: g.roleName,
      barLengthMm: g.barLengthMm, bundleBars: g.bundleBars, packs,
      visual: g.visual, widthMm: g.widthMm,
      pieces: g.pieces.map((p) => ({ ...p, method: cuttingMethod(p.angleDeg) })),
      count: g.pieces.reduce((a, p) => a + p.count, 0),
      bars: roleBars, meters, kg: cost.kg, cost: cost.cost,
      chargeMeters: r2(chargeMeters), scrapMm: r2(cm.scrapMm), usedMeters: r2(cm.cutMm / 1000),
      // الهالك المعروض = القطع اللي مش بتنفعش، مش «العود الكامل ناقص المقصوص»
      wastePct: res.scrapPct != null ? res.scrapPct : res.wastePct, reusableMm: r2(res.reusableMm || 0),
      wasteMm: r2(res.wasteMm || 0), usedMm: r2(res.usedMm || 0), cutMm: r2(res.cutMm || 0),
      plans: res.plans || [],
      method: methodOf(g.pieces),
      oversize: g.pieces.filter((p) => p.cutMm > g.barLengthMm - 10).length,
      pricePerM: g.pricePerM, pricePerKg: g.pricePerKg
    });
  }
  groups.sort((a, b) => String(a.label).localeCompare(String(b.label), 'ar')
    || a.roleName.localeCompare(b.roleName, 'ar')
    || String(a.color || '').localeCompare(String(b.color || ''), 'ar'));

  // الزجاج والإكسسوار
  const glass = [...glassMap.values()].map((g) => {
    const def = (settings.glass || {})[g.glassKey] || {};
    const areaM2 = r2((g.wCm * g.hCm / 10000) * g.qty * (g.areaScale || 1));
    const price = num(def.pricePerM2);
    if (!(price > 0)) missing.add(`${def.name || g.glassKey}: سعر المتر مش متسجل`);
    return {
      key: g.glassKey, name: def.name || g.glassKey, wCm: g.wCm, hCm: g.hCm, qty: g.qty,
      areaM2, pricePerM2: price, cost: price > 0 ? r2(areaM2 * price) : null
    };
  }).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

  const accessories = [...accMap.entries()].map(([key, qty]) => {
    const def = (settings.accessories || {})[key] || { name: key, unit: 'قطعة' };
    const q = def.unit === 'قطعة' ? Math.ceil(qty) : r2(qty);
    const price = num(def.price);
    if (!(price > 0)) missing.add(`${def.name}: السعر مش متسجل`);
    return { key, name: def.name || key, unit: def.unit || 'قطعة', qty: q, price, cost: price > 0 ? r2(q * price) : null };
  }).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));

  // الرخامة: أمتار × سعر المتر المسجّل لنوعها. من غير سعر = «مش متسجل»، مش صفر.
  // حصر الرخامة: السطح + الظهر (لو مفعّل) + فتحات الحوض والبوتاجاز — كله بيتحسب
  const marbleTake = marbleTakeoff(unitsIn, { ...settings, systems: settings.systems || {} });
  const marbleM = marbleTake.totalM;
  const marbleTypeKey = (() => {
    const raw = (draft.design && draft.design.room && draft.design.room.finish && draft.design.room.finish.marble) || draft.marble || '';
    if (!raw) return '';
    const list = Object.values((settings || {}).marble || {});
    const byKey = (settings || {}).marble && (settings || {}).marble[raw] ? raw : '';
    if (byKey) return byKey;
    const byName = Object.entries((settings || {}).marble || {}).find(([, m]) => String((m && m.name) || '').trim() === String(raw).trim());
    return byName ? byName[0] : marbleKeyOf(raw) && (settings || {}).marble ? (marbleKeyOf(raw) in ((settings || {}).marble || {}) ? marbleKeyOf(raw) : '') : '';
  })();
  const marble = [];
  if (marbleM > 0) {
    const pricePerM = marbleTypeKey ? marblePrice(settings, marbleTypeKey) : null;
    const name = marbleTypeKey ? String(((settings.marble || {})[marbleTypeKey] || {}).name || marbleTypeKey) : '';
    if (!marbleTypeKey) missing.add('نوع الرخامة مش متسجل');
    else if (pricePerM == null) missing.add(`${name}: سعر متر الرخامة مش متسجل`);
    marble.push({ key: marbleTypeKey, name: name || 'رخامة', metres: marbleM, pricePerM, cost: pricePerM != null ? r2(marbleM * pricePerM) : null });
  }

  const bars = groups.reduce((a, g) => a + g.bars, 0);
  const waste = totalWaste(groups.map((g) => ({
    wasteMm: g.wasteMm, usedMm: g.usedMm, cutMm: g.cutMm, reusableMm: g.reusableMm, barCount: g.bars
  })));
  const kg = groups.reduce((a, g) => a + (g.kg || 0), 0);
  const costKnown = groups.every((g) => g.cost != null);
  const totals = {
    units: units.length,
    pieces: groups.reduce((a, g) => a + g.count, 0),
    bars,
    wastePct: waste.wastePct, wasteMm: waste.wasteMm, reusableMm: waste.reusableMm,
    sheets: units.reduce((a, u) => a + (u.kind === 'sheets' ? (u.sheets.sheets || 0) : 0), 0),
    meters: r2(groups.reduce((a, g) => a + g.meters, 0)),
    kg: r2(kg),
    profilesCost: costKnown ? r2(groups.reduce((a, g) => a + g.cost, 0)) : null,
    glassCost: glass.every((g) => g.cost != null) ? r2(glass.reduce((a, g) => a + (g.cost || 0), 0)) : null,
    accessoriesCost: accessories.every((g) => g.cost != null) ? r2(accessories.reduce((a, g) => a + (g.cost || 0), 0)) : null,
    sheetsCost: units.every((u) => u.kind !== 'sheets' || u.sheets.cost != null)
      ? r2(units.reduce((a, u) => a + (u.kind === 'sheets' ? (u.sheets.cost || 0) : 0), 0)) : null,
    glassAreaM2: r2(glass.reduce((a, g) => a + g.areaM2, 0)),
    marbleMetres: marbleM,
    marbleTopM: marbleTake.topM,
    marbleSplashM: marbleTake.splashM,
    marbleCutouts: marbleTake.cutoutCount,
    marbleSpec: marbleTake.spec,
    marbleCost: marble.length ? (marble.every((m) => m.cost != null) ? r2(marble.reduce((a, m) => a + (m.cost || 0), 0)) : null) : 0
  };
  totals.materialsCost = (totals.profilesCost != null && totals.glassCost != null && totals.accessoriesCost != null && totals.marbleCost != null && totals.sheetsCost != null)
    ? r2(totals.profilesCost + totals.glassCost + totals.accessoriesCost + totals.marbleCost + totals.sheetsCost) : null;

  const barGroups = groups.map((g) => ({
    group: `${g.psName} · ${g.roleName}${g.color ? ' · ' + g.color : ''}`,
    psId: g.psId, role: g.role, color: g.color, barLengthMm: g.barLengthMm,
    barCount: g.bars, plans: g.plans, wastePct: g.wastePct, wasteMm: g.wasteMm,
    usedMm: g.usedMm, cutMm: g.cutMm, reusableMm: g.reusableMm
  }));
  totals.bars = barGroups.reduce((a, b) => a + (b.barCount || 0), 0);
  return { units, groups, barGroups, glass, accessories, marble, totals, warnings: [...new Set(warnings)], missing: [...missing] };
}

// ===== تصدير Excel: نفس التقرير على ورقتين =====
const HEAD = (title) => [title];

/** صفوف ورقة «النماذج»: كل وحدة، وبعدين قطاعاتها. */
export function modelsRows(report) {
  const rows = [];
  rows.push(['تقرير المواد الخام للنماذج']);
  rows.push(['الوحدة', 'المقاس (سم)', 'الكمية', 'المساحة م²', 'القطاع', 'الكود', 'الجزء', 'العدد', 'الطول مم', 'القص مم', 'طريقة التقطيع', 'الأعواد', 'طول العود مم']);
  for (const u of report.units) {
    if (u.kind === 'sheets') {
      rows.push([u.name, u.size, u.count, u.areaM2, u.sheets.material, '', 'ألواح', u.sheets.sheets, '', '', 'قص ألواح', '', '']);
      continue;
    }
    if (!u.groups.length) rows.push([u.name, u.size, u.count, u.areaM2]);
    u.groups.forEach((g, gi) => {
      g.pieces.forEach((p, pi) => {
        rows.push([
          gi === 0 && pi === 0 ? u.name : '', gi === 0 && pi === 0 ? u.size : '',
          gi === 0 && pi === 0 ? u.count : '', gi === 0 && pi === 0 ? u.areaM2 : '',
          pi === 0 ? g.psName : '', pi === 0 ? g.code : '', g.roleName,
          p.count, p.netMm, p.cutMm, p.method,
          pi === 0 ? g.bars : '', pi === 0 ? g.barLengthMm : ''
        ]);
      });
    });
  }
  return rows;
}

/** صفوف ورقة «المشروع»: كل قطاع وجزء مجمّع. */
export function projectRows(report) {
  const rows = [];
  rows.push(['تقرير المواد الخام للمشروع']);
  rows.push(['القطاع', 'الكود', 'الخامة', 'الجزء', 'العدد', 'الطول مم', 'القص مم', 'طريقة التقطيع', 'الأعواد', 'طول العود مم', 'الأمتار', 'الكيلو', 'الحزمة', 'التكلفة']);
  for (const g of report.groups) {
    g.pieces.forEach((p, i) => {
      rows.push([
        i === 0 ? g.psName : '', i === 0 ? g.code : '', i === 0 ? g.materialName : '', g.roleName,
        p.count, p.netMm, p.cutMm, p.method,
        i === 0 ? g.bars : '', i === 0 ? g.barLengthMm : '',
        i === 0 ? g.meters : '', i === 0 ? g.kg : '',
        i === 0 ? (g.packs != null ? g.packs : 'مش متسجل') : '',
        i === 0 ? (g.cost != null ? g.cost : 'مش متسجل') : ''
      ]);
    });
  }
  rows.push([]);
  rows.push(['الإجمالي', '', '', '', report.totals.pieces, '', '', '', report.totals.bars, '', report.totals.meters, report.totals.kg]);
  rows.push(['تكلفة القطاعات', report.totals.profilesCost != null ? report.totals.profilesCost : 'مش متسجل']);
  rows.push(['تكلفة الزجاج', report.totals.glassCost != null ? report.totals.glassCost : 'مش متسجل']);
  rows.push(['تكلفة الإكسسوار', report.totals.accessoriesCost != null ? report.totals.accessoriesCost : 'مش متسجل']);
  if (report.glass.length) {
    rows.push([]);
    rows.push(['الزجاج', 'العرض سم', 'الارتفاع سم', 'العدد', 'المساحة م²', 'سعر المتر', 'التكلفة']);
    for (const g of report.glass) rows.push([g.name, g.wCm, g.hCm, g.qty, g.areaM2, g.pricePerM2 != null ? g.pricePerM2 : 'مش متسجل', g.cost != null ? g.cost : 'مش متسجل']);
  }
  if (report.accessories.length) {
    rows.push([]);
    rows.push(['الإكسسوار', 'الوحدة', 'العدد', 'السعر', 'التكلفة']);
    for (const a of report.accessories) rows.push([a.name, a.unit, a.qty, a.price != null ? a.price : 'مش متسجل', a.cost != null ? a.cost : 'مش متسجل']);
  }
  if (report.missing.length) {
    rows.push([]);
    rows.push(HEAD('ناقص أسعار — سجّلها عشان التكلفة تطلع'));
    for (const m of report.missing) rows.push([m]);
  }
  return rows;
}

/** أوراق Excel جاهزة للتقرير. */
export function reportSheets(report) {
  return [
    { name: 'النماذج', rows: modelsRows(report) },
    { name: 'المشروع', rows: projectRows(report) }
  ];
}
