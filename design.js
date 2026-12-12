// وضع التصميم: رسم الغرفة بالوحدات على كانفس واحد، ٢D و٣D، بالسنتيمتر.
// الوحدة اللي بتتحط هنا هي نفس سجل الوحدة في أمر الشغل — نفس المقاس ونفس النوع —
// فالتخصيم وقايمة القص والفاتورة بيقروا منها على طول، مفيش نسخة تانية للشغل.

import { newRoom, addOpening, placeUnit, removeUnit, measure, WALLS, OPENING_KINDS } from './room.js';
import { render3d } from './view3d.js';
import { createKitchen3D } from './kitchen3d.js';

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

const SYSTEM_AR = {
  sliding: 'سحّاب', casement: 'مفصلي', door: 'باب', fixed: 'ثابت', protection: 'حماية',
  kitchen: 'مطبخ', shutter: 'ضلفة', window: 'شباك', mesh: 'سلك', screen: 'حماية'
};
const arabicName = (name, key) => {
  const n = String(name || '');
  if (n && !/^[a-z][a-z\s_-]*$/i.test(n)) return n;
  return SYSTEM_AR[String(key || n).toLowerCase()] || n || 'وحدة';
};

function unitSpan(u, rotationDeg) {
  const w = num(u.widthCm), h = num(u.heightCm);
  const rot = Math.abs(Math.round(num(rotationDeg) / 90)) % 2 === 1;
  return rot ? { w: h, d: w } : { w, d: h };
}

/** رمز الوحدة في المسقط الأفقي — كل نوع برسمه، مش مستطيل فاضي. */
function drawUnitPlan(ctx, { ax, ay, bx, by, item }) {
  const w = bx - ax, h = by - ay;
  const key = `${item.system || ''} ${item.kind || ''} ${item.type || ''}`.toLowerCase();
  const cx = (ax + bx) / 2, cy = (ay + by) / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(20,60,60,.55)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([]);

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
    const r = Math.min(w, h) * 0.85;
    const hingeLeft = String(item.opensFrom || 'right') !== 'right';
    const hx = hingeLeft ? ax + 4 : bx - 4;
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
    ctx.ellipse(cx, cy, Math.min(w, h) * 0.28, Math.min(w, h) * 0.2, 0, 0, Math.PI * 2);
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
    drawUnitPlan(ctx, { ax, ay, bx, by, item });
    const label = arabicName(labelOf ? labelOf(item) : (item.name || item.system), item.system);
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width;
    if (bx - ax >= tw + 6) {
      ctx.fillStyle = COLORS.text;
      ctx.fillText(label, (ax + bx) / 2, by + 13);
    }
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

  // ===== مشهد المطبخ 3D (Three.js محلي). لو WebGL مش متاح، بنرجع للرسم القديم =====
  const glCanvas = document.createElement('canvas');
  glCanvas.id = 'design3dCanvas';
  glCanvas.style.cssText = 'width:100%;display:none;border-radius:12px;touch-action:none';
  canvas.insertAdjacentElement('afterend', glCanvas);
  let kitchen = null;
  let yawDeg = -48;
  const kitchenOf = () => {
    if (kitchen) return kitchen;
    try { kitchen = createKitchen3D(glCanvas, { units: order.units || [], settings: opts.settings || {}, order }); }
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
    const vp = viewport(canvas, room);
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
      draw2d(ctx, vp, room, units(), sel, measureLine, labelOf);
    }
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
