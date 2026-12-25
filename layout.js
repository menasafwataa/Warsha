import { isApplianceGap, isGreaseHood } from './designparts.js';
// توزيع الوحدات على حيطة الغرفة — مصدر واحد للـ٢D والـ٣D.
// القاعدة: كل وحدة بتاخد مكانها على الحيطة بالترتيب من أول الحيطة، والدور بيحدد
// ارتفاعها بس. الوحدات الأرضية والدواليب بيتزحموا على صف الأرض، والمعلقة على صف
// فوق، ومفيش وحدة بتتحط فوق وحدة تانية في نفس المكان ونفس الارتفاع.

export const TIERS = {
  base:      { key: 'base',      name: 'أرضية',       y0: 10,  h: 72,  d: 56, plinth: true },
  wall_low:  { key: 'wall_low',  name: 'معلقة تحت',   y0: 131, h: 80,  d: 35 },
  wall_high: { key: 'wall_high', name: 'معلقة فوق',   y0: 226, h: 70,  d: 35 },
  tall:      { key: 'tall',      name: 'دولاب',       y0: 10,  h: 220, d: 60, plinth: true }
};

export const WALL_NAMES = ['الشمال', 'الشرق', 'الجنوب', 'الغرب'];

const num = (v) => {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return Number.isFinite(n) ? n : 0;
};

const WALL_WORDS = { north: 0, 'شمال': 0, 'الشمال': 0, east: 1, 'شرق': 1, 'الشرق': 1, south: 2, 'جنوب': 2, 'الجنوب': 2, west: 3, 'غرب': 3, 'الغرب': 3 };

/** رقم الحيطة ٠..٣ (شمال، شرق، جنوب، غرب) من أي شكل للسجل. */
export function wallIndexOf(u) {
  const raw = u && (u.wall !== undefined && u.wall !== null ? u.wall : u.wallIndex);
  if (typeof raw === 'string' && WALL_WORDS[raw.trim()] !== undefined) return WALL_WORDS[raw.trim()];
  const n = num(raw);
  if (n >= 1 && n <= 4) return n - 1;
  if (n >= 0 && n <= 3 && String(raw).trim() !== '') return Math.round(n);
  return 0;
}

/** الدور: من السجل، ولو مش مسجل بيتحدد من الارتفاع. */
export function tierOfUnit(u) {
  const t = String((u && u.tier) || '').trim();
  if (TIERS[t]) return t;
  const h = num(u && u.heightCm);
  if (h >= 150) return 'tall';
  if (h > 95) return 'wall_low';
  return 'base';
}

const OPENING_WORDS = /شباك|شبّاك|باب|فتحة|سحّاب|سحاب|window|door|pass|opening/i;

/** هل السجل ده فتحة في الحيطة (شباك/باب) مش خزانة؟ */
export function isOpeningUnit(u) {
  if (!u || isApplianceGap(u)) return false;
  const sys = String(u.system || '').toLowerCase().trim();
  if (sys === 'kitchen' || sys === 'wardrobe') return false;
  if (sys) return true;                 // أي نظام شبابيك/أبواب = فتحة في الحيطة مش خزانة
  const kind = String(u.kind || u.type || '').toLowerCase();
  if (/^(door|window|pass|opening)$/.test(kind)) return true;
  if (/ثلاج|غسال|مايكرو|حوض|مطبق|رفوف|ادراج|أدراج|درج|بوتاجاز|مسطح|شفاط|فرن|زاوي|دولاب|دريسنج|نيش|ترول|cupboard|fridge|washer|micro|sink|rack|shelf|drawer|hob|hood|oven|corner|dressing|niche|trolley/i.test(kind)) return false;
  return OPENING_WORDS.test(`${u.kind || ''} ${u.type || ''} ${u.name || ''}`);
}

/** عمق الوحدة في المسقط الأفقي بالسنتيمتر. */
export function planDepthCm(u, tier) {
  const own = num(u && u.depthCm);
  if (own > 0) return own;
  if (isOpeningUnit(u)) return 10;                 // تخانة الحيطة
  const t = TIERS[tier || tierOfUnit(u)] || TIERS.base;
  return t.d;
}

/** ارتفاع عتبة الفتحة: الشباك بيبدأ من فوق، والباب من الأرض. */
export function openingSillCm(u) {
  const own = num(u && u.sillCm);
  if (own > 0) return own;
  const kind = String((u && (u.kind || u.type || u.name)) || '').toLowerCase();
  if (/باب|door|pass|فتحة/.test(kind)) return 0;
  return 90;
}

/** مستطيل الوحدة في الغرفة من (حيطة + مسافة من أول الحيطة). */
export function rectFor(wallIndex, along, width, depth, room) {
  const W = num(room.widthCm) || 400, D = num(room.depthCm) || 350;
  if (wallIndex === 1) return { xCm: W - depth, yCm: along, w: depth, d: width };
  if (wallIndex === 2) return { xCm: W - along - width, yCm: D - depth, w: width, d: depth };
  if (wallIndex === 3) return { xCm: 0, yCm: D - along - width, w: depth, d: width };
  return { xCm: along, yCm: 0, w: width, d: depth };
}

export const wallLengthCm = (wallIndex, room) => ((wallIndex === 1 || wallIndex === 3)
  ? (num(room.depthCm) || 350) : (num(room.widthCm) || 400));

/** أول مكان فاضي على الحيطة بعد المسافات المحجوزة. */
function nextFree(cursor, width, blocked) {
  let at = cursor;
  let moved = true;
  while (moved) {
    moved = false;
    for (const span of blocked) {
      if (at < span.end && at + width > span.start) { at = span.end; moved = true; }
    }
  }
  return at;
}

/**
 * توزيع كل وحدات الأمر على حيطة الغرفة.
 * بيرجع { items, warnings } — كل item فيه مكانه على الحيطة ودوره ومستطيله في الغرفة.
 */
export function layoutUnits(units = [], room = {}) {
  const W = num(room.widthCm) || 400, D = num(room.depthCm) || 350;
  const items = [];
  const warnings = [];
  const blocked = [[], [], [], []];        // فتحات محجوزة على الحيطة
  const tallSpans = [[], [], [], []];      // دواليب واقفة من الأرض
  const rows = [
    { floor: 0, wall: 0 },
    { floor: 0, wall: 0 },
    { floor: 0, wall: 0 },
    { floor: 0, wall: 0 }
  ];
  const ends = [[0, 0], [0, 0], [0, 0], [0, 0]];   // [نهاية صف الأرض، نهاية صف المعلقة] لكل حيطة

  // ١) الفتحات الأول: بتحجز مكانها على الحيطة
  for (const u of units) {
    if (!isOpeningUnit(u)) continue;
    const wallIndex = wallIndexOf(u);
    const width = Math.max(1, num(u.widthCm) || 120);
    const along = rows[wallIndex].floor;
    rows[wallIndex].floor = along + width;
    const span = { start: along, end: along + width };
    blocked[wallIndex].push(span);
    ends[wallIndex][0] = Math.max(ends[wallIndex][0], span.end);
    items.push({
      unit: u, wallIndex, opening: true, tier: 'wall_low',
      along, width, depth: planDepthCm(u, 'wall_low'), sillCm: openingSillCm(u),
      heightCm: Math.max(20, num(u.heightCm) || 120)
    });
  }

  // ٢) الوحدات الأرضية والدواليب: صف واحد من أول الحيطة
  for (const u of units) {
    if (isOpeningUnit(u)) continue;
    const tier = tierOfUnit(u);
    if (tier === 'wall_low' || tier === 'wall_high') continue;
    const wallIndex = wallIndexOf(u);
    const width = Math.max(1, num(u.widthCm) || 60);
    const along = nextFree(rows[wallIndex].floor, width, blocked[wallIndex].concat(tallSpans[wallIndex]));
    rows[wallIndex].floor = along + width;
    if (tier === 'tall') tallSpans[wallIndex].push({ start: along, end: along + width });
    ends[wallIndex][0] = Math.max(ends[wallIndex][0], along + width);
    items.push({ unit: u, wallIndex, opening: false, tier, along, width, depth: planDepthCm(u, tier) });
  }

  // شفاط الدهون يحجز جزءًا من صف الوحدات العلوية، ويرتبط بأقرب بوتاجاز في نفس الحيطة.
  const fixedHoods = new Set();
  const hoodSpans = [[], [], [], []];
  for (const hood of units.filter(u => isApplianceGap(u) && isGreaseHood(u))) {
    const wallIndex = wallIndexOf(hood);
    const stoves = items.filter(it => it.wallIndex === wallIndex && it.unit.kind === 'hob');
    if (!stoves.length) continue;
    const selected = stoves.find(it => it.unit.id === hood.applianceAnchorId) || stoves.reduce((a,b) => Math.abs(a.along - (hood.anchorCm || 0)) <= Math.abs(b.along - (hood.anchorCm || 0)) ? a : b);
    const width = Math.max(1, num(hood.widthCm));
    const along = Math.max(0, selected.along + (selected.width - width) / 2);
    const tier = tierOfUnit(hood);
    hoodSpans[wallIndex].push({ start: along, end: along + width });
    ends[wallIndex][1] = Math.max(ends[wallIndex][1], along + width);
    fixedHoods.add(hood.id);
    items.push({ unit: hood, wallIndex, opening: false, tier, along, width, depth: planDepthCm(hood, tier) });
  }

  // ٣) المعلقة: صف فوق، بتبدأ من أول الحيطة وتعدّي الدواليب والفتحات
  for (const u of units) {
    if (isOpeningUnit(u)) continue;
    const tier = tierOfUnit(u);
    if (fixedHoods.has(u.id) || (tier !== 'wall_low' && tier !== 'wall_high')) continue;
    const wallIndex = wallIndexOf(u);
    const width = Math.max(1, num(u.widthCm) || 60);
    const along = nextFree(rows[wallIndex].wall, width, blocked[wallIndex].concat(tallSpans[wallIndex], hoodSpans[wallIndex]));
    rows[wallIndex].wall = along + width;
    ends[wallIndex][1] = Math.max(ends[wallIndex][1], along + width);
    items.push({ unit: u, wallIndex, opening: false, tier, along, width, depth: planDepthCm(u, tier) });
  }

  // ٤) تحذير لو الوحدات أطول من الحيطة
  for (let i = 0; i < 4; i++) {
    const len = wallLengthCm(i, room);
    const overFloor = Math.round(ends[i][0] - len);
    const overWall = Math.round(ends[i][1] - len);
    if (overFloor > 1) {
      warnings.push(`حيطة ${WALL_NAMES[i]}: الوحدات الأرضية ${Math.round(ends[i][0])} سم والحيطة ${len} سم — زيادة ${overFloor} سم`);
    }
    if (overWall > 1) {
      warnings.push(`حيطة ${WALL_NAMES[i]}: الوحدات المعلقة ${Math.round(ends[i][1])} سم والحيطة ${len} سم — زيادة ${overWall} سم`);
    }
  }

  for (const it of items) {
    const rect = rectFor(it.wallIndex, it.along, it.width, it.depth, { widthCm: W, depthCm: D });
    Object.assign(it, rect);
  }
  return { items, warnings };
}

/** من placements المحفوظة في الغرفة (اللي الـ٢D بيكتبها) لنفس شكل items. */
export function itemsFromPlacements(units = [], room = {}) {
  const byId = new Map(units.map((u) => [u.id, u]));
  const out = [];
  for (const p of room.placements || []) {
    const u = byId.get(p.unitId);
    if (!u) continue;
    const tier = p.tier || tierOfUnit(u);
    const opening = p.opening !== undefined ? !!p.opening : isOpeningUnit(u);
    const width = num(p.planW) || Math.max(1, num(u.widthCm) || 60);
    const depth = num(p.planD) || planDepthCm(u, tier);
    const wallIndex = p.wallIndex !== undefined ? num(p.wallIndex) : wallIndexOf(u);
    out.push({
      unit: u, wallIndex, opening, tier, width, depth,
      along: num(p.along), sillCm: opening ? openingSillCm(u) : 0,
      heightCm: num(u.heightCm) || (TIERS[tier] || TIERS.base).h
    });
  }
  return out;
}
