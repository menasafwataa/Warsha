// التصميم: أوضة + وحدات موضوعة + سعر — **من غير أمر شغل**.
//
// القاعدة اللي بتحمي من رقمين مختلفين: التصميم بيحسب سعره بنفس computeOrder اللي
// أمر الشغل بيستخدمه، والوحدات اللي في التصميم بنفس شكل بنود الأمر بالحرف.
// أمر الشغل بيتعمل من التصميم بضغطة، وبعد كده الأمر مستقل — والتعديلات الجديدة
// على التصميم بتظهر كتنبيه، مش بتغيّر الأمر لوحدها.

import { newRoom, wallLengthCm, openingsToUnits, allPlaced, addOpening, placeUnit, resizePlaced, removePlaced } from './rooms.js';
import { computeOrder, orderRecord, uid } from './model.js';

const nowIso = () => new Date().toISOString();

/** عدد درف الوحدة الجديدة حسب عرضها: ٧٥ سم وأكثر = درفتين، وأقل من ٧٥ = درفة واحدة.
 *  القاعدة دي بتتطبق وقت إنشاء الوحدة بس — الوحدات المحفوظة بتفضل بعدد درفها المسجل. */
export const leavesForWidth = (widthCm) => (Number(widthCm) >= 75 ? 2 : 1);

/** أوسع حيطة محتاجة من وحدات الـlayout (مجموع عرض الوحدات على أطول حيطة).
 *  عرض الأوضة الافتراضية في المعالج بيتبني عليها — من غيرها الأوضة بتطلع أضيق من الشغل. */
export function widestRunCm(units) {
  const perWall = {};
  for (const u of (units || [])) {
    const k = (u && u.wallIndex) || 0;
    perWall[k] = (perWall[k] || 0) + (Number(u && u.widthCm) || 0);
  }
  return Math.ceil(Math.max(0, ...Object.values(perWall)));
}

/** أطول حيطة في الأوضة — الفتحة بتتحط عليها، عشان أوضة ضيقة ما ترفضش الفتحة
 *  وحيطة تانية فاضية جنبها. */
export function longestWall(room) {
  const walls = (room && room.walls) || [];
  let best = null;
  let bestLen = -1;
  for (const w of walls) {
    const len = wallLengthCm(w);
    if (len > bestLen) { best = w; bestLen = len; }
  }
  return best;
}

/** أمر المعالج عند الحفظ: الوحدة اللي اتضافت بتدخل العدد والسعر والتكلفة والمساحة مع بعض.
 *  من غير إعادة الحساب دي، الأمر كان بيتحفظ بوحدات جديدة وأرقام قديمة (total/costTotal/areaM2). */
export function wizardOrderRecord(order, settings) {
  const comp = computeOrder(order, settings);
  return { comp, record: { ...order, ...orderRecord(order, comp) } };
}

/** أوضة المعالج: بترجّع أوضة فيها حيطان. لو التصميم مفيهوش حيطان (أو الحيطة
 *  اتمسحت)، بتتعمل أوضة بمقاسات الستايل — عشان «+ وحدة» تلاقي حيطة تحط فيها الفتحة.
 *  الأوضة المستخدمة (فيها فتحة أو وحدة محطوطة) ما تتلمسش. */
export function ensureDesignRoom(design, style = {}, roomName = '') {
  const d = design || {};
  const walls = (d.room && d.room.walls) || [];
  const used = walls.some((w) => (w.openings || []).length || (w.placed || []).length);
  if (walls.length && used) return { design: d, room: d.room };
  // الحيطة لازم تستقبل الفتحة الافتراضية (١٢٠ سم) — أوضة أصغر من كده معناها إن
  // «+ وحدة» بترجع «مش فاضي في الحيطة» على أوضة لسه فاضية.
  const room = newRoom({
    shape: 'rect',
    widthCm: Math.max(Number(style.lengthCm) || 0, 300),
    depthCm: Math.max(Number(style.secondCm) || 0, 220),
    heightCm: 260,
    name: roomName || ''
  });
  return { design: { ...d, room }, room };
}

/** تصميم جديد: أوضة فاضية بمقاس افتراضي، ومن غير سعر لحد ما تحدد. */
export function newDesign({ name = '', customerId = null, customer = null, shape = 'rect', widthCm = 400, heightCm = 300 } = {}) {
  return {
    id: uid('design'),
    name,
    customerId,
    customer: customer || null,
    room: newRoom({ shape, widthCm, heightCm }),
    units: [],
    pricing: { pricePerM2: null, priceByType: {}, extras: [] },
    createdAt: nowIso(),
    updatedAt: nowIso(),
    orderId: null,
    hash: ''
  };
}

/** الوحدة اللي في المكتبة بتبقى بند في التصميم بنفس شكل بند أمر الشغل. */
function unitFromPlaced(placed, wall, index, profileSystem) {
  // الوحدة الضيقة بدرفة واحدة: درفتين على ٣٠ سم = ١٥ سم للدرفة، وده بيطلع
  // «الدرفة أضيق من ٢٠ سم» ويمنع سعر التصميم. القاعدة هنا مش في الشاشة،
  // عشان أي resync (touchDesign) ما يرجّعهاش لدرفتين.
  const wCm = Number(placed.widthCm) || 0;
  const wanted = Number(placed.leaves) || (placed.kind === 'appliance' ? 1 : 2);
  const leaves = wCm > 0 && wCm < 45 ? 1 : wanted;
  return {
    id: placed.unitId || uid('u'),
    system: 'kitchen',
    widthCm: placed.widthCm,
    heightCm: placed.heightCm,
    leaves: Math.max(1, Math.min(6, leaves)),
    leafWidthsCm: Array.isArray(placed.leafWidthsCm) ? [...placed.leafWidthsCm] : [],
    openDir: placed.openDir || 'right',
    hinge: placed.hinge || 'right',
    glass: placed.glass || '',
    glassBySash: Array.isArray(placed.glassBySash) ? [...placed.glassBySash] : [],
    count: 1,
    tier: placed.tier,
    run: `حيطة ${index + 1}`,
    kind: 'door',
    profileSystem: profileSystem || '',
    color: placed.color || '',
    material: placed.material || '',
    marble: placed.marble || '',
    item: placed.item || '',
    sashes: Math.max(1, Math.min(8, Number(placed.sashes) || 1)),
    fromDesign: placed.id
  };
}

/**
 * بيولّد بنود التصميم من الأوضة: الفتحات (شباك/باب/بلكونة) + الوحدات الموضوعة.
 * المعرّفات ثابتة للوحدات الموجودة (من `placed.unitId`)، فالتعديل مش بيعمل بنود جديدة كل مرة.
 */
export function syncDesignUnits(design, settings = {}) {
  // القطاع الافتراضي للورشة (أو أول قطاع مسجل) — من غيره مفيش قص ولا سعر
  const defaultProfile = (system) => {
    const refOnly = (k) => !k || !!(settings.profileSystems || {})[k]?.referenceOnly;
    const byType = (settings.defaultProfileSystemByType || {})[system];
    if (byType && !refOnly(byType)) return byType;
    if (settings.defaultProfileSystem && !refOnly(settings.defaultProfileSystem)) return settings.defaultProfileSystem;
    // بنختار أول قطاع عنده تخصيم مسجل للنوع ده («قطاع مرجعي» مفيهوش قواعد)
    const all = Object.entries(settings.profileSystems || {});
    const withRules = all.filter(([, p]) => p && p.rules && p.rules[system]);
    const anyRules = all.filter(([, p]) => p && p.rules && Object.keys(p.rules).length);
    const pick = (withRules[0] || anyRules[0] || all[0] || [])[0];
    return pick || '';
  };
  const units = [];
  const walls = (design.room && design.room.walls) || [];
  // الفتحات: كل فتحة بند
  for (const o of openingsToUnits(design.room || {})) {
    const placed = walls.find((w) => w.id === o.wallId);
    const wallIndex = walls.findIndex((w) => w.id === o.wallId);
    const existing = (design.units || []).find((u) => u.openingId === o.openingId);
    units.push({
      id: existing ? existing.id : uid('u'),
      openingId: o.openingId,
      system: o.system,
      widthCm: o.widthCm,
      heightCm: o.heightCm,
      leaves: o.kind === 'door' ? 1 : 2,
      openDir: o.openDir || (o.kind === 'door' ? 'right' : 'sliding'),
      hinge: o.hinge || 'right',
      glass: o.glass || '',
      glassBySash: Array.isArray(o.glassBySash) ? [...o.glassBySash] : [],
      sashes: Math.max(1, Math.min(8, Number(o.sashes) || 1)),
      count: 1,
      profileSystem: defaultProfile(o.system),
      run: `حيطة ${wallIndex + 1}`,
      kind: o.kind,
      fromDesign: o.openingId,
      _wall: placed ? placed.id : ''
    });
  }
  // الوحدات الموضوعة: كل وحدة بند
  for (const p of allPlaced(design.room || {})) {
    const wallIndex = walls.findIndex((w) => w.id === p.wallId);
    const existing = (design.units || []).find((u) => u.fromDesign === p.id);
    const unit = unitFromPlaced({ ...p, unitId: existing ? existing.id : p.unitId }, walls[wallIndex], wallIndex, defaultProfile('kitchen'));
    units.push(unit);
  }
  return units;
}

/** بصمة محتوى التصميم: بتتغير لما أي حاجة في الأوضة أو الوحدات أو السعر تتغير. */
export function designHash(design) {
  const payload = JSON.stringify({
    room: (design.room && design.room.walls || []).map((w) => ({
      a: [w.ax, w.ay], b: [w.bx, w.by], h: w.heightCm,
      o: (w.openings || []).map((x) => [x.kind, x.widthCm, x.heightCm, x.offsetCm]),
      p: (w.placed || []).map((x) => [x.kind, x.widthCm, x.heightCm, x.offsetCm])
    })),
    pricing: design.pricing || {},
    customer: design.customerId || (design.customer && design.customer.name) || ''
  });
  let h = 0;
  for (let i = 0; i < payload.length; i++) h = (h * 31 + payload.charCodeAt(i)) | 0;
  return `d${(h >>> 0).toString(36)}`;
}

/**
 * سعر عناصر المطبخ (حوض/بوتاجاز/فرن/رخام) من كتالوج الإكسسوارات المسجّل.
 * العنصر اللي سعره مش مسجّل ما بيدخلش بحساب — مفيش رقم بيتخترع.
 */
export function kitchenItemsExtras(design = {}, settings = {}) {
  const acc = settings.accessories || {};
  const map = new Map();
  for (const w of (design.room && design.room.walls) || []) {
    for (const p of w.placed || []) {
      if (!p.item) continue;
      const def = acc[p.item] || acc[p.name] || null;
      const price = def ? Number(def.price) : 0;
      if (!(price > 0)) continue;
      const cur = map.get(p.item);
      if (cur) cur.qty += 1;
      else map.set(p.item, { name: def.name || p.name || p.item, amount: price, qty: 1 });
    }
  }
  return [...map.values()];
}

/** سعر التصميم: نفس computeOrder اللي أمر الشغل بيستخدمه. */
export function designTotals(design, settings) {
  const units = syncDesignUnits(design, settings);
  const draft = {
    material: 'aluminium',
    customer: design.customer || { name: '' },
    pricePerM2: design.pricing && design.pricing.pricePerM2 != null ? design.pricing.pricePerM2 : '',
    priceByType: (design.pricing && design.pricing.priceByType) || {},
    extras: [...((design.pricing && design.pricing.extras) || []).map((e) => ({ name: e.name, amount: e.amount, qty: e.qty || 1 })),
      ...kitchenItemsExtras(design, settings)],
    units
  };
  const c = computeOrder(draft, settings);
  return {
    units,
    lines: c.lines || [],
    total: c.total,
    areaM2: c.areaM2,
    itemsTotal: c.itemsTotal,
    extrasTotal: c.extrasTotal,
    priceLocked: !!c.priceLocked,
    missingPrices: c.missingPrices || [],
    // v990: «وزن المتر مش متسجل» ناقص تكلفة مش ناقص سعر — السعر محسوب من مساحة الوحدات ×
    // سعر المتر، والناقص هو التكلفة (وبالتالي الربح). الرسالة كانت بتقول «ناقص تسعير»
    // جنب إجمالي سليم، فاللي بيبص يفتكر الإجمالي مش مضمون.
    costMissing: (c.cost && c.cost.missing) || [],
    priceMissing: (c.missingPrices || []).filter((m) => !((c.cost && c.cost.missing) || []).includes(m)),
    error: c.error || null
  };
}

/** كل تعديل على التصميم بيمرّ من هنا: بيحدّث الوقت والبصمة، وبيعلّم إن فيه تعديل أحدث من الأمر. */
export function touchDesign(design, settings = {}) {
  const next = { ...design, units: syncDesignUnits(design, settings), updatedAt: nowIso() };
  next.hash = designHash(next);
  return next;
}

/** هل التصميم اتغيّر بعد ما أمر الشغل اتعمل؟ */
export function designIsNewerThanOrder(design, order) {
  if (!design || !order || !design.orderId) return false;
  const ref = order.designRef;
  if (!ref || !ref.hash) return true;
  return ref.hash !== designHash(design);
}

/** أمر شغل من التصميم: نسخة كاملة من البنود، والتصميم بيتعلّم عليه. */
export function orderDraftFromDesign(design) {
  return {
    id: null,
    customerId: design.customerId,
    customer: design.customer ? { ...design.customer } : null,
    material: 'aluminium',
    units: (design.units || []).map((u) => ({ ...u })),
    pricePerM2: design.pricing && design.pricing.pricePerM2 != null ? design.pricing.pricePerM2 : '',
    priceByType: { ...((design.pricing && design.pricing.priceByType) || {}) },
    extras: ((design.pricing && design.pricing.extras) || []).map((e) => ({ ...e })),
    deposit: '',
    note: '',
    deliveryDate: '',
    deliveryTime: '',
    designId: design.id,
    designHash: designHash(design)
  };
}

export { addOpening, placeUnit, resizePlaced, removePlaced, wallLengthCm };

/**
 * التصميم في شكل أمر شغل — عشان عرض السعر والطباعة يستخدموا **نفس** القالب بالحرف.
 * الرقم بيبقى `design:<id>` لحد ما الأمر الحقيقي يتعمل.
 */
export function designAsOrder(design, settings = {}) {
  const draft = designDraftForOrder(design, settings);
  const c = computeOrder(draft, settings);
  return {
    id: `design:${design.id}`,
    designId: design.id,
    label: design.name || '',
    customerId: design.customerId || null,
    customer: draft.customer || { name: '' },
    date: (design.createdAt || new Date().toISOString()).slice(0, 10),
    material: draft.material || 'aluminium',
    units: draft.units,
    extras: draft.extras || [],
    pricePerM2: draft.pricePerM2,
    priceByType: draft.priceByType || {},
    lines: c.lines || [],
    itemsTotal: c.itemsTotal,
    extrasTotal: c.extrasTotal,
    total: c.total,
    areaM2: c.areaM2,
    missingPrices: c.missingPrices || [],
    priceLocked: !!c.priceLocked,
    isDesignQuote: true,
    finish: { ...((design.room || {}).finish || {}) },
    note: ''
  };
}

/** مسودة أمر من التصميم — بنبني البنود من الرسم الأول عشان ماتبقاش قديمة. */
/**
 * دمج وحدات الـlayout مع الوحدات اللي مصدرها فتحة في الحيطة.
 * «+ وحدة» في المعالج بتضيف فتحة، و`d3Units(layout)` مش عارفة عنها حاجة —
 * فكانت الفتحة تتسجل والوحدة تختفي من العدد والسعر.
 */
export function mergeOpeningUnits(layoutUnits = [], roomUnits = []) {
  const base = Array.isArray(layoutUnits) ? layoutUnits : [];
  const seen = new Set(base.map((u) => u && u.id).filter(Boolean));
  const extra = (Array.isArray(roomUnits) ? roomUnits : [])
    .filter((u) => u && u.openingId && !seen.has(u.id));
  return [...base, ...extra];
}

export function designDraftForOrder(design, settings = {}) {
  const draft = orderDraftFromDesign({ ...design, units: syncDesignUnits(design, settings) });
  // عناصر المطبخ بسعرها من الكتالوج بتدخل بنود إضافية على الأمر — نفس سعر التصميم بالحرف
  const items = kitchenItemsExtras(design, settings);
  if (items.length) draft.extras = [...(draft.extras || []), ...items];
  return draft;
}

/**
 * الفرق بين أمر اتولد من التصميم وبين التصميم دلوقتي — للعرض في «شوف الفرق».
 * بيقارن البنود برقم الوحدة في الرسم (ثابت)، والاسم بيتحل في الشاشة.
 */
export function designOrderDiff(order = {}, design = {}, settings = {}) {
  const pick = (u) => ({
    key: u.fromDesign || u.openingId || u.unitId || u.id,
    system: u.system || '',
    size: `${u.widthCm} × ${u.heightCm}`,
    qty: u.count || 1
  });
  const before = (order.units || []).map(pick);
  const after = (designDraftForOrder(design, settings).units || []).map(pick);
  const beforeMap = new Map(before.map((u) => [u.key, u]));
  const afterMap = new Map(after.map((u) => [u.key, u]));
  const added = after.filter((u) => !beforeMap.has(u.key));
  const removed = before.filter((u) => !afterMap.has(u.key));
  const changed = after.filter((u) => {
    const b = beforeMap.get(u.key);
    return b && (b.size !== u.size || b.qty !== u.qty);
  }).map((u) => ({ from: beforeMap.get(u.key), to: u }));
  const nowTotal = computeOrder(designDraftForOrder(design, settings), settings).total;
  return {
    added, removed, changed,
    totalFrom: order.total == null ? null : order.total,
    totalTo: nowTotal == null ? null : nowTotal,
    empty: !added.length && !removed.length && !changed.length
  };
}
