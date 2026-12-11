// وضع التصميم: غرفة بمقاساتها وفتحاتها، ووحدات متحطّة فيها.
// القاعدة اللي كل حاجة مبنية عليها: الوحدة اللي بتتحط في الغرفة هي نفس الوحدة
// اللي بتتحسب — نفس السجل ونفس المقاس. مفيش «رسمة» و«شغل» منفصلين،
// فالتخصيم وقايمة القص والفاتورة بيقروا من نفس المصدر.

const r2 = (n) => Math.round(n * 100) / 100;
const num = (v) => {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return Number.isFinite(n) ? n : null;
};

export const WALLS = [
  { key: 'north', name: 'الشمال' },
  { key: 'south', name: 'الجنوب' },
  { key: 'east', name: 'الشرق' },
  { key: 'west', name: 'الغرب' }
];

export const OPENING_KINDS = [
  { key: 'window', name: 'شباك' },
  { key: 'door', name: 'باب' },
  { key: 'pass', name: 'فتحة' }
];

/** غرفة جديدة. المقاسات بالسنتيمتر زي باقي البرنامج. */
export function newRoom(fields = {}) {
  const w = num(fields.widthCm);
  const d = num(fields.depthCm);
  if (!(w > 0) || !(d > 0)) throw new Error('مقاس الغرفة لازم يكون أكبر من صفر');
  return {
    id: fields.id || `room_${Date.now().toString(36)}`,
    name: (fields.name || 'غرفة').trim(),
    widthCm: w,
    depthCm: d,
    heightCm: num(fields.heightCm) || 300,
    wallColor: fields.wallColor || '#f2efe9',
    floorColor: fields.floorColor || '#d9d2c6',
    openings: fields.openings || [],
    placements: fields.placements || []
  };
}

/** فتحة في حيطة: مكانها على الحيطة بالسنتيمتر من أول الحيطة، ومقاسها. */
export function addOpening(room, fields = {}) {
  const wall = WALLS.some((w) => w.key === fields.wall) ? fields.wall : 'north';
  const width = num(fields.widthCm);
  const height = num(fields.heightCm);
  if (!(width > 0) || !(height > 0)) throw new Error('مقاس الفتحة لازم يكون أكبر من صفر');
  const wallLen = wall === 'north' || wall === 'south' ? room.widthCm : room.depthCm;
  const offset = num(fields.offsetCm) || 0;
  if (offset < 0 || offset + width > wallLen + 0.01) {
    throw new Error(`الفتحة أوسع من الحيطة (${wallLen} سم)`);
  }
  const opening = {
    id: fields.id || `op_${Date.now().toString(36)}${room.openings.length}`,
    wall, offsetCm: r2(offset), widthCm: r2(width), heightCm: r2(height),
    sillCm: num(fields.sillCm) || 0,
    kind: (OPENING_KINDS.find((k) => k.key === fields.kind) || OPENING_KINDS[0]).key,
    name: fields.name || ''
  };
  room.openings.push(opening);
  return opening;
}

/**
 * تحطّ وحدة في الغرفة: نفس سجل الوحدة (id) + مكانها ودورانها.
 * الوحدة نفسها بتفضل في أمر الشغل زي ما هي، فالفاتورة والتخصيم مابيتغيروش.
 */
export function placeUnit(room, unit, at = {}) {
  if (!unit || !unit.id) throw new Error('الوحدة لازم يكون ليها id');
  const x = num(at.xCm) || 0;
  const y = num(at.yCm) || 0;
  const existing = room.placements.find((p) => p.unitId === unit.id);
  const placement = {
    unitId: unit.id,
    wall: at.wall || null,
    xCm: r2(x), yCm: r2(y),
    rotationDeg: num(at.rotationDeg) || 0,
    // على الأرض (مطبخ، دولاب) ولا في الحيطة (شباك، باب)
    mount: at.mount || (unit.system === 'kitchen' || unit.system === 'wardrobe' ? 'floor' : 'wall')
  };
  if (existing) Object.assign(existing, placement);
  else room.placements.push(placement);
  return placement;
}

export function removeUnit(room, unitId) {
  room.placements = room.placements.filter((p) => p.unitId !== unitId);
  return room;
}

/** الوحدات المتحطّة في الغرفة، بنفس سجلات أمر الشغل. */
export function roomUnits(room, units = []) {
  const byId = new Map(units.map((u) => [u.id, u]));
  return (room.placements || [])
    .map((p) => {
      const u = byId.get(p.unitId);
      return u ? { ...u, placement: p } : null;
    })
    .filter(Boolean);
}

/** مسافة بين حاجتين في الغرفة (بالسنتيمتر) — للقياس بين أي عنصرين. */
export function measure(a, b) {
  if (!a || !b) throw new Error('محتاج نقطتين للقياس');
  const dx = (num(b.xCm) || 0) - (num(a.xCm) || 0);
  const dy = (num(b.yCm) || 0) - (num(a.yCm) || 0);
  const dz = (num(b.zCm) || 0) - (num(a.zCm) || 0);
  return r2(Math.sqrt(dx * dx + dy * dy + dz * dz));
}

/** قياس من أول حيطة لحد عنصر أو بين عنصرين — بيرجع النص اللي بيتكتب على الشاشة. */
export function measureLabel(cm) {
  const v = r2(num(cm) || 0);
  return `${v} سم`;
}

/**
 * هل الوحدة جوه الغرفة؟ بيرجع {ok, problems[]} — التحذير مش منع،
 * عشان الورشة تقدر تحط وحدة على الحيطة وهي لسه بتظبط التصميم.
 */
export function checkPlacement(room, unit, placement) {
  const problems = [];
  const w = num(unit.widthCm) || 0;
  const h = num(unit.heightCm) || 0;
  const rot = Math.abs(((num(placement.rotationDeg) || 0) % 180));
  const spanX = rot === 90 ? h : w;
  const spanY = rot === 90 ? w : h;
  if (placement.xCm < 0 || placement.xCm + spanX > room.widthCm + 0.01) problems.push('خارج عرض الغرفة');
  if (placement.yCm < 0 || placement.yCm + spanY > room.depthCm + 0.01) problems.push('خارج عمق الغرفة');
  if (h > room.heightCm) problems.push('أطول من ارتفاع الغرفة');
  for (const op of room.openings || []) {
    if (op.wall !== placement.wall) continue;
    const a1 = op.offsetCm, a2 = op.offsetCm + op.widthCm;
    const b1 = placement.xCm, b2 = placement.xCm + spanX;
    if (b1 < a2 && b2 > a1) problems.push(`على نفس حيطة الفتحة «${op.name || op.kind}»`);
  }
  return { ok: problems.length === 0, problems };
}

/** ملخّص الغرفة للعرض والتصدير. */
export function roomSummary(room, units = []) {
  const placed = roomUnits(room, units);
  return {
    name: room.name,
    size: `${room.widthCm} × ${room.depthCm} سم`,
    areaM2: r2((room.widthCm * room.depthCm) / 10000),
    openings: (room.openings || []).length,
    units: placed.length,
    unitList: placed.map((u) => ({
      id: u.id, name: u.name, system: u.system,
      size: `${u.widthCm} × ${u.heightCm}`,
      wall: u.placement.wall || 'أرض', x: u.placement.xCm, y: u.placement.yCm
    }))
  };
}
