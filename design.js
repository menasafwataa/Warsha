// وضع التصميم: رسم الغرفة بالوحدات على كانفس واحد، ٢D و٣D، بالسنتيمتر.
// الوحدة اللي بتتحط هنا هي نفس سجل الوحدة في أمر الشغل — نفس المقاس ونفس النوع —
// فالتخصيم وقايمة القص والفاتورة بيقروا منها على طول، مفيش نسخة تانية للشغل.

import { newRoom, addOpening, placeUnit, removeUnit, measure, WALLS, OPENING_KINDS } from './room.js';
import { render3d } from './view3d.js';
import { createKitchen3D } from './kitchen3d.js';
import { layoutUnits, isOpeningUnit, wallIndexOf, wallLengthCm, TIERS as LAYOUT_TIERS, WALL_NAMES } from './layout.js';
import { openWizard, defaultPlan, unitsFromPlan } from './wizard.js';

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
  render3d(ctx, { room, units, settings: settings || {}, selectedId: sel && sel.unitId },
    { w: vp.w, h: vp.h, shadow: true });
}

/**
 * شاشة التصميم: بتربط نفسها بالكانفس والأزرار اللي في الصفحة.
 * opts: { order, onChange(design), onSelect(unitId) }
 */
export function mountDesign(root, opts) {
  const { order, onChange, labelOf } = opts;
  const design = order.design && order.design.room ? order.design : null;
  const room = design ? design.room : newRoom({ name: 'الغرفة', widthCm: 400, depthCm: 350, heightCm: 300 });
  if (!room.placements) room.placements = [];

  /** توزيع الوحدات على الحيطة تلقائي — نفس التوزيع اللي الـ٣D بيقراه. */
  let roomWarnings = [];
  function applyLayout() {
    const { items, warnings } = layoutUnits(order.units || [], room);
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
    { key: 'fridge',  name: 'ثلاجة',   kind: 'fridge',  widthCm: 70, heightCm: 180, tier: 'tall' },
    { key: 'washer',  name: 'غسالة',   kind: 'washer',  widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'hob',     name: 'بوتاجاز', kind: 'hob',     widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'sink',    name: 'حوض',     kind: 'sink',    widthCm: 80, heightCm: 85,  tier: 'base' },
    { key: 'rack',    name: 'مطبقية',  kind: 'rack',    widthCm: 60, heightCm: 70,  tier: 'wall_low' },
    { key: 'unit60',  name: 'وحدة ٦٠', kind: 'door',    widthCm: 60, heightCm: 85,  tier: 'base' },
    { key: 'unit90',  name: 'وحدة ٩٠', kind: 'door',    widthCm: 90, heightCm: 85,  tier: 'base' },
    { key: 'wall60',  name: 'معلقة ٦٠', kind: 'door',   widthCm: 60, heightCm: 70,  tier: 'wall_low' },
    { key: 'tall60',  name: 'دولاب ٦٠', kind: 'cupboard', widthCm: 60, heightCm: 200, tier: 'tall' }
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
  let selToolsEl = null;

  const typesCard = document.createElement('div');
  typesCard.className = 'card';
  typesCard.style.cssText = 'margin-top:10px;padding:10px';
  typesCard.innerHTML = `
    <div id="typeRow" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch"></div>
    <div style="display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap">
      <span class="muted" style="font-size:12px">الحيطة:</span>
      <span id="wallRow" style="display:flex;gap:6px"></span>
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
    <div id="typeCfgBox" hidden style="margin-top:8px"></div>`;
  const canvasCard = canvas.closest('.card') || canvas;
  canvasCard.insertAdjacentElement('afterend', typesCard);

  const typeRow = typesCard.querySelector('#typeRow');
  const wallRow = typesCard.querySelector('#wallRow');
  const selTools = typesCard.querySelector('#selTools');
  const cfgBox = typesCard.querySelector('#typeCfgBox');

  function paintTypes() {
    typeRow.innerHTML = unitTypes().map((t) => `<button class="btn" data-type="${t.key}" style="flex:0 0 auto;white-space:nowrap">${t.name}<span class="muted" style="font-size:11px"> ${t.widthCm}×${t.heightCm}</span></button>`).join('');
    wallRow.innerHTML = WALL_NAMES.map((n, i) => `<button class="btn" data-wall="${i}" aria-pressed="${i === curWall}" style="min-width:auto;padding:6px 10px;font-size:12px">${n}</button>`).join('');
  }
  paintTypes();

  const persistUnits = () => {
    persist();
    if (opts.onUnitsChange) opts.onUnitsChange(order.units || []);
  };

  function addUnit(typeKey) {
    const t = unitTypes().find((x) => x.key === typeKey);
    if (!t) return;
    const u = {
      id: `k_${Date.now().toString(36)}${Math.floor(Math.random() * 900 + 100)}`,
      system: 'kitchen',
      kind: t.kind,
      widthCm: t.widthCm,
      heightCm: t.heightCm,
      tier: t.tier,
      wall: curWall + 1,
      leaves: t.tier === 'base' || t.tier === 'tall' ? 2 : 2,
      drawers: 0,
      color: '',
      opensFrom: 'right',
      createdAt: new Date().toISOString()
    };
    order.units = order.units || [];
    order.units.push(u);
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
    if (!u) { selToolsEl.style.display = 'none'; return; }
    selToolsEl.style.display = 'flex';
    const name = u.kind === 'fridge' ? 'ثلاجة' : u.kind === 'washer' ? 'غسالة' : u.kind === 'hob' ? 'بوتاجاز'
      : u.kind === 'sink' ? 'حوض' : u.kind === 'rack' ? 'مطبقية' : u.tier === 'wall_low' || u.tier === 'wall_high' ? 'معلقة' : 'وحدة';
    selToolsEl.querySelector('#selToolsName').textContent = `${name} · ${u.tier === 'tall' ? 'دولاب' : u.tier === 'base' ? 'أرضية' : 'معلقة'}`;
    selToolsEl.querySelector('#wVal').textContent = `${Math.round(num(u.widthCm))} سم`;
  }
  selToolsEl = selTools;

  typesCard.addEventListener('click', (ev) => {
    const tBtn = ev.target.closest('[data-type]');
    if (tBtn) { addUnit(tBtn.dataset.type); return; }
    const wBtn = ev.target.closest('[data-wall]');
    if (wBtn) { curWall = Number(wBtn.dataset.wall) || 0; paintTypes(); return; }
    if (ev.target.closest('#wizBtn')) { openPlanWizard(); return; }
    if (ev.target.closest('#wMinus')) { resizeSel(-5); return; }
    if (ev.target.closest('#wPlus')) { resizeSel(5); return; }
    if (ev.target.closest('#delSel')) { apiDelete(); return; }
    if (ev.target.closest('#typeCfg')) {
      cfgBox.hidden = !cfgBox.hidden;
      if (!cfgBox.hidden) {
        cfgBox.innerHTML = `<p class="muted" style="font-size:12px;margin:0 0 6px">مقاسات افتراضية لكل نوع (سم) — بتتغير في الإعدادات</p>
          ${unitTypes().map((t) => `<div class="row" style="align-items:center;margin-bottom:6px">
            <div style="flex:0 0 80px;font-size:13px">${t.name}</div>
            <div style="flex:1"><input type="number" inputmode="decimal" data-tkey="${t.key}" data-dim="w" value="${t.widthCm}" style="min-height:40px"></div>
            <div style="flex:1"><input type="number" inputmode="decimal" data-tkey="${t.key}" data-dim="h" value="${t.heightCm}" style="min-height:40px"></div>
          </div>`).join('')}`;
      }
    }
  });
  cfgBox.addEventListener('change', (ev) => {
    const inp = ev.target.closest('[data-tkey]');
    if (!inp) return;
    const list = unitTypes().map((t) => (t.key === inp.dataset.tkey
      ? { ...t, [inp.dataset.dim === 'w' ? 'widthCm' : 'heightCm']: Math.max(10, num(inp.value) || (inp.dataset.dim === 'w' ? t.widthCm : t.heightCm)) }
      : t));
    saveTypes(list);
    paintTypes();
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
  let yawDeg = -48;
  const kitchenOf = () => {
    if (kitchen) return kitchen;
    try { kitchen = createKitchen3D(glCanvas, { units: order.units || [], settings: opts.settings || {}, order, room }); }
    catch (e) { kitchen = { supported: false }; }
    return kitchen;
  };
  const draw3dScene = () => {
    const k = kitchenOf();
    if (!k.supported) { canvas.style.display = ''; glCanvas.style.display = 'none'; return false; }
    canvas.style.display = 'none';
    glCanvas.style.display = 'block';
    glCanvas.style.height = (canvas._vp ? canvas._vp.h : 260) + 'px';
    k.render(yawDeg, { pitch: 4 });
    return true;
  };
  let mode = '2d';
  let sel = null;
  let drag = null;
  let measuring = false;
  let firstPoint = null;
  let measureLine = null;

  const units = () => (order.units || []).map((u) => ({ ...u, placement: room.placements.find((p) => p.unitId === u.id) }))
    .filter((u) => u.placement);

  function render() {
    const vp = viewport(canvas, room, { wallIndex: focusWall(room, units(), sel, curWall), depthCm: bandDepth(room, focusWall(room, units(), sel, curWall)) });
    paintWarnings();
    paintSelTools();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = vp.w * dpr;
    canvas.height = vp.h * dpr;
    canvas.style.height = vp.h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === '3d') {
      const shown = draw3dScene();
      if (!shown) draw3d(ctx, vp, room, units(), sel, opts.settings);
    } else {
      canvas.style.display = '';
      glCanvas.style.display = 'none';
      draw2d(ctx, vp, room, units(), sel, measureLine, labelOf, opts.settings);
    }
    canvas._vp = vp;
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

  return {
    room,
    units,
    render,
    persist,
    get selection() { return sel; },
    setMode(m) { mode = m; render(); },
    /** كاميرا الـ3D: بتلف حوالين المطبخ. بترجع false لو WebGL مش متاح. */
    orbit(deg) { yawDeg = deg; if (mode !== '3d') { mode = '3d'; } render(); return kitchenOf().supported; },
    get scene3dCanvas() { return kitchenOf().supported ? glCanvas : null; },
    /** فيديو من نفس مشهد الشاشة: الكاميرا تلف ١٦٨ درجة والميديا تتسجل من الكانفس. */
    async recordVideo(seconds = 15) {
      const k = kitchenOf();
      if (!k.supported) return null;
      if (mode !== '3d') { mode = '3d'; render(); }
      const list = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
      const mime = list.find((t) => { try { return window.MediaRecorder && MediaRecorder.isTypeSupported(t); } catch (e) { return false; } });
      if (!mime) return null;
      const stream = glCanvas.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6000000 });
      const chunks = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      const done = new Promise((res) => { rec.onstop = () => res(new Blob(chunks, { type: mime })); });
      rec.start();
      const t0 = performance.now();
      await new Promise((resolve) => {
        const step = () => {
          const t = Math.min(1, (performance.now() - t0) / (seconds * 1000));
          yawDeg = -84 + 168 * (t * t * (3 - 2 * t));
          k.render(yawDeg, { pitch: 4 });
          if (t >= 1) return resolve();
          requestAnimationFrame(step);
        };
        step();
      });
      rec.stop();
      const blob = await done;
      yawDeg = -38; render();
      return blob;
    },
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
        const gl = glCanvas;
        const px2 = Math.min(px, 1600);
        const out3 = document.createElement('canvas');
        const r3 = gl.width / gl.height;
        out3.width = px2; out3.height = Math.round(px2 / (r3 || 1));
        out3.getContext('2d').drawImage(gl, 0, 0, out3.width, out3.height);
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
