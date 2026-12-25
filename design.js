import { arDigitsKeepingPhones, arDatesInText } from './model.js';
import { roleAr } from './stock.js';
import { recordFixedTimeline } from './video-timeline.js';
import { GAP_NAMES, isApplianceGap, isGreaseHood } from './designparts.js';
// وضع التصميم: رسم الغرفة بالوحدات على كانفس واحد، ٢D و٣D، بالسنتيمتر.
// الوحدة اللي بتتحط هنا هي نفس سجل الوحدة في أمر الشغل — نفس المقاس ونفس النوع —
// فالتكسيم وقايمة القص والفاتورة بيقروا منها على طول، مفيش نسخة تانية للشغل.

import { newRoom, addOpening, placeUnit, removeUnit, measure, WALLS, OPENING_KINDS } from './room.js';
import { render3d } from './view3d.js';
import { createKitchen3D } from './kitchen3d.js';
import { layoutUnits, isOpeningUnit, wallIndexOf, wallLengthCm, TIERS as LAYOUT_TIERS, WALL_NAMES } from './layout.js';
import { openWizard, defaultPlan, unitsFromPlan } from './wizard.js';
import { leavesForWidth } from './designs.js';

const num = (v) => {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return Number.isFinite(n) ? n : 0;
};

const COLORS = {
  floor: '#efece5', wall: '#0f3d3e', wallFill: '#f7f5f0',
  unit: '#3f7d6e', unitFill: 'rgba(63,125,110,0.18)', selected: '#b45309',
  opening: '#d97706', text: '#2a2a2a', measure: '#9b1c1c'
};

/**
 * مساحة الرسم: بنزوّم على الحيطة اللي بنشتغل عليها، فطول الحيطة يملأ عرض الكادر
 * والوحدات تترسم بمقاسها الحقيقي بالنسبة له.
 */
function viewport(canvas, room, band) {
  const pad = 26;
  const cw = canvas.clientWidth || 360;
  const wi = band && Number.isFinite(band.wallIndex) ? band.wallIndex : 0;
  const bandDep = Math.max(80, num(band && band.depthCm) || 90);
  const horizontal = wi === 0 || wi === 2;
  if (horizontal) {
    const s = (cw - pad * 2) / Math.max(60, room.widthCm);
    const ch = Math.max(190, Math.min(430, bandDep * s + pad * 2 + 26));
    const oy = wi === 0 ? pad : (ch - pad) - room.depthCm * s;
    return { w: cw, h: ch, s, ox: pad, oy, wallIndex: wi };
  }
  const s = (cw - pad * 2) / bandDep;
  const ch = Math.max(220, Math.min(470, room.depthCm * s + pad * 2));
  const ox = wi === 1 ? (cw - pad) - room.widthCm * s : pad;
  return { w: cw, h: ch, s, ox, oy: pad, wallIndex: wi };
}

/** الحيطة اللي بنزوّم عليها: الحيطة المختارة، أو اللي عليها أكتر وحدات. */
function focusWall(room, units, sel, curWall) {
  const pl = (room.placements || []);
  if (sel) { const p = pl.find((x) => x.unitId === sel.unitId); if (p) return p.wallIndex; }
  const counts = [0, 0, 0, 0];
  for (const p of pl) if (!p.opening) counts[p.wallIndex] = (counts[p.wallIndex] || 0) + 1;
  let best = 0;
  for (let i = 1; i < 4; i++) if (counts[i] > counts[best]) best = i;
  if (!counts[best] && Number.isFinite(curWall)) return curWall;
  return best;
}

/** أعمق وحدة على الحيطة — بيحدد عمق الكادر. */
function bandDepth(room, wallIndex) {
  let d = 0;
  for (const p of room.placements || []) if (p.wallIndex === wallIndex) d = Math.max(d, num(p.planD));
  return d + 34;
}

const toPx = (vp, xCm, yCm) => [vp.ox + xCm * vp.s, vp.oy + yCm * vp.s];

const SYSTEM_AR = {
  sliding: 'سحّاب', casement: 'مفصلي', door: 'باب', fixed: 'ثابت', protection: 'حماية',
  kitchen: 'مطبخ', shutter: 'ضلفة', window: 'شباك', mesh: 'سلك', screen: 'حماية'
};
const arabicName = (name, key) => {
  const n = String(name || '');
  if (n && !/^[a-z][a-z\s_-]*$/i.test(n)) return n;
  return SYSTEM_AR[String(key || n).toLowerCase()] || n || 'وحدة';
};

/** مقابض تعديل العرض (يمين/شمال الوحدة) في إحداثيات الشاشة. */
function unitHandles(vp, p) {
  const along = num(p.along), w = num(p.planW);
  const midDepth = num(p.planD) / 2;
  const point = (a) => {
    if (p.wallIndex === 1) return toPx(vp, p.xCm + num(p.planD) / 2, p.yCm + (a - num(p.yCm)));
    if (p.wallIndex === 2) return toPx(vp, p.xCm + (num(p.xCm) + w - a) - num(p.xCm), p.yCm + midDepth);
    if (p.wallIndex === 3) return toPx(vp, p.xCm + midDepth, p.yCm + (num(p.yCm) + w - a));
    return toPx(vp, p.xCm + (a - num(p.xCm)), p.yCm + midDepth);
  };
  // أبسط وأدق: نحسب من مستطيل الوحدة نفسه
  const [ax, ay] = toPx(vp, p.xCm, p.yCm);
  const [bx, by] = toPx(vp, p.xCm + num(p.planW), p.yCm + num(p.planD));
  void point; void along;
  const horizontal = p.wallIndex === 0 || p.wallIndex === 2;
  if (horizontal) return [{ x: ax, y: (ay + by) / 2, side: 'start' }, { x: bx, y: (ay + by) / 2, side: 'end' }];
  return [{ x: (ax + bx) / 2, y: ay, side: 'end' }, { x: (ax + bx) / 2, y: by, side: 'start' }];
}

/** تسمية قصيرة للوحدة: نوعها لو معروف، وإلا نوع النظام. */
function shortLabel(item, labelOf) {
  const kind = String(item.kind || item.type || '').toLowerCase();
  const map = { fridge: 'ثلاجة', washer: 'غسالة', hob: 'بوتاجاز', sink: 'حوض', rack: 'مطبقية', shelves: 'رفوف',
    hood: 'شفاط', oven: 'فرن', corner: 'زاوية', cupboard: 'دولاب', dressing: 'دريسنج', niche: 'نيش', trolley: 'ترولي', door: 'وحدة', drawers: 'أدراج' };
  if (map[kind]) return item.tier === 'wall_low' || item.tier === 'wall_high' ? `معلقة` : map[kind];
  if (item.system === 'kitchen') return 'وحدة';
  if (isApplianceGap(item)) return GAP_NAMES[item.kind] || 'مكان جهاز';
  return arabicName(labelOf ? labelOf(item) : (item.name || item.system), item.system);
}

/** مقاس الوحدة في المسقط الأفقي: العرض × عمقها في الغرفة (مش ارتفاعها). */
function unitSpan(u, placement) {
  const p = placement && placement.planW !== undefined ? placement : (u && u.placement) || {};
  if (num(p.planW) > 0 && num(p.planD) > 0) return { w: num(p.planW), d: num(p.planD) };
  const w = num(u.widthCm) || 60;
  const d = isOpeningUnit(u) ? 10 : (LAYOUT_TIERS[u.tier] ? LAYOUT_TIERS[u.tier].d : 56);
  return { w, d };
}

/** الشكل الافتراضي للبوليجون الحر (نسب من ٠ لـ١٠٠) */
const DEFAULT_POLY = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 60 }, { x: 50, y: 100 }, { x: 0, y: 60 }];

/**
 * شكل الوحدة: مستطيل (افتراضي) / قوس / دائري / بوليجون حر.
 * الشكل بيتحفظ على الوحدة نفسها (unit.shape) عشان الحصر وقايمة القص والتكلفة يقرأوه.
 *   shape.type   = 'rect' | 'arch' | 'round' | 'poly'
 *   shape.rise   = ارتفاع القوس بالسنتيمتر (للقوس)
 *   shape.points = نقاط البوليجون، نسب من ٠ لـ١٠٠ (للحر)
 */
export function unitShapeOf(u) {
  const s = (u && u.shape) || {};
  const type = (s.type === 'arch' || s.type === 'round' || s.type === 'poly') ? s.type : 'rect';
  const rawPts = Array.isArray(s.points) ? s.points : [];
  const points = rawPts.map((p) => (Array.isArray(p) ? { x: num(p[0]), y: num(p[1]) } : { x: num(p && p.x), y: num(p && p.y) }))
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  return { type, rise: Math.max(0, num(s.rise)), points: points.length >= 3 ? points : DEFAULT_POLY.slice() };
}

/** مساحة القوس التقريبية بالسنتيمتر المربع — للحصر والتكلفة */
export function unitShapeAreaCm2(u) {
  const shp = unitShapeOf(u);
  const w = num(u && u.widthCm) || 60;
  const h = num(u && u.heightCm) || 85;
  if (shp.type === 'arch') {
    const r = Math.max(2, Math.min(shp.rise || w / 2, w / 2, h * 0.9));
    return (w * (h - r)) + (Math.PI * (w / 2) * r) / 2;
  }
  if (shp.type === 'round') return Math.PI * (w / 2) * (h / 2);
  if (shp.type === 'poly') {
    let a = 0;
    const pts = shp.points;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      a += (p.x / 100) * (q.y / 100) - (q.x / 100) * (p.y / 100);
    }
    return Math.abs(a / 2) * w * h;
  }
  return w * h;
}

/** اتجاه رسم شكل الوحدة في المسقط: «فوق» الشكل بيبص ناحية الحيطة */
const SHAPE_ROT = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

/** رسم شكل الوحدة جوه مسقطها الأفقي (قوس / دائري / بوليجون) */
function drawShapeGlyph(ctx, { ax, ay, bx, by, item, shape }) {
  const wallIdx = (item && item.placement && num(item.placement.wallIndex)) || 0;
  const horizontal = wallIdx === 0 || wallIdx === 2;
  const spanW = Math.max(4, horizontal ? bx - ax : by - ay);   // على الحيطة
  const spanD = Math.max(4, horizontal ? by - ay : bx - ax);   // العمق
  const gw = spanW * 0.78, gh = Math.min(spanD * 0.62, spanW * 0.42);
  ctx.save();
  ctx.translate((ax + bx) / 2, (ay + by) / 2);
  ctx.rotate(SHAPE_ROT[wallIdx] || 0);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(20,60,60,.75)';
  ctx.setLineDash([]);
  ctx.beginPath();
  if (shape.type === 'arch') {
    const r = Math.min(gw / 2, gh * 0.55);
    ctx.moveTo(-gw / 2, gh / 2);
    ctx.lineTo(-gw / 2, -gh / 2 + r);
    ctx.quadraticCurveTo(-gw / 2, -gh / 2, -gw / 2 + r, -gh / 2);
    ctx.lineTo(gw / 2 - r, -gh / 2);
    ctx.quadraticCurveTo(gw / 2, -gh / 2, gw / 2, -gh / 2 + r);
    ctx.lineTo(gw / 2, gh / 2);
    ctx.closePath();
  } else if (shape.type === 'round') {
    ctx.ellipse(0, 0, gw / 2, gh / 2, 0, 0, Math.PI * 2);
  } else {
    shape.points.forEach((pt, i) => {
      const x = (pt.x / 100 - 0.5) * gw;
      const y = (0.5 - pt.y / 100) * gh;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.closePath();
  }
  ctx.stroke();
  ctx.restore();
}

/** رمز الوحدة في المسقط الأفقي — كل نوع برسمه، مش مستطيل فاضي. */
function frameWidthCm(item, settings) {
  const S = settings || {};
  const ps = (S.profileSystems || {})[item.profileSystem || (S.defaultProfileSystemByType || {})[item.system]] || {};
  const mm = (ps.visual && ps.visual.frameMm) || 55;
  return Number(mm) / 10;                     // مم → سم
}

function drawUnitPlan(ctx, { ax, ay, bx, by, item, scale = 1, settings = null }) {
  const w = bx - ax, h = by - ay;
  const key = `${item.system || ''} ${item.kind || ''} ${item.type || ''}`.toLowerCase();
  const cx = (ax + bx) / 2, cy = (ay + by) / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(20,60,60,.55)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([]);

  // وحدة مش مستطيلة: بتترسم بشكلها (قوس / دائري / بوليجون) بدل رموز المستطيل
  const shp = unitShapeOf(item);
  if (shp.type !== 'rect') { drawShapeGlyph(ctx, { ax, ay, bx, by, item, shape: shp }); ctx.restore(); return; }

  // الحلق بعرضه الحقيقي من إعدادات القطاع (٥٥ مم افتراضي) + خط الزجاج جواه
  const fpx = frameWidthCm(item, settings) * (scale || 1);
  const kitchenUnit = item.tier != null || /kitchen|مطبخ/.test(String(item.system || ''));
  if (!kitchenUnit && fpx > 1.5 && w > 2.4 * fpx && h > 2.4 * fpx) {
    ctx.strokeRect(ax + fpx, ay + fpx, w - 2 * fpx, h - 2 * fpx);
    ctx.setLineDash([3, 2]);
    ctx.strokeRect(ax + fpx * 1.15, ay + fpx * 1.15, w - 2.3 * fpx, h - 2.3 * fpx);
    ctx.setLineDash([]);
  }

  const isKitchenTier = item.tier && item.tier !== 'base';
  if (isKitchenTier) {
    // وحدات معلقة: خط متقطع عشان تبان فوق الأرضية
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(ax + 3, ay + 3, w - 6, h - 6);
    ctx.setLineDash([]);
    return ctx.restore();
  }
  const leaves = Math.max(1, Number(item.leaves) || 1);
  const vertical = h > w;
  // كل رموز الوحدة جوه حدودها
  ctx.save();
  ctx.beginPath();
  ctx.rect(ax + 1, ay + 1, Math.max(1, w - 2), Math.max(1, h - 2));
  ctx.clip();

  if (/سحّاب|sliding|slide/.test(key)) {
    // شباك سحّاب: ضلفتين متوازيتين متزحلقتين
    const half = (vertical ? h : w) / 2;
    for (let i = 0; i < Math.min(2, Math.max(2, leaves)); i++) {
      const off = i === 0 ? -2 : 2;
      ctx.beginPath();
      if (vertical) { ctx.moveTo(cx + off, ay + i * half); ctx.lineTo(cx + off, ay + (i + 1) * half); }
      else { ctx.moveTo(ax + i * half, cy + off); ctx.lineTo(ax + (i + 1) * half, cy + off); }
      ctx.stroke();
    }
  } else if (/مفصلي|casement|door|باب|شباك|window|ضلفة/.test(key)) {
    // مفصلي/باب: قوس الفتح على اتجاه المفصلة (يمين/شمال)
    const hingeLeft = String(item.opensFrom || 'right') !== 'right';
    const hx = hingeLeft ? ax + 4 : bx - 4;
    const r = Math.max(6, Math.min(Math.min(w, h) * 0.45, hingeLeft ? bx - hx - 5 : hx - ax - 5, h - 10));
    ctx.beginPath();
    if (hingeLeft) ctx.arc(hx, by - 4, r, -Math.PI / 2, 0);
    else ctx.arc(hx, by - 4, r, Math.PI, Math.PI * 1.5, true);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx, by - 4);
    ctx.lineTo(hingeLeft ? hx + r : hx - r, by - 4);
    ctx.stroke();
  } else if (/ثابت|fixed/.test(key)) {
    // ثابت: زجاج في حلق — خطين متوازيين
    ctx.beginPath();
    ctx.moveTo(ax + 4, ay + 4); ctx.lineTo(bx - 4, ay + 4);
    ctx.moveTo(ax + 4, ay + 7); ctx.lineTo(bx - 4, ay + 7);
    ctx.stroke();
  } else if (/حماي|protection|screen|سلك/.test(key)) {
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(ax + 4, ay + 4, w - 8, h - 8);
    ctx.setLineDash([]);
  } else if (/ثلاج|غسال|فرن|مايكرو|fridge|washer|oven|micro/.test(key)) {
    // جهاز: مربع مقسوم قطريًا
    ctx.beginPath();
    ctx.moveTo(ax + 3, ay + 3); ctx.lineTo(bx - 3, by - 3);
    ctx.moveTo(bx - 3, ay + 3); ctx.lineTo(ax + 3, by - 3);
    ctx.stroke();
  } else if (/حوض|sink/.test(key)) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.min(w * 0.30, 26), Math.min(h * 0.26, 18), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (/ادراج|أدراج|drawer/.test(key)) {
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath();
      if (vertical) { ctx.moveTo(ax + 3, ay + (h * i) / 3); ctx.lineTo(bx - 3, ay + (h * i) / 3); }
      else { ctx.moveTo(ax + (w * i) / 3, ay + 3); ctx.lineTo(ax + (w * i) / 3, by - 3); }
      ctx.stroke();
    }
  } else if (/دريسنج|dressing|مراي/.test(key)) {
    ctx.beginPath();
    ctx.moveTo(ax + 4, ay + 4); ctx.lineTo(ax + 4, by - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 4, ay + 4); ctx.lineTo(bx - 4, by - 4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function draw2d(ctx, vp, room, units, sel, measureLine, labelOf, settings) {
  const { w, h } = vp;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);

  const [x0, y0] = toPx(vp, 0, 0);
  const [x1, y1] = toPx(vp, room.widthCm, room.depthCm);

  // الأرض
  ctx.fillStyle = COLORS.floor;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  // الحيطة
  ctx.strokeStyle = COLORS.wall;
  ctx.lineWidth = 5;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);

  // الفتحات على الحيطة
  for (const op of room.openings || []) {
    ctx.strokeStyle = COLORS.opening;
    ctx.lineWidth = 7;
    ctx.beginPath();
    if (op.wall === 'north') { const [a] = toPx(vp, op.offsetCm, 0), [b] = toPx(vp, op.offsetCm + op.widthCm, 0); ctx.moveTo(a, y0); ctx.lineTo(b, y0); }
    else if (op.wall === 'south') { const [a] = toPx(vp, op.offsetCm, 0), [b] = toPx(vp, op.offsetCm + op.widthCm, 0); ctx.moveTo(a, y1); ctx.lineTo(b, y1); }
    else if (op.wall === 'west') { const [, a] = toPx(vp, 0, op.offsetCm), [, b] = toPx(vp, 0, op.offsetCm + op.widthCm); ctx.moveTo(x0, a); ctx.lineTo(x0, b); }
    else { const [, a] = toPx(vp, 0, op.offsetCm), [, b] = toPx(vp, 0, op.offsetCm + op.widthCm); ctx.moveTo(x1, a); ctx.lineTo(x1, b); }
    ctx.stroke();
  }

  // الوحدات (مقصوصة على حدود الغرفة، فأي زيادة بتترسم جوّه الحد بلون تحذير)
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, x1 - x0, y1 - y0);
  ctx.clip();
  // الفتحات اللي جاية كوحدات (شباك/باب): بتترسم على الحيطة نفسها مش مستطيل جوه الغرفة
  for (const item of units) {
    const p = item.placement;
    if (!p || !p.opening) continue;
    const isSel = sel && sel.unitId === item.id;
    const [ax, ay] = toPx(vp, p.xCm, p.yCm);
    const [bx, by] = toPx(vp, p.xCm + num(p.planW), p.yCm + num(p.planD));
    let x1 = ax, y1 = ay, x2 = bx, y2 = by;
    if (p.wallIndex === 0) { y1 = ay; y2 = ay; x1 = ax; x2 = bx; }
    else if (p.wallIndex === 2) { y1 = by; y2 = by; x1 = bx; x2 = ax; }
    else if (p.wallIndex === 1) { x1 = bx; x2 = bx; y1 = ay; y2 = by; }
    else { x1 = ax; x2 = ax; y1 = ay; y2 = by; }
    ctx.save();
    ctx.strokeStyle = isSel ? COLORS.selected : COLORS.opening;
    ctx.lineWidth = isSel ? 9 : 7;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
    const label = arabicName(labelOf ? labelOf(item) : (item.name || item.kind || item.system), item.system);
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width;
    const lx = (ax + bx) / 2;
    const ly = p.wallIndex === 0 ? ay + 15 : p.wallIndex === 2 ? by - 7 : (ay + by) / 2;
    if (Math.hypot(bx - ax, by - ay) >= tw + 6) {
      ctx.fillStyle = COLORS.text;
      if (p.wallIndex === 1) { ctx.save(); ctx.translate(lx - 15, ly); ctx.rotate(-Math.PI / 2); ctx.fillText(label, 0, 0); ctx.restore(); }
      else if (p.wallIndex === 3) { ctx.save(); ctx.translate(lx + 15, ly); ctx.rotate(-Math.PI / 2); ctx.fillText(label, 0, 0); ctx.restore(); }
      else ctx.fillText(label, lx, ly);
    }
  }

  for (const item of units) {
    const p = item.placement;
    if (!p || p.opening) continue;
    const span = unitSpan(item, p);
    const horizontal = p.wallIndex === 0 || p.wallIndex === 2;
    const wAlong = num(p.planW) || span.w;
    const dep = num(p.planD) || span.d;
    const wallLen = wallLengthCm(p.wallIndex, room);
    // الوحدة اللي عدّت آخر الحيطة بتتقص عند الحد وتترسم بلون تحذير
    const startA = Math.max(0, num(p.along));
    const endA = Math.min(wallLen, num(p.along) + wAlong);
    const over = num(p.along) + wAlong > wallLen + 0.5 || num(p.along) < -0.5;
    const wClamped = Math.max(1, endA - startA);
    let rx = num(p.xCm), ry = num(p.yCm), rw = wAlong, rd = dep;
    if (horizontal) {
      rx = startA; rw = wClamped;
      ry = p.wallIndex === 0 ? 0 : num(room.depthCm) - dep;
    } else {
      ry = startA; rd = wClamped;
      rx = p.wallIndex === 1 ? num(room.widthCm) - dep : 0;
    }
    const [ax, ay] = toPx(vp, rx, ry);
    const [bx, by] = toPx(vp, rx + rw, ry + rd);
    const isSel = sel && sel.unitId === item.id;
    const hanging = p.tier === 'wall_low' || p.tier === 'wall_high';
    ctx.save();
    ctx.setLineDash(hanging ? [6, 4] : []);
    if (over) {
      ctx.fillStyle = 'rgba(155,28,28,0.16)';
      ctx.strokeStyle = COLORS.measure;
      ctx.lineWidth = isSel ? 3 : 2;
    } else {
      ctx.fillStyle = isSel ? 'rgba(180,83,9,0.22)' : (hanging ? 'rgba(63,125,110,0.10)' : COLORS.unitFill);
      ctx.strokeStyle = isSel ? COLORS.selected : COLORS.unit;
      ctx.lineWidth = isSel ? 3 : 2;
    }
    ctx.fillRect(ax, ay, bx - ax, by - ay);
    ctx.strokeRect(ax, ay, bx - ax, by - ay);
    drawUnitPlan(ctx, { ax, ay, bx, by, item, scale: vp.s, settings });
    ctx.restore();
    const label = shortLabel(item, labelOf);
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width;
    if (bx - ax >= tw + 10 && bx - ax >= 62) {
      ctx.fillStyle = COLORS.text;
      ctx.fillText(label, (ax + bx) / 2, by + 12);
    }
    if (isSel) {
      // مقابض تعديل العرض على حرفي الوحدة
      const hs = 7;
      ctx.save();
      ctx.setLineDash([]);
      ctx.fillStyle = COLORS.selected;
      for (const h of unitHandles(vp, p)) {
        ctx.fillRect(h.x - hs, h.y - hs, hs * 2, hs * 2);
      }
      ctx.restore();
    }
  }

  ctx.restore();

  // القياس
  if (measureLine) {
    const [a, b] = measureLine;
    const [ax, ay] = toPx(vp, a.xCm, a.yCm);
    const [bx, by] = toPx(vp, b.xCm, b.yCm);
    ctx.strokeStyle = COLORS.measure;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = COLORS.measure;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`${Math.round(measure(a, b))} سم`, (ax + bx) / 2, (ay + by) / 2 - 6);
  }

  // المقاسات
  ctx.fillStyle = COLORS.text;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${room.widthCm} سم`, (x0 + x1) / 2, y0 - 10);
  ctx.save();
  ctx.translate(x0 - 12, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`${room.depthCm} سم`, 0, 0);
  ctx.restore();
}

/** ٣D: كاميرا بمنظور، إضاءة ناعمة، خامات حقيقية وظل — من app/view3d.js */
function draw3d(ctx, vp, room, units, sel, settings) {
  return render3d(ctx, { room, units, settings: settings || {}, selectedId: sel && sel.unitId },
    { w: vp.w, h: vp.h, shadow: true });
}

/**
 * شاشة التصميم: بتربط نفسها بالكانفس والأزرار اللي في الصفحة.
 * opts: { order, onChange(design), onSelect(unitId) }
 */
export function mountDesign(root, opts) {
  const { order, onChange, labelOf } = opts;
  const cutListOf = typeof opts.cutList === 'function' ? opts.cutList : null;
  const design = order.design && order.design.room ? order.design : null;
  const room = design ? design.room : newRoom({ name: 'الغرفة', widthCm: 400, depthCm: 350, heightCm: 300 });
  if (!room.placements) room.placements = [];

  /** توزيع الوحدات على الحيطة تلقائي — نفس التوزيع اللي الـ٣D بيقراه. */
  let roomWarnings = [];
  function applyLayout() {
    const { items, warnings } = layoutUnits(order.units || [], room);
    // الوحدة العلوية بتقعد فوق الرخام: بنحسب أعلى وحدة أرضية على الحيطة ونحط العلوية فوقها.
    // من غير `zCm` الراسم بيرسمها على الأرض فتختفي ورا السفلية.
    const baseTopOf = (wallIndex) => Math.max(0, ...items
      .filter((x) => x.wallIndex === wallIndex && x.tier === 'base')
      .map((x) => Number(x.unit.heightCm) || 85)) || 85;
    room.placements = items.map((it) => ({
      unitId: it.unit.id,
      wall: it.wallIndex + 1,
      wallIndex: it.wallIndex,
      along: Math.round(it.along * 10) / 10,
      tier: it.tier,
      opening: it.opening,
      planW: Math.round(it.width * 10) / 10,
      planD: Math.round(it.depth * 10) / 10,
      xCm: Math.round(it.xCm * 10) / 10,
      yCm: Math.round(it.yCm * 10) / 10,
      rotationDeg: it.wallIndex === 1 || it.wallIndex === 3 ? 90 : 0,
      // فراغ ٥٥ سم بين الرخام والوحدات العلوية (البازار) — من غيره الشكل دولاب مش مطبخ.
      zCm: it.tier === 'wall_low' || it.tier === 'wall_high' ? baseTopOf(it.wallIndex) + 4 + 55 : 0,
      mount: it.opening || it.tier === 'wall_low' || it.tier === 'wall_high' ? 'wall' : 'floor'
    }));
    roomWarnings = warnings;
    if (order.design && order.design.room) order.design.room = room;
  }
  applyLayout();


  const canvas = root.querySelector('#designCanvas');
  const ctx = canvas.getContext('2d');

  // تحذير واضح لو الوحدات أطول من الحيطة
  const warnEl = document.createElement('div');
  warnEl.id = 'designWarn';
  warnEl.style.cssText = 'display:none;margin:0 0 8px;padding:10px 12px;border-radius:10px;background:#fff4e5;border:1px solid #e8c9a0;color:#7a4a10;font-size:13px;line-height:1.8';
  canvas.insertAdjacentElement('beforebegin', warnEl);
  const paintWarnings = () => {
    if (!roomWarnings.length) { warnEl.style.display = 'none'; warnEl.textContent = ''; return; }
    warnEl.style.display = 'block';
    warnEl.innerHTML = `<b>⚠ الوحدات مش داخلة على الحيطة</b><br>${roomWarnings.map((w) => `<span>${w}</span>`).join('<br>')}`;
  };

  // ===== شريط الأنواع: دوسة واحدة تضيف وحدة على الحيطة =====
  const DEFAULT_TYPES = [
    // أجهزة
    { key: 'fridge',   name: 'ثلاجة',    kind: 'fridge',   widthCm: 70, heightCm: 180, tier: 'tall' },
    { key: 'washer',   name: 'غسالة',    kind: 'washer',   widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'hob',      name: 'بوتاجاز',  kind: 'hob',      widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'sink',     name: 'حوض',      kind: 'sink',     widthCm: 80, heightCm: 85,  tier: 'base' },
    { key: 'oven',     name: 'فرن',      kind: 'oven',     widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'hood',     name: 'شفاط',     kind: 'hood',     widthCm: 60, heightCm: 70,  tier: 'wall_low' },
    { key: 'micro',    name: 'مايكروويف', kind: 'microwave', widthCm: 60, heightCm: 45, tier: 'wall_low' },
    // قواعد الأجهزة: الوحدة اللي الجهاز بيقف عليها/فيها — غير الجهاز نفسه
    { key: 'base_dispenser', name: 'قاعدة الديسبنسر', kind: 'base_dispenser', widthCm: 30, heightCm: 85, tier: 'base', depthCm: 60 },
    { key: 'base_fridge',    name: 'قاعدة الثلاجة',   kind: 'base_fridge',    widthCm: 70, heightCm: 85, tier: 'base', depthCm: 65 },
    { key: 'base_washer',    name: 'قاعدة الغسالة',   kind: 'base_washer',    widthCm: 60, heightCm: 85, tier: 'base', depthCm: 60 },
    { key: 'base_stove',     name: 'قاعدة البوتاجاز', kind: 'base_stove',     widthCm: 60, heightCm: 85, tier: 'base', depthCm: 60 },
    // وحدات أرضية
    { key: 'unit60',   name: 'وحدة ٦٠',  kind: 'door',     widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'chalkboard', name: 'السبورة', kind: 'chalkboard', widthCm: 60, heightCm: 60, tier: 'wall_low', depthCm: 8 },
    { key: 'shoe_rack',  name: 'الجزامة', kind: 'shoe_rack',  widthCm: 80, heightCm: 85, tier: 'base', depthCm: 35 },
    { key: 'unit90',   name: 'وحدة ٩٠',  kind: 'door',     widthCm: 90, heightCm: 85,  tier: 'base' },
    { key: 'unit120',  name: 'وحدة ١٢٠', kind: 'door',     widthCm: 120, heightCm: 85, tier: 'base' },
    { key: 'drawers',  name: 'أدراج',    kind: 'drawers',  widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'corner',   name: 'زاوية',    kind: 'corner',   widthCm: 90, heightCm: 85,  tier: 'base' },
    { key: 'trolley',  name: 'ترولي',    kind: 'trolley',  widthCm: 60, heightCm: 85,  tier: 'base' },
    // معلقة
    { key: 'wall60',   name: 'معلقة ٦٠', kind: 'door',     widthCm: 60, heightCm: 70,  tier: 'wall_low' },
    { key: 'wall90',   name: 'معلقة ٩٠', kind: 'door',     widthCm: 90, heightCm: 70,  tier: 'wall_low' },
    { key: 'rack',     name: 'مطبقية',   kind: 'rack',     widthCm: 60, heightCm: 70,  tier: 'wall_low' },
    { key: 'shelves',  name: 'رفوف',     kind: 'shelves',  widthCm: 90, heightCm: 70,  tier: 'wall_low' },
    { key: 'niche',    name: 'نيش',      kind: 'niche',    widthCm: 60, heightCm: 60,  tier: 'wall_high' },
    // دواليب
    { key: 'tall60',   name: 'دولاب ٦٠', kind: 'cupboard', widthCm: 60, heightCm: 200, tier: 'tall' },
    { key: 'tall90',   name: 'دولاب ٩٠', kind: 'cupboard', widthCm: 90, heightCm: 200, tier: 'tall' }
  ];
  const K = (opts.settings && opts.settings.kitchen) || {};
  const unitTypes = () => {
    const saved = Array.isArray(K.unitTypes) ? K.unitTypes : [];
    return DEFAULT_TYPES.map((d) => {
      const hitType = saved.find((x) => x && x.key === d.key);
      return hitType ? { ...d, widthCm: num(hitType.widthCm) || d.widthCm, heightCm: num(hitType.heightCm) || d.heightCm } : d;
    });
  };
  const saveTypes = (list) => {
    if (!opts.settings) return;
    opts.settings.kitchen = { ...(opts.settings.kitchen || {}), unitTypes: list };
    if (opts.onSettings) opts.onSettings(list);
  };

  let curWall = 0;
  let dragType = null;
  let selToolsEl = null;

  // الشريط ده (أنواع الوحدات + الحيطة + المقاسات) بيتبني بس لو الشاشة طالباه.
  // الشاشة البسيطة (تصميم المطبخ) مش محتاجاه: الوحدات بتتوزّع لوحدها من الطول.
  const wantTypeBar = opts.typeBar !== false;
  const typesCard = wantTypeBar ? document.createElement('div') : null;
  if (typesCard) {
  typesCard.className = 'card';
  typesCard.style.cssText = 'margin-top:10px;padding:10px';
  typesCard.innerHTML = `
    <div id="typeRow" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch"></div>
    <div style="display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap">
      <span class="muted" style="font-size:12px">الحيطة:</span>
      <span id="wallRow" style="display:flex;gap:6px"></span>
      <button class="btn" id="fillWall" style="font-size:12px">ملء الحيطة</button>
      <button class="btn primary" id="wizBtn" style="margin-inline-start:auto;font-size:12px">مساعد التصميم</button>
      <button class="btn" id="typeCfg" style="font-size:12px">⚙ المقاسات</button>
    </div>
    <div id="selTools" style="margin-top:8px;display:none;gap:8px;align-items:center">
      <span class="muted" id="selToolsName" style="font-size:12px"></span>
      <button class="btn" id="wMinus" style="min-width:44px">−</button>
      <b id="wVal" style="min-width:56px;text-align:center"></b>
      <button class="btn" id="wPlus" style="min-width:44px">+</button>
      <button class="btn danger" id="delSel" style="margin-inline-start:auto">شيل</button>
    </div>
    <div id="shapeBox" style="margin-top:8px;display:none;gap:6px;align-items:center;flex-wrap:wrap">
      <span class="muted" style="font-size:12px">الشكل:</span>
      <span id="shapeRow" style="display:flex;gap:6px"></span>
      <span id="shapeOpts" style="display:flex;gap:6px;align-items:center"></span>
    </div>
    <div id="typeCfgBox" hidden style="margin-top:8px"></div>`;
  const canvasCard = canvas.closest('.card') || canvas;
  canvasCard.insertAdjacentElement('afterend', typesCard);
  }

  const typeRow = typesCard && typesCard.querySelector('#typeRow');
  const wallRow = typesCard && typesCard.querySelector('#wallRow');
  const selTools = typesCard && typesCard.querySelector('#selTools');
  const cfgBox = typesCard && typesCard.querySelector('#typeCfgBox');
  const shapeBox = typesCard && typesCard.querySelector('#shapeBox');
  const shapeRow = typesCard && typesCard.querySelector('#shapeRow');
  const shapeOpts = typesCard && typesCard.querySelector('#shapeOpts');
  const SHAPE_NAMES = [['rect', 'مستطيل'], ['arch', 'قوس'], ['round', 'دائري'], ['poly', 'حر']];

  function paintShape(u) {
    if (!shapeBox) return;
    if (!u) { shapeBox.style.display = 'none'; return; }
    shapeBox.style.display = 'flex';
    const shp = unitShapeOf(u);
    shapeRow.innerHTML = SHAPE_NAMES.map(([k, n]) => `<button class="btn" data-shape-type="${k}" aria-pressed="${shp.type === k}" style="min-width:auto;padding:6px 10px;font-size:12px">${n}</button>`).join('');
    shapeOpts.innerHTML = shp.type === 'arch'
      ? `<span class="muted" style="font-size:12px">ارتفاع القوس</span><input data-shape-opt="rise" type="text" inputmode="decimal" value="${Math.round(shp.rise || (num(u.widthCm) || 60) / 2)}" style="width:72px;min-height:36px">`
      : shp.type === 'poly'
        ? `<input data-shape-opt="points" value="${shp.points.map((pt) => `${Math.round(pt.x)},${Math.round(pt.y)}`).join(' ')}" style="min-width:190px;min-height:36px;font-size:12px" placeholder="0,0 100,0 100,60 50,100 0,60">`
        : '';
  }

  /** تغيير شكل الوحدة — بيتحفظ على الوحدة عشان الحصر والقص */
  function setShape(unitId, type) {
    const u = (order.units || []).find((x) => x.id === unitId);
    if (!u) return;
    const cur = unitShapeOf(u);
    if (type === 'rect') delete u.shape;
    else u.shape = { type, rise: cur.rise || Math.round((num(u.widthCm) || 60) / 2), points: cur.points };
    reset3d();
    paintSelTools();
    render();
    persistUnits();
    if (opts.onSelect) opts.onSelect(u.id);
  }

  function paintTypes() {
    if (!typeRow || !wallRow) return;
    typeRow.innerHTML = unitTypes().map((t) => `<button class="btn" data-type="${t.key}" draggable="true" style="flex:0 0 auto;white-space:nowrap">${t.name}<span class="muted" style="font-size:11px"> ${t.widthCm}${t.heightCm ? '×' + t.heightCm : ' سم عرض'}</span></button>`).join('');
    wallRow.innerHTML = WALL_NAMES.map((n, i) => `<button class="btn" data-wall="${i}" aria-pressed="${i === curWall}" style="min-width:auto;padding:6px 10px;font-size:12px">${n}</button>`).join('');
  }
  paintTypes();

  const persistUnits = () => {
    persist();
    if (opts.onUnitsChange) opts.onUnitsChange(order.units || []);
  };

  function addUnit(typeKey, atAlong) {
    const t = unitTypes().find((x) => x.key === typeKey);
    if (!t) return;
    const u = {
      id: `k_${Date.now().toString(36)}${Math.floor(Math.random() * 900 + 100)}`,
      system: 'kitchen',
      kind: t.kind,
      ...(t.source ? { sizeSource: t.source } : {}),
      widthCm: t.widthCm,
      heightCm: t.heightCm,
      // العمق الافتراضي لكل نوع (قواعد الأجهزة والسبورة والجزامة ليها أعماق مختلفة)
      ...(t.depthCm ? { depthCm: t.depthCm } : {}),
      tier: t.tier,
      wall: curWall + 1,
      // عدد الدرف من عرض الوحدة (قاعدة الورشة): ٧٥ سم وأكثر = درفتين، أقل = درفة
      leaves: leavesForWidth(t.widthCm),
      drawers: 0,
      color: '',
      opensFrom: 'right',
      createdAt: new Date().toISOString()
    };
    // قرار مينا: الوحدة الجديدة تاخد القطاع واللون الافتراضيين من الإعدادات عشان تطلع
    // مسعّرة من أول لحظة. مفيش قطاع مسجّل؟ تفضل فاضية والسعر «مش متسجل» — مفيش قطاع وهمي.
    // الأجهزة (بوتاجاز/تلاجة/شفاط) مكان محجوز مش تصنيع، فمالهاش قطاع.
    if (!isApplianceGap(u) && !isGreaseHood(u)) {
      const S = opts.settings || {};
      const systems = Object.entries(S.profileSystems || {});
      // «أول قطاع» في الإعدادات ممكن يكون القطاع المرجعي (مثال منشور) من غير سعر — وقتها
      // السعر يفضل «مش متسجل» وكأننا ما عملنا حاجة. الافتراضي = أول قطاع **ليه سعر مسجّل**،
      // ولو مفيش ولا واحد مسعّر نرجع لأول قطاع زي ما هو.
      // قرار مينا: الافتراضي = أول قطاع **بيدعم النوع ده وعنده تخصيم مسجّل للنوع/عدد الدرف**،
      // عشان الوحدة تتسعّر لوحدها من غير أي خطوة. مفيش مؤهل؟ بنستخدم قطاع وحدات الأمر
      // (أو أول قطاع) والوحدة تتضاف عادي والسعر يفضل «مش متسجل» — الإسكتش مايتقفلش أبدًا.
      const leavesKey = String(u.leaves || 1);
      const hasRules = (p) => !!(p && p.rules && p.rules[u.system] && p.rules[u.system][leavesKey]);
      const suitsType = (p) => {
        const suits = Array.isArray(p && p.suits) ? p.suits : [];
        return !suits.length || suits.includes(u.system);
      };
      const qualified = systems.find(([, p]) => suitsType(p) && hasRules(p));
      const inOrder = (order.units || []).map((x) => x && x.profileSystem).find(Boolean);
      const firstSystem = (qualified ? qualified[0] : (inOrder || (systems[0] ? systems[0][0] : ''))) || '';
      if (firstSystem) {
        u.profileSystem = firstSystem;
        const fins = ((S.profileSystems || {})[firstSystem] || {}).finishes;
        u.color = (Array.isArray(fins) && fins[0] && fins[0].name) || 'أبيض';
      }
    }
    order.units = order.units || [];
    if (isApplianceGap(u)) u.applianceGap = true;
    if (isGreaseHood(u)) {
      const stoves = layoutUnits(order.units, room).items.filter(p => p.unit.kind === 'hob');
      const same = stoves.filter(p => p.wallIndex === curWall);
      const candidates = same.length ? same : stoves.length === 1 ? stoves : [];
      const target = Number.isFinite(atAlong) ? atAlong : 0;
      const stove = candidates.sort((a,b) => Math.abs(a.along + a.width / 2 - target) - Math.abs(b.along + b.width / 2 - target))[0];
      if (stove) { curWall = stove.wallIndex; u.wall = curWall + 1; u.applianceAnchorId = stove.unit.id; }
      if (Number.isFinite(atAlong)) u.anchorCm = atAlong;
    }
    order.units.push(u);
    if (Number.isFinite(atAlong)) {
      // الوحدة تتحط مكان ما اترمت على الحيطة مش في الآخر
      u.wall = curWall + 1;
      const wall = curWall;
      const onWall = order.units.filter((x) => wallIndexOf(x) === wall);
      const others = onWall.filter((x) => x.id !== u.id);
      const now = layoutUnits(order.units, room).items;
      const centerOf = (x) => {
        const it = now.find((i) => i.unit.id === x.id);
        return it ? it.along + it.width / 2 : 0;
      };
      let insertAt = 0;
      for (const o of others) if (centerOf(o) < atAlong) insertAt++;
      const newOrder = others.slice();
      newOrder.splice(insertAt, 0, u);
      let k = 0;
      for (let i = 0; i < order.units.length; i++) if (wallIndexOf(order.units[i]) === wall) order.units[i] = newOrder[k++];
    }
    applyLayout();
    sel = { unitId: u.id };
    render();
    persistUnits();
    if (opts.onSelect) opts.onSelect(u.id);
  }


  /** مساعد التصميم: بيبني الوحدات من إجابات الويزارد، والرسم بيتحدّث في كل خطوة. */
  function previewFromPlan(plan) {
    order.design = order.design || {};
    order.design.kitchenPlan = plan;
    const kept = (order.units || []).filter((u) => !String(u.id || '').startsWith('wz_'));
    order.units = kept.concat(unitsFromPlan(plan));
    applyLayout();
    render();
  }
  function openPlanWizard() {
    const plan = (order.design && order.design.kitchenPlan) || defaultPlan(room);
    openWizard({
      plan,
      onPreview: previewFromPlan,
      onFinish: (finalPlan) => {
        previewFromPlan(finalPlan);
        persistUnits();
        if (opts.onSelect) opts.onSelect(null);
      }
    });
  }


  /** ملء الحيطة: بيضيف وحدات ٦٠ لحد آخر الحيطة. */
  function fillWall() {
    const wall = curWall;
    const len = wallLengthCm(wall, room);
    let used = 0;
    for (const p of room.placements || []) if (p.wallIndex === wall) used = Math.max(used, num(p.along) + num(p.planW));
    let guard = 0;
    while (len - used >= 60 && guard < 20) {
      const before = (order.units || []).length;
      addUnit('unit60');
      const after = (order.units || []).length;
      if (after === before) break;
      used += 60;
      guard += 1;
    }
  }

  function resizeSel(delta) {
    if (!sel) return;
    const u = (order.units || []).find((x) => x.id === sel.unitId);
    if (!u) return;
    const p = room.placements.find((x) => x.unitId === u.id);
    const next = Math.max(20, Math.min(400, Math.round((num(u.widthCm) || 60) + delta)));
    u.widthCm = next;
    if (p) p.manualWidth = true;
    applyLayout();
    render();
    persistUnits();
    if (opts.onSelect) opts.onSelect(u.id);
  }

  function paintSelTools() {
    if (!selToolsEl) return;
    const u = sel && (order.units || []).find((x) => x.id === sel.unitId);
    if (!u) { selToolsEl.style.display = 'none'; paintShape(null); return; }
    selToolsEl.style.display = 'flex';
    const delSel = typesCard && typesCard.querySelector('#delSel');
    if (delSel) delSel.style.display = mode === '3d' && kitchenOf().supported ? 'none' : '';
    const name = u.kind === 'fridge' ? 'ثلاجة' : u.kind === 'washer' ? 'غسالة' : u.kind === 'hob' ? 'بوتاجاز'
      : u.kind === 'sink' ? 'حوض' : u.kind === 'rack' ? 'مطبقية' : u.tier === 'wall_low' || u.tier === 'wall_high' ? 'معلقة' : 'وحدة';
    selToolsEl.querySelector('#selToolsName').textContent = `${name} · ${u.tier === 'tall' ? 'دولاب' : u.tier === 'base' ? 'أرضية' : 'معلقة'}`;
    selToolsEl.querySelector('#wVal').textContent = `${Math.round(num(u.widthCm))} سم`;
    paintShape(u);
  }
  selToolsEl = selTools;

  if (typeRow) typeRow.addEventListener('dragstart', (ev) => {
    const chip = ev.target.closest('[data-type]');
    if (!chip) return;
    dragType = chip.dataset.type;
    try { ev.dataTransfer.setData('text/plain', dragType); } catch (e) { void e; }
  });
  canvas.addEventListener('dragover', (ev) => { ev.preventDefault(); });
  canvas.addEventListener('drop', (ev) => {
    ev.preventDefault();
    const key = dragType || (ev.dataTransfer && ev.dataTransfer.getData('text/plain'));
    if (!key) return;
    const [px, py] = local(ev);
    const vp = canvas._vp;
    const along = alongOfPoint(vp, focusWall(room, units(), sel, curWall), px, py);
    curWall = focusWall(room, units(), sel, curWall);
    addUnit(key, Math.max(0, along));
  });

  if (typesCard) typesCard.addEventListener('click', (ev) => {
    const tBtn = ev.target.closest('[data-type]');
    if (tBtn) { addUnit(tBtn.dataset.type); return; }
    const sBtn = ev.target.closest('[data-shape-type]');
    if (sBtn && sel) { setShape(sel.unitId, sBtn.dataset.shapeType); return; }
    const wBtn = ev.target.closest('[data-wall]');
    if (wBtn) { curWall = Number(wBtn.dataset.wall) || 0; paintTypes(); return; }
    if (ev.target.closest('#wizBtn')) { openPlanWizard(); return; }
    if (ev.target.closest('#fillWall')) { fillWall(); return; }
    if (ev.target.closest('#wMinus')) { resizeSel(-5); return; }
    if (ev.target.closest('#wPlus')) { resizeSel(5); return; }
    if (ev.target.closest('#delSel')) { apiDelete(); return; }
    if (ev.target.closest('#typeCfg')) {
      cfgBox.hidden = !cfgBox.hidden;
      if (!cfgBox.hidden) {
        cfgBox.innerHTML = `<p class="muted" style="font-size:12px;margin:0 0 6px">مقاسات افتراضية لكل نوع (سم) — بتتغير في الإعدادات</p>
          ${unitTypes().map((t) => `<div class="row" style="align-items:center;margin-bottom:6px">
            <div style="flex:0 0 80px;font-size:13px">${t.name}</div>
            <div style="flex:1"><input type="text" inputmode="decimal" data-tkey="${t.key}" data-dim="w" value="${t.widthCm}" style="min-height:40px"></div>
            <div style="flex:1"><input type="text" inputmode="decimal" data-tkey="${t.key}" data-dim="h" value="${t.heightCm}" style="min-height:40px"></div>
          </div>`).join('')}`;
      }
    }
  });
  if (cfgBox) cfgBox.addEventListener('change', (ev) => {
    const inp = ev.target.closest('[data-tkey]');
    if (!inp) return;
    const list = unitTypes().map((t) => (t.key === inp.dataset.tkey
      ? { ...t, [inp.dataset.dim === 'w' ? 'widthCm' : 'heightCm']: Math.max(10, num(inp.value) || (inp.dataset.dim === 'w' ? t.widthCm : t.heightCm)) }
      : t));
    saveTypes(list);
    paintTypes();
  });

  if (typesCard) typesCard.addEventListener('change', (ev) => {
    const inp = ev.target.closest('[data-shape-opt]');
    if (!inp || !sel) return;
    const u = (order.units || []).find((x) => x.id === sel.unitId);
    if (!u) return;
    const cur = unitShapeOf(u);
    if (inp.dataset.shapeOpt === 'rise') {
      u.shape = { ...cur, rise: Math.max(5, Math.min(400, num(inp.value) || Math.round((num(u.widthCm) || 60) / 2))) };
    } else {
      const pts = String(inp.value || '').trim().split(/\s+/).map((t) => t.split(',').map((v) => Number(v)))
        .filter((a) => a.length === 2 && a.every(Number.isFinite))
        .map((a) => ({ x: Math.max(0, Math.min(100, a[0])), y: Math.max(0, Math.min(100, a[1])) }));
      if (pts.length < 3) { paintShape(u); return; }
      u.shape = { ...cur, points: pts };
    }
    reset3d();
    render();
    persistUnits();
  });

  function apiDelete() {
    if (!sel) return;
    const idx = (order.units || []).findIndex((x) => x.id === sel.unitId);
    if (idx >= 0) order.units.splice(idx, 1);
    sel = null;
    applyLayout();
    render();
    persistUnits();
    if (opts.onSelect) opts.onSelect(null);
  }

  // ===== مشهد المطبخ 3D (Three.js محلي). لو WebGL مش متاح، بنرجع للرسم القديم =====
  const glCanvas = document.createElement('canvas');
  glCanvas.id = 'design3dCanvas';
  glCanvas.style.cssText = 'width:100%;display:none;border-radius:12px;touch-action:none';
  canvas.insertAdjacentElement('afterend', glCanvas);
  let kitchen = null;
  let roomPhoto = null;
  let sceneKey = null;
  /** بناء المشهد من الأول بعد تغيير في الوحدات (الشكل مثلًا) */
  function reset3d() {
    try { if (kitchen && kitchen.dispose) kitchen.dispose(); } catch (e) { void e; }
    kitchen = null;
  }
  let yawDeg = -48;
  const kitchenOf = () => {
    const key = JSON.stringify([order.units || [], room, opts.settings?.kitchen]);
    if (kitchen && sceneKey === key) return kitchen;
    if (kitchen) reset3d();
    sceneKey = key;
    try { kitchen = createKitchen3D(glCanvas, { units: order.units || [], settings: opts.settings || {}, order, room, photos, roomPhoto }); }
    catch (e) { kitchen = { supported: false }; }
    return kitchen;
  };
  const draw3dScene = () => {
    const box = glCanvas.parentElement;
    const tall = Math.round(box.clientHeight || 0);
    const wide = Math.max(240, Math.min(700, tall > 260 ? tall : Math.round((box.clientWidth || 360) * 0.95)));
    const k = kitchenOf();
    if (!k.supported) { canvas.style.display = ''; glCanvas.style.display = 'none'; return false; }
    canvas.style.display = 'none';
    glCanvas.style.display = 'block';
    // كادر الـ٣D أوسع من شريط الـ٢D عشان الواجهة تبان كاملة
    glCanvas.style.height = wide + 'px';
    k.render(yawDeg, { pitch: 4, selectedId: sel?.unitId, showRoomPhoto: true, fit: 1.15 });
    // تشخيص: مستطيلات الوحدات على الشاشة بعد كل رسم
    try {
      const cvRect = glCanvas.getBoundingClientRect();
      window.__rects = {
        canvas: { x: Math.round(cvRect.left), y: Math.round(cvRect.top), w: Math.round(cvRect.width), h: Math.round(cvRect.height) },
        units: (k.screenRects ? k.screenRects() : []).map((r) => ({ id: r.id, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }))
      };
    } catch (e) { /* مش مؤثر */ }
    return true;
  };
  let mode = '2d';
  let photos = {};                 // صور الألوان: اسم اللون → صورة (بتتحدّث من برّه)
  let sel = null;
  let drag = null;
  let measuring = false;
  let firstPoint = null;
  let measureLine = null;

  const units = () => (order.units || []).map((u) => ({ ...u, placement: room.placements.find((p) => p.unitId === u.id) }))
    .filter((u) => u.placement);

  function render() {
    const vp0 = viewport(canvas, room, { wallIndex: focusWall(room, units(), sel, curWall), depthCm: bandDepth(room, focusWall(room, units(), sel, curWall)) });
    // مقاس مش رقمي أو صفر بيخلّي الكانفس ارتفاعه صفر والشاشة تطلع فاضية —
    // فبنرجع لمقاس الكادر، ولو هو كمان مش مقيس بنرسم على ارتفاع افتراضي.
    const boxH = Math.round((canvas.parentElement && canvas.parentElement.clientHeight) || 0);
    const vp = {
      ...vp0,
      w: Number.isFinite(vp0.w) && vp0.w > 0 ? vp0.w : (canvas.clientWidth || 320),
      h: Number.isFinite(vp0.h) && vp0.h > 0 ? vp0.h : (boxH > 0 ? boxH : 320),
    };
    // 3D: الكادر بياخد ارتفاع المسرح، والرسم بيتعمل بنفس الارتفاع بالظبط.
    // قبل كده كان الرسم بارتفاع band 2D (٤٣٠) والـCSS بارتفاع المسرح (٩٥٠) → المطبخ بيتطوّل ويتقص.
    if (mode === '3d') vp.h = Math.max(300, Math.min(620, boxH > 0 ? boxH : 460));
    paintWarnings();
    paintSelTools();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = vp.w * dpr;
    canvas.height = vp.h * dpr;
    canvas.style.height = vp.h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === '3d') {
      // الرسم من راسم المطبخ، واللمس والتدوير على الطبقة اللي فوق (glCanvas) زي ما هو.
      canvas.style.display = '';
      glCanvas.style.display = '';
      // الكادر = المطبخ: بنرسم مرة، ونقرا ارتفاع المحتوى، ونقص الكانفس عليه بالظبط
      // (الحيطة الفاضية فوق كانت بتخلّي المطبخ صغير في نص الشاشة).
      let info = draw3d(ctx, vp, room, units(), sel, opts.settings);
      const target = info && info.h > 0 ? Math.round(info.h) : 0;
      if (target && Math.abs(target - vp.h) > 6) {
        vp.h = target;
        canvas.width = vp.w * dpr;
        canvas.height = vp.h * dpr;
        canvas.style.height = vp.h + 'px';
        if (canvas.parentElement) { canvas.parentElement.style.height = vp.h + 'px'; canvas.parentElement.style.minHeight = '0'; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        info = draw3d(ctx, vp, room, units(), sel, opts.settings);
      }
    } else {
      canvas.style.display = '';
      glCanvas.style.display = 'none';
      draw2d(ctx, vp, room, units(), sel, measureLine, labelOf, opts.settings);
    }
    canvas._vp = vp;
  }

  let touchStart = null;
  glCanvas.addEventListener('pointerdown', ev => {
    if (!ev.isPrimary || ev.button !== 0) { touchStart = null; return; }
    touchStart = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
  });
  glCanvas.addEventListener('pointercancel', () => { touchStart = null; });
  glCanvas.addEventListener('pointermove', ev => {
    if (touchStart && Math.hypot(ev.clientX - touchStart.x, ev.clientY - touchStart.y) > 12) touchStart = null;
  });
  glCanvas.addEventListener('pointerup', ev => {
    const start = touchStart;
    touchStart = null;
    if (mode !== '3d' || !start || ev.pointerId !== start.id || Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 12) return;
    const k = kitchenOf();
    let picked = k.pick(ev.clientX, ev.clientY);
    // لو الـraycast ملقاش وحدة: بنسقط مركز كل وحدة على الشاشة وناخد الأقرب للمسة
    if (!picked || !picked.id) {
      const near = nearestUnitAt(ev.clientX, ev.clientY);
      if (near) picked = { id: near };
    }
    if (!picked) return;
    sel = picked.id ? { unitId: picked.id } : null;
    render();
    opts.onSelect?.(picked.id || null);
    opts.onSceneTap?.(picked, ev);
  });

  // أقرب وحدة لنقطة اللمس على الشاشة — احتياطي لما الـ3D raycast مابيلقطش
  function nearestUnitAt(px, py) {
    const k = kitchenOf();
    if (!k || !k.project || mode !== '3d') return null;
    let best = null;
    for (const u of units()) {
      const p = u.placement || {};
      const cx = (Number(p.xCm) || 0) + (Number(u.widthCm) || 0) / 2;
      const cy = (Number(p.yCm) || 0) + (Number(u.heightCm) || 0) / 2;
      const cz = (Number(p.zCm) || 0) + 2;
      const proj = k.project(cx, cy, cz);
      if (!proj) continue;
      const d = Math.hypot(proj.x - px, proj.y - py);
      if (!best || d < best.d) best = { id: u.id, d };
    }
    return best && best.d < 140 ? best.id : null;
  }

  const hit = (px, py) => {
    const vp = canvas._vp;
    const list = units();
    for (let i = list.length - 1; i >= 0; i--) {
      const u = list[i];
      const span = unitSpan(u, u.placement);
      const [ax, ay] = toPx(vp, u.placement.xCm, u.placement.yCm);
      const [bx, by] = toPx(vp, u.placement.xCm + span.w, u.placement.yCm + span.d);
      if (px >= ax && px <= bx && py >= ay && py <= by) return u;
    }
    return null;
  };

  const local = (ev) => {
    const r = canvas.getBoundingClientRect();
    return [ev.clientX - r.left, ev.clientY - r.top];
  };

  /** مسافة النقطة على الحيطة بالسنتيمتر من أول الحيطة. */
  const alongOfPoint = (vp, wallIndex, px, py) => {
    const xCm = px / vp.s, yCm = py / vp.s;
    if (wallIndex === 1) return yCm;
    if (wallIndex === 2) return room.widthCm - xCm;
    if (wallIndex === 3) return room.depthCm - yCm;
    return xCm;
  };

  canvas.onpointerdown = (ev) => {
    if (mode === '3d') return;
    const [px, py] = local(ev);
    const u = hit(px, py);
    if (measuring) {
      if (!u) return;
      const point = { xCm: u.placement.xCm, yCm: u.placement.yCm };
      if (!firstPoint) { firstPoint = point; }
      else { measureLine = [firstPoint, point]; firstPoint = null; measuring = false; }
      render();
      return;
    }
    // المقابض الأول: دوسة على مربع الحرف = تعديل عرض
    let handle = null;
    if (sel && mode !== '3d') {
      const selPl = room.placements.find((x) => x.unitId === sel.unitId);
      if (selPl) {
        for (const h of unitHandles(canvas._vp, selPl)) {
          if (Math.abs(px - h.x) <= 14 && Math.abs(py - h.y) <= 14) handle = { placement: selPl, side: h.side };
        }
      }
    }
    if (handle) {
      drag = {
        unitId: sel.unitId, mode: 'resize', side: handle.side,
        startAlong: num(handle.placement.along), startWidth: num(handle.placement.planW)
      };
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { void e; }
      render();
      return;
    }
    sel = u ? { unitId: u.id } : null;
    if (u) {
      // مش كل المتصفحات بتسمح بـ capture (وبيرمي لو المؤشر مش نشط) — الحركة بتشتغل من غيره
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { void e; }
      const vp = canvas._vp;
      const p = u.placement;
      drag = { unitId: u.id, mode: 'move', side: 'end', startAlong: num(p.along), startWidth: num(p.planW) };
      void vp;
    }
    render();
    opts.onSelect && opts.onSelect(sel ? sel.unitId : null);
  };

  /** تغيير ترتيب الوحدة على الحيطة بالسحب الأفقي. */
  function moveUnitTo(u, targetCenter) {
    const wall = wallIndexOf(u);
    const list = order.units || [];
    const onWall = list.filter((x) => wallIndexOf(x) === wall);
    const others = onWall.filter((x) => x.id !== u.id);
    const now = layoutUnits(list, room).items;
    const centerOf = (x) => {
      const it = now.find((i) => i.unit.id === x.id);
      return it ? it.along + it.width / 2 : 0;
    };
    let insertAt = 0;
    for (const o of others) if (centerOf(o) < targetCenter) insertAt++;
    const newOrder = others.slice();
    newOrder.splice(insertAt, 0, u);
    let k = 0;
    for (let i = 0; i < list.length; i++) if (wallIndexOf(list[i]) === wall) list[i] = newOrder[k++];
    applyLayout();
  }

  canvas.onpointermove = (ev) => {
    if (!drag || mode === '3d') return;
    const [px, py] = local(ev);
    const vp = canvas._vp;
    const p = room.placements.find((x) => x.unitId === drag.unitId);
    const u = (order.units || []).find((x) => x.id === drag.unitId);
    if (!p || !u) return;
    const along = alongOfPoint(vp, p.wallIndex, px, py);
    if (drag.mode === 'resize') {
      // تعديل العرض من حرف الوحدة على الحيطة
      const w = drag.side === 'end' ? along - drag.startAlong : drag.startAlong + drag.startWidth - along;
      const next = Math.max(20, Math.min(400, Math.round(w)));
      if (Math.abs(next - num(u.widthCm)) >= 1) {
        u.widthCm = next;
        drag.moved = true;
        applyLayout();
        render();
      }
      return;
    }
    // سحب أفقي = تغيير الترتيب على الحيطة
    const target = along - num(p.planW) / 2;
    if (drag.lastTarget !== undefined && Math.abs(drag.lastTarget - target) < 12) return;
    drag.lastTarget = target;
    moveUnitTo(u, target);
    drag.moved = true;
    render();
  };

  const endDrag = () => {
    if (drag) { const moved = drag.moved; drag = null; if (moved) persistUnits(); else persist(); }
  };
  canvas.onpointerup = endDrag;
  canvas.onpointercancel = endDrag;
  canvas.onpointerleave = (ev) => { if (ev.buttons === 0) endDrag(); };

  function persist() {
    onChange({ room, savedAt: new Date().toISOString() });
  }

  render();
  window.addEventListener('resize', render);

  /** كارت البداية: أمر الشغل والمقاسات وقايمة القص، بتظهر سطر ورا سطر. */
  let exportCutList=null;
  function drawTitleCard(c2, W, H, elapsed, total) {
    const fade = Math.min(1, Math.max(0, (total - elapsed) / 0.6));
    c2.save();
    c2.globalAlpha = 0.82 * fade;
    c2.fillStyle = '#0f3d3e';
    const panelW = Math.round(W * 0.44);
    c2.fillRect(0, 0, panelW, H);
    c2.globalAlpha = fade;
    c2.fillStyle = '#f5f2ec';
    c2.textAlign = 'right';
    c2.direction = 'rtl';
    const pad = Math.round(W * 0.03);
    const text=(s,x,y)=>c2.fillText(arDigitsKeepingPhones(arDatesInText(s)),x,y,panelW-pad*2);
    let y = Math.round(H * 0.16);
    c2.font = `bold ${Math.round(W * 0.026)}px system-ui, sans-serif`;
    text('أمر شغل — ' + (order.customerName || (order.customer && order.customer.name) || 'عميل'), panelW - pad, y);
    y += Math.round(H * 0.075);
    c2.font = `${Math.round(W * 0.02)}px system-ui, sans-serif`;
    const units = order.units || [];
    text(`${units.length} وحدة · ${Math.round(room.widthCm)}×${Math.round(room.depthCm)} سم`, panelW - pad, y);
    y += Math.round(H * 0.065);
    const cut=exportCutList;
    if (cut && cut.pieces && cut.pieces.length) {
      c2.font = `bold ${Math.round(W * 0.019)}px system-ui, sans-serif`;
      text('قايمة القص', panelW - pad, y);
      y += Math.round(H * 0.05);
      c2.font = `${Math.round(W * 0.017)}px system-ui, sans-serif`;
      const rows = cut.pieces.slice(0, 6);
      for (let i = 0; i < rows.length; i++) {
        if (elapsed < 1.2 + i * 0.7) break;
        const pc = rows[i];
        const len = pc.cutMm || pc.netMm || pc.lengthMm || '';
        text(`${pc.role ? roleAr(pc.role) : ''} ${len ? Math.round(len) + ' مم' : ''}`.trim(), panelW - pad, y);
        y += Math.round(H * 0.042);
      }
    } else {
      c2.font = `${Math.round(W * 0.017)}px system-ui, sans-serif`;
      for (let i = 0; i < units.length && i < 6; i++) {
        if (elapsed < 1.2 + i * 0.7) break;
        const u = units[i];
        text(`${u.widthCm} × ${u.heightCm} سم`, panelW - pad, y);
        y += Math.round(H * 0.042);
      }
    }
    c2.restore();
  }


  return {
    room,
    units,
    render,
    persist,
    get selection() { return sel; },
    /** اختيار وحدة من نقطة على الشاشة — بيتنادى من برّه (لمسة على الكانفس). */
    selectAt(clientX, clientY) {
      const k = kitchenOf();
      let id = null;
      const hit2d = () => {
        try {
          const r = canvas.getBoundingClientRect();
          const u = hit(clientX - r.left, clientY - r.top);
          return u ? u.id : null;
        } catch (e) { return null; }
      };
      if (k && k.supported) {
        // بنضمن إن المشهد مرسوم على نفس النسخة اللي بنختار منها — من غير كده
        // الكاميرا بتاعة الرسم ممكن تكون لنسخة تانية، والمستطيلات تطلع فاضية
        try { k.render(yawDeg, { pitch: 4, selectedId: sel && sel.unitId, showRoomPhoto: true, fit: 1.15 }); } catch (e) { /* بنكمل بالـpick */ }
        try {
          const cvRect = glCanvas.getBoundingClientRect();
          window.__rects = {
            canvas: { x: Math.round(cvRect.left), y: Math.round(cvRect.top), w: Math.round(cvRect.width), h: Math.round(cvRect.height), bufW: glCanvas.width, bufH: glCanvas.height, dpr: window.devicePixelRatio || 1 },
            units: (k.screenRects ? k.screenRects() : []).map((r) => ({ id: r.id, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }))
          };
        } catch (e) { window.__rects = String(e).slice(0, 100); }
        // 3D متاح: raycast، وبعده إسقاط المراكز
        try { const picked = k.pick ? k.pick(clientX, clientY) : null; id = picked && picked.id ? picked.id : null; } catch (e) { id = null; }
        if (!id) id = nearestUnitAt(clientX, clientY);
        // آخر احتياطي: الرسمة الثنائية نفسها (نفس المستطيلات اللي بتترسم على الشاشة)
        if (!id) id = hit2d();
      } else {
        // مفيش WebGL (أو المتصفح مش داعم): بنختار من الرسمة الثنائية نفسها —
        // نفس المستطيلات اللي بترسم، من غير أي raycast.
        const r = canvas.getBoundingClientRect();
        const u = hit(clientX - r.left, clientY - r.top);
        id = u ? u.id : null;
        try { window.__rects = (k && k.screenRects) ? k.screenRects().map((r) => ({ id: r.id, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h), d: Math.round(r.depth * 100) / 100 })) : 'no screenRects'; } catch (e) { window.__rects = String(e).slice(0, 80); }
        try {
          const vp = canvas._vp || {};
          window.__pick2d = {
            vp, canvasRect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
            local: { x: Math.round(clientX - r.left), y: Math.round(clientY - r.top) },
            sample: units().slice(0, 3).map((uu) => {
              const sp = unitSpan(uu, uu.placement);
              const a = toPx(vp, uu.placement.xCm, uu.placement.yCm);
              const b = toPx(vp, uu.placement.xCm + sp.w, uu.placement.yCm + sp.d);
              return { id: uu.id, a: a.map((n) => Math.round(n)), b: b.map((n) => Math.round(n)) };
            })
          };
        } catch (e) { window.__pick2d = { err: String(e).slice(0, 100) }; }
      }
      try {
        const kk = kitchenOf();
        window.__pickDbg = {
          mode, hasProject: !!(kk && kk.project), supported: !!(kk && kk.supported),
          units: units().length,
          sample: units().slice(0, 2).map((u) => ({ id: u.id, w: u.widthCm, h: u.heightCm, p: u.placement })),
          proj: units().slice(0, 2).map((u) => {
            const pl = u.placement || {};
            const pr = kk && kk.project ? kk.project((Number(pl.xCm) || 0) + (Number(u.widthCm) || 0) / 2, (Number(pl.yCm) || 0) + (Number(u.heightCm) || 0) / 2, (Number(pl.zCm) || 0) + 2) : null;
            return pr ? { x: Math.round(pr.x), y: Math.round(pr.y) } : null;
          }),
          tap: { x: Math.round(clientX), y: Math.round(clientY) }, id
        };
      } catch (e) { window.__pickDbg = { err: String(e).slice(0, 120) }; }
      sel = id ? { unitId: id } : null;
      render();
      opts.onSelect?.(id);
      return id;
    },
    setMode(m) { mode = m; render(); },
    unitTypes,
    /** قايمة أنواع الوحدات — بتتفتح من الشريط تحت في شاشة التصميم. */
    types: () => unitTypes(),
    addAt(type, spot = {}) {
      if (Number.isInteger(spot.wall) && spot.wall >= 0 && spot.wall < 4) { curWall = spot.wall; paintTypes(); }
      addUnit(type, spot.along);
    },
    /** كاميرا الـ3D: بتلف حوالين المطبخ. بترجع false لو WebGL مش متاح. */
    orbit(deg) { yawDeg = deg; if (mode !== '3d') { mode = '3d'; } render(); return kitchenOf().supported; },
    get scene3dCanvas() { return kitchenOf().supported ? glCanvas : null; },
    /** فيديو من نفس مشهد الشاشة: الكاميرا تلف ١٦٨ درجة والميديا تتسجل من الكانفس. */

    async recordVideo(opts = 15) {
      const cfg = typeof opts === 'number' ? { seconds: opts } : (opts || {});
      const seconds = Math.max(2, Math.min(60, Number(cfg.seconds) || 15));
      const outW = Math.max(0, Math.round(Number(cfg.width) || 0));
      const outH = Math.max(0, Math.round(Number(cfg.height) || 0));
      const k = kitchenOf();
      if (!k.supported) return null;
      if (mode !== '3d') { mode = '3d'; render(); }
      if (typeof MediaRecorder==='undefined') return null;
      const mime=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
      if(!mime)return null;
      const titleSeconds=cfg.title ? Math.max(0,Math.min(seconds,Number(cfg.titleSeconds)||10)) : 0;
      const W=outW||glCanvas.width||1080,H=outH||glCanvas.height||720;
      const comp=document.createElement('canvas');comp.width=W;comp.height=H;
      const c2=comp.getContext('2d',{alpha:false});
      const oldYaw=yawDeg;
      const fps=8,stepMs=1000/fps;
      const internal=Math.min(1,480/Math.max(W,H));
      if(titleSeconds){try{exportCutList=cutListOf?.()||null;}catch{exportCutList=null;}}
      const draw=elapsed=>{
        const t=Math.min(1,elapsed/seconds);
        k.render(-84 + 168 * (t*t*(3-2*t)),{pitch:4,w:Math.round(W*internal),h:Math.round(H*internal),showRoomPhoto:false});
        c2.drawImage(glCanvas,0,0,W,H);
        if(elapsed<titleSeconds)drawTitleCard(c2,W,H,elapsed,titleSeconds);
      };
      try {
        const fixed=await recordFixedTimeline(comp,{width:W,height:H,fps,seconds,draw,active:()=>glCanvas.isConnected});
        if(fixed){exportCutList=null;yawDeg=oldYaw;if(glCanvas.isConnected)render();return fixed;}
      } catch(e) { if(!glCanvas.isConnected)throw e; }
      draw(0);
      const stream=comp.captureStream(0),track=stream.getVideoTracks()[0];
      const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3200000}),chunks=[];
      let rejected;
      const done=new Promise((resolve,reject)=>{
        rejected=reject;
        rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
        rec.onstop=()=>resolve(new Blob(chunks,{type:rec.mimeType||mime}));
        rec.onerror=e=>reject(e.error||new Error('video-recording'));
      });
      done.catch(()=>{});
      let timer;
      try {
        rec.start(1000);
        await new Promise(r=>setTimeout(r,120));
        draw(0);track.requestFrame?.();
        const start=performance.now();
        await new Promise((resolve,reject)=>{
          const tick=()=>{
            if(!glCanvas.isConnected || rec.state!=='recording'){reject(new Error('video-screen-left'));return;}
            const elapsed=(performance.now()-start)/1000;
            try{draw(Math.min(seconds,elapsed));track.requestFrame?.();}catch(e){reject(e);return;}
            if(elapsed>=seconds+0.25){timer=setTimeout(resolve,stepMs);return;}
            timer=setTimeout(tick,stepMs);
          };
          timer=setTimeout(tick,stepMs);
        });
        rec.stop();
        return await done;
      } finally {
        clearTimeout(timer);
        if(rec.state!=='inactive'){rejected(new Error('video-interrupted'));try{rec.stop();}catch{}}
        stream.getTracks().forEach(t=>t.stop());
        exportCutList=null;yawDeg=oldYaw;
        if(glCanvas.isConnected)render();
      }
    },
    /** لقطة من نفس كادر الكاميرا اللي على الشاشة، بمقاس ثابت للورقة/المتجر. */
    async snapshot(w = 1200, h = 800) {
      const k = kitchenOf();
      if (!k.supported) return null;
      if (!(order.units || []).length) return null;
      if (mode !== '3d') { mode = '3d'; render(); }
      k.render(yawDeg, { pitch: 4, w, h });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      k.render(yawDeg, { pitch: 4, w, h });
      const out = document.createElement('canvas');
      out.width = w; out.height = h;
      out.getContext('2d').drawImage(glCanvas, 0, 0, w, h);
      render();
      return out;
    },
    /** صورة غلاف للفيديو/المتجر من نفس المشهد. */
    coverImage(px = 1280) {
      const k = kitchenOf();
      if (!k.supported) return null;
      const r = 0.62;
      k.render(yawDeg, { pitch: 4, w: px, h: Math.round(px * r) });
      const out = document.createElement('canvas');
      out.width = px; out.height = Math.round(px * r);
      out.getContext('2d').drawImage(glCanvas, 0, 0, out.width, out.height);
      render();
      return out;
    },
    /** صور الألوان بقت خامة في الـ3D — بنعيد بناء المشهد بالصور الجديدة. */
    setPhotos(map) {
      photos = map || {};
      const old = kitchen;
      kitchen = null;
      if (old && old.dispose) { try { old.dispose(); } catch (e) { void e; } }
      if (mode === '3d') render();
      return Object.keys(photos).length;
    },
    setRoomPhoto(image) { roomPhoto = image || null; reset3d(); render(); },
    get webgl3d() { return kitchenOf().supported; },
    get mode() { return mode; },
    rotate() {
      if (!sel) return null;
      const p = room.placements.find((x) => x.unitId === sel.unitId);
      p.rotationDeg = (num(p.rotationDeg) + 90) % 360;
      render(); persist();
      return p.rotationDeg;
    },
    resize(wCm, hCm) {
      if (!sel) return null;
      const u = (order.units || []).find((x) => x.id === sel.unitId);
      if (!u) return null;
      if (wCm > 0) u.widthCm = wCm;
      if (hCm > 0) u.heightCm = hCm;
      applyLayout();
      render(); persist();
      return { widthCm: u.widthCm, heightCm: u.heightCm };
    },
    remove() {
      if (!sel) return;
      removeUnit(room, sel.unitId);
      const idx = (order.units || []).findIndex((x) => x.id === sel.unitId);
      if (idx >= 0) order.units.splice(idx, 1);
      sel = null;
      applyLayout();
      render(); persist();
    },
    measureStart() { measuring = true; firstPoint = null; measureLine = null; render(); },
    addOpening(fields) { const op = addOpening(room, fields); render(); persist(); return op; },
    setRoom(fields) {
      if (fields.widthCm > 0) room.widthCm = fields.widthCm;
      if (fields.depthCm > 0) room.depthCm = fields.depthCm;
      if (fields.heightCm > 0) room.heightCm = fields.heightCm;
      if (fields.name) room.name = fields.name;
      applyLayout();
      render(); persist();
    },
    /** إعادة التوزيع على الحيطة يدوي. */
    relayout() { applyLayout(); render(); persist(); return roomWarnings.slice(); },
    get warnings() { return roomWarnings.slice(); },
    /** صورة التصميم للمشاركة مع العميل. */
    image(px = 1400) {
      const out = document.createElement('canvas');
      const ratio = 0.72;
      out.width = px;
      out.height = Math.round(px * ratio);
      const c2 = out.getContext('2d');
      if (mode === '2d') {
        c2.fillStyle = '#fff';
        c2.fillRect(0, 0, out.width, out.height);
        c2.drawImage(canvas, 0, 0, out.width, out.height);
        return out;
      }
      if (kitchen && kitchen.supported) {
        kitchen.render(yawDeg, { pitch: 4 });
        const gl = glCanvas;
        const px2 = Math.min(px, 1600);
        const out3 = document.createElement('canvas');
        const r3 = gl.width / gl.height;
        out3.width = px2; out3.height = Math.round(px2 / (r3 || 1));
        out3.getContext('2d').drawImage(gl, 0, 0, out3.width, out3.height);
        render();
        return out3;
      }
      const dims = [`${Math.round(room.widthCm)}×${Math.round(room.depthCm)}×${Math.round(room.heightCm)} سم`];
      const biggest = units().slice().sort((a, b) => (num(b.widthCm) * num(b.heightCm)) - (num(a.widthCm) * num(a.heightCm)))[0];
      if (biggest) dims.push(`${labelOf ? labelOf(biggest) : ''} ${Math.round(num(biggest.widthCm))}×${Math.round(num(biggest.heightCm))}`.trim());
      render3d(c2, { room, units: units(), settings: opts.settings || {}, selectedId: null },
        { w: out.width, h: out.height, shadow: true, caption: dims.join(' · '), el: 17, yaw: 32, fov: 38 });
      return out;
    },
    destroy() { window.removeEventListener('resize', render); if (kitchen && kitchen.dispose) kitchen.dispose(); glCanvas.remove(); }
  };
}

export { WALLS, OPENING_KINDS };
