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
        system: o.kind === 'window' || o.kind === 'balcony' ? 'sliding' : 'door'
      });
    }
  }
  return out;
}
