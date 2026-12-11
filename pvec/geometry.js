// محرك عام: بيقرا نوع الشغل من الإعدادات ويطلع قائمة القص والزجاج.
// مفيش أنواع مثبتة في الكود — أي نوع (درابزين، ساتر، كلادينج...) بيتوصف في settings.systems.
// كل الحساب داخليًا بالمليمتر، والمدخلات والمخرجات بالسنتيمتر زي ما الصنايعي بيقيس.

export const MM_PER_CM = 10;
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const toMm = (v) => Math.round(v * MM_PER_CM);

function num(v, label) {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  if (!Number.isFinite(n)) throw new Error(`${label}: لازم رقم`);
  return n;
}

// القيمة = (الأساس + الزيادة قبل القسمة + الإزاحة + نقاط التشابك × التداخل) ÷ القاسم + زيادة لكل درفة
// preAdd: زيادة بتتضاف على العرض قبل ما يتقسم (زي «ضرفتين داخل ضرفتين: + ٥ مم على العرض قبل القسمة»)
export function evalLen(spec, vars, leaves) {
  if (typeof spec === 'number') return spec;
  const base = vars[spec.base];
  if (!Number.isFinite(base)) throw new Error(`أساس غير معروف: ${spec.base}`);
  const joints = Math.max(0, leaves - 1);
  const div = spec.div === 'leaves' ? leaves : (spec.div || 1);
  return (base + (spec.preAdd || 0) + (spec.offset || 0) + joints * (spec.perJoint || 0)) / div
    + (leaves > 1 ? (spec.addPerLeaf || 0) : 0);
}

export function pickProfileSystem(input, settings) {
  const byType = (settings.defaultProfileSystemByType || {})[input.system];
  const id = input.profileSystem || byType || settings.defaultProfileSystem;
  const ps = (settings.profileSystems || {})[id];
  if (!ps) throw new Error(`قطاع غير معروف: ${id}`);
  return { id, ...ps };
}

// تخصيمات القطاع للنوع ده: بتتدمج على وصف النوع. لو مفيش، النوع نفسه هو المرجع.
export function rulesFor(typeDef, ps, type, leaves) {
  const set = (ps.rules || {})[type];
  const key = String(leaves);
  const own = set && (set[key] || set.n);
  const base = typeDef.leaves || {};
  if (!own) return { rules: base, fallback: ps.id !== 'ref' };
  const merged = { ...base };
  for (const k of ['sashW', 'sashH']) if (own[k]) merged[k] = own[k];
  if (own.glassW || own.glassH) {
    merged.glass = { ...(base.glass || {}) };
    if (own.glassW) merged.glass.w = own.glassW;
    if (own.glassH) merged.glass.h = own.glassH;
  }
  return { rules: merged, fallback: false, estimated: !!(own.glassW && own.glassW.estimated) };
}

export function hingesFor(sashHeightCm) {
  if (sashHeightCm <= 120) return 2;
  if (sashHeightCm <= 180) return 3;
  return 4;
}

export function buildItem(input, settings) {
  const S = settings;
  // توافق قديم: system: 'part' مع part: 'ضلفة' أو 'حلق'
  let type = input.system;
  if (type === 'part') type = input.part === 'حلق' ? 'frame_part' : 'leaf_part';
  const def = (S.systems || {})[type];
  if (!def) throw new Error(`نوع شغل غير معروف: ${type}`);

  const ps = pickProfileSystem({ ...input, system: type }, S);
  const offType = ps.suits && !ps.suits.includes(type === 'leaf_part' || type === 'frame_part' ? 'casement' : type);

  const W = num(input.widthCm, 'العرض');
  const H = num(input.heightCm, 'الارتفاع');
  if (W <= 0 || H <= 0) throw new Error('العرض والارتفاع لازم يكونوا أكبر من صفر');
  if (W < 20 || H < 20) throw new Error('مقاس أقل من ٢٠ سم — راجع المقاس');

  const leavesInput = def.leavesCount != null ? def.leavesCount : (input.leaves == null ? 1 : num(input.leaves, 'عدد الدرف'));
  const leaves = num(leavesInput, 'عدد الدرف');
  const count = input.count == null ? 1 : num(input.count, 'العدد');
  if (!Number.isInteger(count) || count < 1) throw new Error('العدد لازم رقم صحيح ١ أو أكثر');
  if (!Number.isInteger(leaves) || leaves < 1) throw new Error('عدد الدرف لازم رقم صحيح ١ أو أكثر');
  if (leaves > 6) throw new Error('عدد درف أكبر من ٦ — راجع التقسيم');

  const color = input.color || 'أبيض';
  const glassKey = input.glass || 'سنجل 6';
  if (!(S.glass || {})[glassKey]) throw new Error(`نوع زجاج غير معروف: ${glassKey}`);

  const pieces = [];
  const glassPanels = [];
  const acc = [];
  const leavesOut = [];
  const warnings = [];
  const vars = { W, H, joints: leaves - 1 };

  if (offType) warnings.push(`القطاع ${ps.name} مش متعارف عليه في ${def.name} — راجع الاستخدام قبل التنفيذ`);

  const addPiece = (role, lengthCm, count = 1, angle = 45) => {
    if (count <= 0) return;
    const w = (ps.weights || {});
    if (w[role] == null && w.sash == null) throw new Error(`القطاع ${ps.name} مالوش وزن للجزء: ${role}`);
    if (!(lengthCm > 0)) throw new Error(`طول قطعة غير صحيح (${role})`);
    pieces.push({ role, lengthMm: toMm(lengthCm), count, angle });
  };
  const addGlass = (wCm, hCm, count = 1, key = glassKey) => {
    if (count <= 0) return;
    if (!(wCm > 0) || !(hCm > 0)) throw new Error('مقاس زجاج غير صحيح');
    glassPanels.push({ wCm: r1(wCm), hCm: r1(hCm), count, glassKey: key });
  };
  const addAcc = (key, qty) => {
    if (qty <= 0) return;
    if (!(S.accessories || {})[key]) throw new Error(`إكسسوار غير معروف: ${key}`);
    acc.push({ key, qty });
  };
  const accQty = (qty, sashH) => (qty === 'hinges' ? hingesFor(sashH) : num(qty, 'كمية إكسسوار'));

  // ١) الحلق
  const frame = def.frame;
  if (frame && frame.sides !== 'none') {
    const role = frame.role || 'frame';
    const angle = frame.angle == null ? 45 : frame.angle;
    if (frame.sides === 'all') {
      addPiece(role, W, 2, angle);
      addPiece(role, H, 2, angle);
    } else if (frame.sides === 'top') {
      addPiece(role, H, 2, angle);
      addPiece(role, W, 1, angle);
    } else {
      throw new Error(`نوع الحلق غير معروف: ${frame.sides}`);
    }
  }

  // ١ب) قطع ثابتة في الوحدة (زي قضيب الدرابزين الأفقي)
  for (const pc of def.pieces || []) {
    const len = evalLen({ base: pc.from, offset: pc.offset || 0 }, vars, 1);
    addPiece(pc.role, len, pc.count == null ? 1 : pc.count, pc.angle == null ? 45 : pc.angle);
  }

  // ١ج) قطع متكررة بمسافات (زي القوائم الرأسية في الدرابزين): العدد = الطول ÷ المسافة + ١
  if (def.repeat) {
    const r = def.repeat;
    if (!(r.spacingCm > 0)) throw new Error('مسافة التكرار غير صحيحة');
    const span = evalLen({ base: r.from || 'W', offset: r.offset || 0 }, vars, 1);
    const n = Math.floor(span / r.spacingCm) + 1;
    const len = evalLen({ base: r.lengthFrom || 'H', offset: r.lengthOffset || 0 }, vars, 1);
    addPiece(r.role, len, n, r.angle == null ? 90 : r.angle);
  }

  // ٢) زجاج ثابت في الحلق
  if (def.glass) {
    const gw = evalLen(def.glass.w, vars, leaves);
    const gh = evalLen(def.glass.h, vars, leaves);
    addGlass(gw, gh, def.glass.count == null ? 1 : def.glass.count);
  }

  // ٣) الدرف
  if (def.leaves) {
    const { rules, estimated, fallback } = rulesFor(def, ps, type, leaves);
    const sashW = evalLen(rules.sashW, vars, leaves);
    const sashH = evalLen(rules.sashH, vars, leaves);
    if (sashW <= 0 || sashH <= 0) throw new Error('التخصيم أكبر من المقاس — راجع المقاس أو التخصيم');
    if (sashW < 20) throw new Error('الدرفة أضيق من ٢٠ سم — قلّل عدد الدرف أو راجع المقاس');
    vars.sashW = sashW;
    vars.sashH = sashH;
    if (estimated) warnings.push(`تخصيم الزجاج للقطاع ${ps.name} تقدير مش منشور — راجعه على وحدة عيّنة`);
    if (fallback) warnings.push(`تخصيم ${def.name} لكل قطاع لسه مش متحدد في البرنامج — محسوب بتخصيم النوع العام`);

    for (let i = 0; i < leaves; i++) {
      for (const pc of rules.pieces || []) {
        const len = evalLen({ base: pc.from, offset: pc.offset || 0 }, vars, leaves);
        addPiece(pc.role, len, pc.count == null ? 1 : pc.count, pc.angle == null ? 45 : pc.angle);
      }
      if (rules.glass) {
        addGlass(evalLen(rules.glass.w, vars, leaves), evalLen(rules.glass.h, vars, leaves),
          rules.glass.count == null ? 1 : rules.glass.count);
      }
      for (const a of rules.accessories || []) addAcc(a.key, accQty(a.qty, sashH));
      leavesOut.push({ wCm: r1(sashW), hCm: r1(sashH) });
    }
  }

  // ٤) إكسسوار الوحدة (الشبك واحد لكل وحدة، مش لكل درفة)
  if (def.leaves && def.leaves.screen && input.screen !== false) {
    addAcc(def.leaves.screen.accessory, num(def.leaves.screen.qty || 1, 'شبك'));
  }
  for (const a of def.accessories || []) {
    if (a.when === 'screen' && input.screen === false) continue;
    addAcc(a.key, accQty(a.qty, vars.sashH || H));
  }

  if (!pieces.length && !glassPanels.length) {
    throw new Error(`النوع ${def.name} مش محدد فيه أي قطع ولا زجاج — راجع وصف النوع في الإعدادات`);
  }

  const areaM2 = (W * H) / 10000;
  const glassAreaM2 = glassPanels.reduce((a, g) => a + (g.wCm * g.hCm / 10000) * g.count, 0);
  const glassWeightKg = glassPanels.reduce(
    (a, g) => a + (g.wCm * g.hCm / 10000) * g.count * S.glass[g.glassKey].thicknessMm * 2.5, 0);

  if (glassAreaM2 > areaM2 * 1.05) warnings.push('مساحة الزجاج أكبر من مساحة الفتحة — راجع المقاس');
  if (type === 'door' && leaves === 1 && W > 120) warnings.push('باب أوسع من ١٢٠ سم بدرفة واحدة — الأنسب درفتين');

  const name = def.leaves && leaves > 1 ? `${def.name} ${leaves} درفة` : def.name;

  const mul = (n) => r2(n * count);
  for (const p of pieces) p.count *= count;
  for (const g of glassPanels) g.count *= count;
  for (const a of acc) a.qty *= count;

  return {
    system: type,
    count,
    name,
    color,
    profileSystem: { id: ps.id, name: ps.name, source: ps.source },
    widthCm: r1(W),
    heightCm: r1(H),
    leaves: leavesOut,
    areaM2: mul(areaM2),
    pieces,
    glassPanels,
    glassAreaM2: mul(glassAreaM2),
    glassWeightKg: mul(glassWeightKg),
    accessories: mergeAcc(acc),
    warnings
  };
}

function mergeAcc(list) {
  const m = new Map();
  for (const a of list) m.set(a.key, (m.get(a.key) || 0) + a.qty);
  return [...m].map(([key, qty]) => ({ key, qty }));
}

export function rubberMeters(item) {
  return r1(item.glassPanels.reduce(
    (a, g) => a + ((2 * (g.wCm + g.hCm)) / 100) * 2 * g.count, 0));
}
