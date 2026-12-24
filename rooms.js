// مسقط الأوضة: حيطان بزوايا وأطوال، وفتحات (شباك/باب/عمود/بلكونة) على الحيطة.
//
// القاعدة الأساسية: المسقط **مش بيحسب فلوس ولا قص**. هو وصف هندسي للأوضة،
// والوحدات اللي بتتحط عليه بترجع لبنود أمر الشغل (computeOrder) — عشان مفيش رقمين مختلفين.

export const ROOM_SHAPES = [
  { key: 'rect', name: 'مستطيل', corners: 4 },
  { key: 'L', name: 'L', corners: 6 },
  { key: 'penta', name: 'خماسي', corners: 5 },
  { key: 'slanted', name: 'حيطة مائلة', corners: 4 }
];

export const OPENING_KINDS = [
  { key: 'window', name: 'شباك' },
  { key: 'door', name: 'باب' },
  { key: 'column', name: 'عمود' },
  { key: 'balcony', name: 'بلكونة' }
];

const r1 = (n) => Math.round(Number(n) * 10) / 10;
const r2 = (n) => Math.round(Number(n) * 100) / 100;
let seq = 0;
const uid = (p) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

/** نقاط الأوضة الافتراضية بالسنتيمتر لكل شكل (من نقطة الأصل، y لتحت). */
function defaultCorners(shape, W, H) {
  switch (shape) {
    case 'L':
      return [[0, 0], [W, 0], [W, H * 0.55], [W * 0.55, H * 0.55], [W * 0.55, H], [0, H]];
    case 'penta':
      return [[0, 0], [W, 0], [W, H * 0.7], [W * 0.5, H], [0, H * 0.7]];
    case 'slanted':
      return [[0, 0], [W, 0], [W, H], [W * 0.22, H]];
    case 'rect':
    default:
      return [[0, 0], [W, 0], [W, H], [0, H]];
  }
}

/** أوضة جديدة: حيطان من النقاط، كل حيطة لها ارتفاع وسماكة وفتحات فاضية. */
export function newRoom({ shape = 'rect', widthCm = 400, heightCm = 300, name = 'أوضة', heightCm2 = 280 } = {}) {
  const pts = defaultCorners(shape, Number(widthCm) || 400, Number(heightCm) || 300);
  const walls = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return {
      id: uid('wall'),
      ax: p[0], ay: p[1], bx: q[0], by: q[1],
      heightCm: heightCm2, thicknessCm: 10,
      openings: []
    };
  });
  return { id: uid('room'), name, shape, walls };
}

export const wallLengthCm = (w) => r1(Math.hypot(Number(w.bx) - Number(w.ax), Number(w.by) - Number(w.ay)));
export const wallAngleDeg = (w) => {
  const a = (Math.atan2(Number(w.by) - Number(w.ay), Number(w.bx) - Number(w.ax)) * 180) / Math.PI;
  return r1(((a % 360) + 360) % 360);
};

/** أطوال الحيطان في سلسلة واحدة (للرسم وللعرض). */
export function dimensionChain(room) {
  return (room.walls || []).map((w, i) => ({ index: i, id: w.id, lengthCm: wallLengthCm(w), angleDeg: wallAngleDeg(w) }));
}

export const roomPerimeterCm = (room) => r1((room.walls || []).reduce((a, w) => a + wallLengthCm(w), 0));

/** مساحة الأوضة من نقاط الحيطة (shoelace). */
export function roomAreaM2(room) {
  const w = room.walls || [];
  if (w.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < w.length; i++) {
    const a = w[i], b = w[(i + 1) % w.length];
    sum += Number(a.ax) * Number(b.ay) - Number(b.ax) * Number(a.ay);
  }
  return r2(Math.abs(sum) / 2 / 10000);
}

/** طول الحيطة بيتغيّر بسحب طرفها: بنحرّك النقطة المشتركة مع الحيطة اللي بعدها. */
export function setWallLength(room, wallId, lengthCm) {
  const walls = room.walls || [];
  const i = walls.findIndex((w) => w.id === wallId);
  if (i < 0) return room;
  const w = walls[i];
  const len = Number(lengthCm);
  if (!(len > 0)) return room;
  const ang = Math.atan2(Number(w.by) - Number(w.ay), Number(w.bx) - Number(w.ax));
  const nx = r1(Number(w.ax) + Math.cos(ang) * len);
  const ny = r1(Number(w.ay) + Math.sin(ang) * len);
  const next = walls[(i + 1) % walls.length];
  const out = walls.map((x) => ({ ...x }));
  out[i].bx = nx; out[i].by = ny;
  if (next && next !== w) { out[(i + 1) % walls.length].ax = nx; out[(i + 1) % walls.length].ay = ny; }
  return { ...room, walls: out };
}

/** الزاوية عند نقطة مشتركة بين حيطتين. */
export function setCornerAngle(room, wallId, deg) {
  const walls = room.walls || [];
  const i = walls.findIndex((w) => w.id === wallId);
  if (i < 0) return room;
  const w = walls[i];
  const len = wallLengthCm(w);
  const rad = (Number(deg) * Math.PI) / 180;
  if (!Number.isFinite(rad)) return room;
  const nx = r1(Number(w.ax) + Math.cos(rad) * len);
  const ny = r1(Number(w.ay) + Math.sin(rad) * len);
  const out = walls.map((x) => ({ ...x }));
  out[i].bx = nx; out[i].by = ny;
  const j = (i + 1) % walls.length;
  out[j].ax = nx; out[j].ay = ny;
  return { ...room, walls: out };
}

/**
 * الحيطان اللي اتغيّر طولها أو زاويتها لوحدها بعد تعديل حيطة تانية.
 *
 * البرنامج بيقفل الشكل: تعديل طول حيطة بيحرّك النقطة المشتركة، فالحيطة اللي بعدها
 * بيتغيّر طولها وزاويتها. الحساب صح، بس الورشة بتحسب على المقاسات — فالتغيير ده
 * لازم يتقال في وش المستخدم مع زرار رجوع، مش يعدّي في السكوت.
 */
export function changedWalls(before, after, skipIndex = -1) {
  const a = dimensionChain(before || {});
  const b = dimensionChain(after || {});
  const out = [];
  for (let i = 0; i < b.length; i++) {
    if (i === skipIndex) continue;
    const x = a[i];
    const y = b[i];
    if (!x || !y) continue;
    if (Math.abs(x.lengthCm - y.lengthCm) > 0.05 || Math.abs(x.angleDeg - y.angleDeg) > 0.05) {
      out.push({ index: i, lengthCm: y.lengthCm, angleDeg: y.angleDeg, fromLengthCm: x.lengthCm, fromAngleDeg: x.angleDeg });
    }
  }
  return out;
}

/** فتحة على الحيطة: لازم تبقى جوه طول الحيطة، ومش فوق بعضها. */
export function addOpening(wall, { kind = 'window', widthCm = 120, heightCm = 140, sillCm = 90, offsetCm = 0 } = {}) {
  const len = wallLengthCm(wall);
  const width = Number(widthCm);
  if (!(width > 0)) return { ok: false, error: 'عرض الفتحة لازم يكون أكبر من صفر' };
  if (width > len) return { ok: false, error: `عرض الفتحة ${r1(width)} سم أكبر من الحيطة نفسها (${len} سم)` };
  const offset = Math.max(0, Math.min(Number(offsetCm) || 0, len - width));
  const clash = (wall.openings || []).some((o) => !(offset + width <= o.offsetCm || offset >= o.offsetCm + o.widthCm));
  if (clash) return { ok: false, error: 'الفتحة دي بتزحم فتحة تانية على نفس الحيطة' };
  const opening = {
    id: uid('op'),
    kind: OPENING_KINDS.some((k) => k.key === kind) ? kind : 'window',
    widthCm: r1(width), heightCm: r1(Number(heightCm) || 140),
    sillCm: r1(Math.max(0, Number(sillCm) || 0)), offsetCm: r1(offset)
  };
  return { ok: true, wall: { ...wall, openings: [...(wall.openings || []), opening] }, opening };
}

/** تحريك فتحة على الحيطة (بحدود الحيطة). */
export function moveOpening(wall, openingId, offsetCm) {
  const len = wallLengthCm(wall);
  const openings = (wall.openings || []).map((o) => {
    if (o.id !== openingId) return o;
    const offset = Math.max(0, Math.min(Number(offsetCm) || 0, len - o.widthCm));
    return { ...o, offsetCm: r1(offset) };
  });
  return { ...wall, openings };
}

/** ملخص للأمر: كل فتحة بتتحوّل بند بنفس المقاس (اختياري — لما المستخدم يطلب). */
export function openingsToUnits(room) {
  const out = [];
  for (const w of room.walls || []) {
    for (const o of w.openings || []) {
      if (o.kind === 'column') continue;
      out.push({
        wallId: w.id, openingId: o.id, kind: o.kind,
        widthCm: o.widthCm, heightCm: o.heightCm,
        system: o.kind === 'window' || o.kind === 'balcony' ? 'sliding' : 'door',
        leaves: o.kind === 'door' ? 1 : 2,
        openDir: o.openDir || (o.kind === 'door' ? 'right' : 'sliding'),
        hinge: o.hinge || 'right',
        glass: o.glass || '',
        glassBySash: Array.isArray(o.glassBySash) ? [...o.glassBySash] : [],
        sashes: Math.max(1, Math.min(8, Number(o.sashes) || 1))
      });
    }
  }
  return out;
}

/** مكتبة الوحدات: النوع والمقاس الافتراضي (سم) والعمق. */
export const UNIT_LIBRARY = [
  { key: 'base', name: 'أرضي', widthCm: 60, heightCm: 85, depthCm: 60, tier: 'base' },
  { key: 'wall', name: 'علوي', widthCm: 60, heightCm: 70, depthCm: 35, tier: 'wall_low' },
  { key: 'corner', name: 'ركنة', widthCm: 90, heightCm: 85, depthCm: 60, tier: 'base' },
  { key: 'tall', name: 'دولاب/دريسنج', widthCm: 60, heightCm: 220, depthCm: 60, tier: 'base' },
  { key: 'appliance', name: 'جهاز', widthCm: 60, heightCm: 85, depthCm: 60, tier: 'base' },
  { key: 'island', name: 'جزيرة/بار', widthCm: 120, heightCm: 90, depthCm: 90, tier: 'base' },
  // عناصر المطبخ كخامات: بتتحط على المسقط بمقاسها، وبتظهر في الـ3D، وسعرها من الكتالوج لو مسجّل
  { key: 'sink', name: 'حوض', widthCm: 80, heightCm: 85, depthCm: 60, tier: 'base', item: 'sink' },
  { key: 'stove', name: 'بوتاجاز', widthCm: 60, heightCm: 85, depthCm: 60, tier: 'base', item: 'stove' },
  { key: 'oven', name: 'فرن', widthCm: 60, heightCm: 85, depthCm: 60, tier: 'base', item: 'oven' },
  { key: 'marble', name: 'رخام', widthCm: 120, heightCm: 4, depthCm: 60, tier: 'top', item: 'marble' }
];

const kindOf = (key) => UNIT_LIBRARY.find((k) => k.key === key) || UNIT_LIBRARY[0];

/** أقصى مكان فاضي على الحيطة (بعد الوحدات اللي عليها). */
function freeSpot(wall, widthCm, fromCm = 0) {
  const taken = (wall.placed || []).map((p) => [Number(p.offsetCm), Number(p.offsetCm) + Number(p.widthCm)]).sort((a, b) => a[0] - b[0]);
  let at = Number(fromCm) || 0;
  for (const [s, e] of taken) {
    if (at + widthCm <= s) return at;
    at = Math.max(at, e);
  }
  return at;
}

/**
 * وضع وحدة على حيطة: بتلزق في أول مكان فاضي، ومش بتخرج عن الحيطة،
 * ومش بتزحم وحدة تانية. المرجع `unitId` بيربطها ببند في أمر الشغل بعدين.
 */
export function placeUnit(wall, { kind = 'base', widthCm, heightCm, depthCm, offsetCm = null, material = '', color = '', marble = '' } = {}) {
  const k = kindOf(kind);
  let width = r1(Number(widthCm) || k.widthCm);
  const height = r1(Number(heightCm) || k.heightCm);
  const depth = r1(Number(depthCm) || k.depthCm);
  const len = wallLengthCm(wall);
  if (width > len) return { ok: false, error: `عرض الوحدة ${width} سم أكبر من الحيطة (${len} سم)` };
  let offset = offsetCm == null ? freeSpot(wall, width) : Math.max(0, Math.min(Number(offsetCm), len - width));
  // الرخام بيغطي الوحدات الأرضية اللي تحته بالظبط — مش بيعديها ولا بيقف في الهوا
  if (k.tier === 'top') {
    const bases = (wall.placed || []).filter((x) => (x.tier || 'base') === 'base');
    if (bases.length) {
      const start = Math.min(...bases.map((x) => Number(x.offsetCm) || 0));
      const end = Math.max(...bases.map((x) => (Number(x.offsetCm) || 0) + (Number(x.widthCm) || 0)));
      width = r1(Math.max(20, Math.min(width, end - start)));
      offset = r1(start);
    }
  }
  // الرخام بيقف فوق الوحدات، فمش تعارض معاها في المسقط
  const clash = k.tier === 'top' ? false
    : (wall.placed || []).some((p) => (p.tier || 'base') !== 'top' && !(offset + width <= p.offsetCm || offset >= p.offsetCm + p.widthCm));
  if (clash) return { ok: false, error: 'فيه وحدة واقفة في المكان ده' };
  const placed = {
    id: uid('pu'), kind: k.key, name: k.name, tier: k.tier,
    widthCm: width, heightCm: height, depthCm: depth,
    offsetCm: r1(offset), unitId: null,
    // تفاصيل الوحدة: عدد الدرف وتقسيمتها، اتجاه الفتح والمفصلة، والزجاج
    item: k.item || '',
    leaves: k.item ? 0 : (k.tier === 'base' || k.tier === 'tall' ? 2 : 2),
    leafWidthsCm: [],
    openDir: 'right',
    hinge: 'right',
    glass: '',
    glassBySash: [],
    sashes: 1,
    material: material || '',
    color: color || '',
    marble: marble || ''
  };
  return { ok: true, wall: { ...wall, placed: [...(wall.placed || []), placed] }, placed };
}

/** تعديل مقاس وحدة موضوعة (مع التأكد إنها لسه جوه الحيطة ومش بتزحم). */
export function resizePlaced(wall, placedId, { widthCm, heightCm, depthCm, offsetCm } = {}) {
  const len = wallLengthCm(wall);
  const target = (wall.placed || []).find((p) => p.id === placedId);
  if (!target) return { ok: false, error: 'الوحدة مش موجودة' };
  const width = widthCm == null ? target.widthCm : r1(Math.max(10, Math.min(Number(widthCm), len)));
  const offset = offsetCm == null ? target.offsetCm : r1(Math.max(0, Math.min(Number(offsetCm), len - width)));
  if (offset + width > len + 0.01) return { ok: false, error: 'الوحدة هتخرج عن الحيطة' };
  const clash = (wall.placed || []).some((p) => p.id !== placedId && !(offset + width <= p.offsetCm || offset >= p.offsetCm + p.widthCm));
  if (clash) return { ok: false, error: 'التعديل ده بيزحم وحدة تانية' };
  const placed = (wall.placed || []).map((p) => (p.id === placedId
    ? { ...p, widthCm: width, offsetCm: offset, heightCm: heightCm == null ? p.heightCm : r1(Number(heightCm)), depthCm: depthCm == null ? p.depthCm : r1(Number(depthCm)) }
    : p));
  return { ok: true, wall: { ...wall, placed } };
}

export function removePlaced(wall, placedId) {
  return { ...wall, placed: (wall.placed || []).filter((p) => p.id !== placedId) };
}

/** الوحدات الموضوعة على الأوضة كلها (بالحيطة بتاعتها). */
export function allPlaced(room) {
  const out = [];
  for (const w of room.walls || []) for (const p of w.placed || []) out.push({ ...p, wallId: w.id });
  return out;
}

/** أقرب حيطة لنقطة في المسقط (بالمسافة للسنتيمتر) — للسحب بالإصبع. */
export function nearestWall(room, x, y) {
  let best = null;
  for (const w of room.walls || []) {
    const ax = Number(w.ax), ay = Number(w.ay), bx = Number(w.bx), by = Number(w.by);
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    const px = ax + dx * t, py = ay + dy * t;
    const dist = Math.hypot(x - px, y - py);
    if (!best || dist < best.dist) best = { wallId: w.id, dist, atCm: t * Math.sqrt(len2) };
  }
  return best;
}

/**
 * تحريك وحدة موضوعة: على نفس الحيطة أو على حيطة تانية.
 * بيرجع {ok, walls, placed} — والوحدة بتحتفظ بنفس الرقم والمقاسات.
 */
export function movePlacedToWall(room, placedId, targetWallId, offsetCm) {
  const from = (room.walls || []).find((w) => (w.placed || []).some((p) => p.id === placedId));
  const target = (room.walls || []).find((w) => w.id === targetWallId);
  if (!from || !target) return { ok: false, error: 'الوحدة مش موجودة' };
  const unit = from.placed.find((p) => p.id === placedId);
  const len = wallLengthCm(target);
  if (unit.widthCm > len) return { ok: false, error: `عرض الوحدة ${unit.widthCm} سم أكبر من الحيطة (${len} سم)` };
  const offset = r1(Math.max(0, Math.min(Number(offsetCm) || 0, len - unit.widthCm)));
  const clash = (target.placed || []).some((p) => p.id !== placedId && !(offset + unit.widthCm <= p.offsetCm || offset >= p.offsetCm + p.widthCm));
  if (clash) return { ok: false, error: 'فيه وحدة واقفة في المكان ده' };
  const moved = { ...unit, offsetCm: offset };
  const walls = room.walls.map((w) => {
    if (w.id === from.id && w.id === target.id) return { ...w, placed: (w.placed || []).map((p) => (p.id === placedId ? moved : p)) };
    if (w.id === from.id) return { ...w, placed: (w.placed || []).filter((p) => p.id !== placedId) };
    if (w.id === target.id) return { ...w, placed: [...(w.placed || []), moved] };
    return w;
  });
  return { ok: true, walls, placed: moved };
}

/**
 * تشطيب الأوضة: خامة + لون تشطيب + رخامة. بيتحفظ على الأوضة وبيتطبّق على كل وحداتها،
 * عشان المسقط والـ3D والكوتيشن ياخدوا نفس الحاجة من مكان واحد.
 */
export function applyRoomFinish(room = {}, finish = {}) {
  const clean = {
    material: finish.material == null ? (room.finish || {}).material || '' : String(finish.material),
    color: finish.color == null ? (room.finish || {}).color || '' : String(finish.color),
    marble: finish.marble == null ? (room.finish || {}).marble || '' : String(finish.marble)
  };
  const walls = (room.walls || []).map((w) => ({
    ...w,
    placed: (w.placed || []).map((p) => ({ ...p, material: clean.material, color: clean.color, marble: clean.marble }))
  }));
  return { ...room, finish: clean, walls };
}
