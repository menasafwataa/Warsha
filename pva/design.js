// وضع التصميم: رسم الغرفة بالوحدات على كانفس واحد، ٢D و٣D، بالسنتيمتر.
// الوحدة اللي بتتحط هنا هي نفس سجل الوحدة في أمر الشغل — نفس المقاس ونفس النوع —
// فالتخصيم وقايمة القص والفاتورة بيقروا منها على طول، مفيش نسخة تانية للشغل.

import { newRoom, addOpening, placeUnit, removeUnit, measure, WALLS, OPENING_KINDS } from './room.js';

const num = (v) => {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return Number.isFinite(n) ? n : 0;
};

const COLORS = {
  floor: '#efece5', wall: '#0f3d3e', wallFill: '#f7f5f0',
  unit: '#3f7d6e', unitFill: 'rgba(63,125,110,0.18)', selected: '#b45309',
  opening: '#d97706', text: '#2a2a2a', measure: '#9b1c1c'
};

/** مساحة الرسم: نسبة الغرفة على الكانفس. */
function viewport(canvas, room) {
  const pad = 34;
  const cw = canvas.clientWidth || 360;
  const ch = Math.max(220, Math.min(460, cw * (room.depthCm / Math.max(room.widthCm, 1)) + 90));
  const s = Math.min((cw - pad * 2) / room.widthCm, (ch - pad * 2) / room.depthCm);
  return { w: cw, h: ch, s, ox: pad + (cw - pad * 2 - room.widthCm * s) / 2, oy: pad + (ch - pad * 2 - room.depthCm * s) / 2 };
}

const toPx = (vp, xCm, yCm) => [vp.ox + xCm * vp.s, vp.oy + yCm * vp.s];

function unitSpan(u, rotationDeg) {
  const w = num(u.widthCm), h = num(u.heightCm);
  const rot = Math.abs(Math.round(num(rotationDeg) / 90)) % 2 === 1;
  return rot ? { w: h, d: w } : { w, d: h };
}

function draw2d(ctx, vp, room, units, sel, measureLine, labelOf) {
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

  // الوحدات
  for (const item of units) {
    const p = item.placement;
    const span = unitSpan(item, p.rotationDeg);
    const [ax, ay] = toPx(vp, p.xCm, p.yCm);
    const [bx, by] = toPx(vp, p.xCm + span.w, p.yCm + span.d);
    const isSel = sel && sel.unitId === item.id;
    ctx.fillStyle = isSel ? 'rgba(180,83,9,0.22)' : COLORS.unitFill;
    ctx.strokeStyle = isSel ? COLORS.selected : COLORS.unit;
    ctx.lineWidth = isSel ? 3 : 2;
    ctx.fillRect(ax, ay, bx - ax, by - ay);
    ctx.strokeRect(ax, ay, bx - ax, by - ay);
    ctx.fillStyle = COLORS.text;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labelOf ? labelOf(item) : (item.name || item.system), (ax + bx) / 2, (ay + by) / 2 + 4);
  }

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

/** ٣D مبسّط (isometric): الغرفة بحيطانها والوحدات كصناديق بمقاساتها الحقيقية. */
function draw3d(ctx, vp, room, units, sel) {
  const { w, h } = vp;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  const H = room.heightCm;
  const cos = Math.cos(Math.PI / 6), sin = 0.5;
  const s = Math.min(vp.s * 0.82, 3);
  const cx = w / 2, cy = h * 0.66;
  const P = (x, y, z) => [cx + (x - room.widthCm / 2) * s * cos - (y - room.depthCm / 2) * s * cos,
    cy + (x - room.widthCm / 2) * s * sin + (y - room.depthCm / 2) * s * sin - z * s];

  // أرضية
  const f = [P(0, 0, 0), P(room.widthCm, 0, 0), P(room.widthCm, room.depthCm, 0), P(0, room.depthCm, 0)];
  ctx.beginPath(); f.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.fillStyle = COLORS.floor; ctx.fill(); ctx.strokeStyle = COLORS.wall; ctx.lineWidth = 2; ctx.stroke();

  // الحيطة الخلفية والجانبية
  for (const wallPts of [
    [P(0, room.depthCm, 0), P(room.widthCm, room.depthCm, 0), P(room.widthCm, room.depthCm, H), P(0, room.depthCm, H)],
    [P(0, 0, 0), P(0, room.depthCm, 0), P(0, room.depthCm, H), P(0, 0, H)]
  ]) {
    ctx.beginPath(); wallPts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = COLORS.wallFill; ctx.fill(); ctx.strokeStyle = '#c9c3b8'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // الوحدات كصناديق
  const sorted = [...units].sort((a, b) => (b.placement.yCm + b.placement.xCm) - (a.placement.yCm + a.placement.xCm));
  for (const item of sorted) {
    const p = item.placement;
    const span = unitSpan(item, p.rotationDeg);
    const hgt = Math.min(num(item.heightCm) || 100, H);
    const x = p.xCm, y = p.yCm;
    const isSel = sel && sel.unitId === item.id;
    const faces = [
      [P(x, y, 0), P(x + span.w, y, 0), P(x + span.w, y, hgt), P(x, y, hgt)],
      [P(x, y, 0), P(x, y + span.d, 0), P(x, y + span.d, hgt), P(x, y, hgt)],
      [P(x, y, hgt), P(x + span.w, y, hgt), P(x + span.w, y + span.d, hgt), P(x, y + span.d, hgt)]
    ];
    faces.forEach((face, i) => {
      ctx.beginPath(); face.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
      ctx.fillStyle = isSel ? (i === 2 ? '#e8b98a' : '#c98a4b') : (i === 2 ? '#9fc4b8' : i === 0 ? '#7fae9f' : '#6b9c8d');
      ctx.fill();
      ctx.strokeStyle = isSel ? COLORS.selected : '#4b7a6c';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  }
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
  // أي وحدة في الأمر ومالهاش مكان بتتحط على الأرض بالترتيب
  const placed = new Set(room.placements.map((p) => p.unitId));
  let cursorX = 10;
  for (const u of order.units || []) {
    if (placed.has(u.id)) continue;
    placeUnit(room, u, { xCm: cursorX, yCm: 10, rotationDeg: 0, mount: 'floor' });
    cursorX += (num(u.widthCm) || 60) + 10;
  }

  const canvas = root.querySelector('#designCanvas');
  const ctx = canvas.getContext('2d');
  let mode = '2d';
  let sel = null;
  let drag = null;
  let measuring = false;
  let firstPoint = null;
  let measureLine = null;

  const units = () => (order.units || []).map((u) => ({ ...u, placement: room.placements.find((p) => p.unitId === u.id) }))
    .filter((u) => u.placement);

  function render() {
    const vp = viewport(canvas, room);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = vp.w * dpr;
    canvas.height = vp.h * dpr;
    canvas.style.height = vp.h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === '3d') draw3d(ctx, vp, room, units(), sel);
    else draw2d(ctx, vp, room, units(), sel, measureLine, labelOf);
    canvas._vp = vp;
  }

  const hit = (px, py) => {
    const vp = canvas._vp;
    const list = units();
    for (let i = list.length - 1; i >= 0; i--) {
      const u = list[i];
      const span = unitSpan(u, u.placement.rotationDeg);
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
    sel = u ? { unitId: u.id } : null;
    if (u) {
      // مش كل المتصفحات بتسمح بـ capture (وبيرمي لو المؤشر مش نشط) — الحركة بتشتغل من غيره
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { void e; }
      const vp = canvas._vp;
      drag = { unitId: u.id, dx: px / vp.s - u.placement.xCm, dy: py / vp.s - u.placement.yCm };
    }
    render();
    opts.onSelect && opts.onSelect(sel ? sel.unitId : null);
  };

  canvas.onpointermove = (ev) => {
    if (!drag || mode === '3d') return;
    const [px, py] = local(ev);
    const vp = canvas._vp;
    const p = room.placements.find((x) => x.unitId === drag.unitId);
    const u = (order.units || []).find((x) => x.id === drag.unitId);
    if (!p || !u) return;
    const span = unitSpan(u, p.rotationDeg);
    p.xCm = Math.max(0, Math.min(room.widthCm - span.w, Math.round(px / vp.s - drag.dx)));
    p.yCm = Math.max(0, Math.min(room.depthCm - span.d, Math.round(py / vp.s - drag.dy)));
    render();
  };

  const endDrag = () => {
    if (drag) { drag = null; persist(); }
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
      render(); persist();
      return { widthCm: u.widthCm, heightCm: u.heightCm };
    },
    remove() {
      if (!sel) return;
      removeUnit(room, sel.unitId);
      const idx = (order.units || []).findIndex((x) => x.id === sel.unitId);
      if (idx >= 0) order.units.splice(idx, 1);
      sel = null;
      render(); persist();
    },
    measureStart() { measuring = true; firstPoint = null; measureLine = null; render(); },
    addOpening(fields) { const op = addOpening(room, fields); render(); persist(); return op; },
    setRoom(fields) {
      if (fields.widthCm > 0) room.widthCm = fields.widthCm;
      if (fields.depthCm > 0) room.depthCm = fields.depthCm;
      if (fields.heightCm > 0) room.heightCm = fields.heightCm;
      if (fields.name) room.name = fields.name;
      render(); persist();
    },
    /** صورة التصميم للمشاركة مع العميل. */
    image(px = 900) {
      const out = document.createElement('canvas');
      const ratio = canvas.height / canvas.width;
      out.width = px;
      out.height = Math.round(px * ratio);
      const c2 = out.getContext('2d');
      c2.fillStyle = '#fff';
      c2.fillRect(0, 0, out.width, out.height);
      c2.drawImage(canvas, 0, 0, out.width, out.height);
      return out;
    },
    destroy() { window.removeEventListener('resize', render); }
  };
}

export { WALLS, OPENING_KINDS };
