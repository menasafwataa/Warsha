// مجسم الوحدة: رسم 3D من نفس بيانات أمر الشغل، من غير أي مكتبة ومن غير نت.
// كل حاجة boxes في فضاء بالسنتيمتر، إسقاط منظوري، وترتيب الأوجه من الأبعد للأقرب (painter's).
// بيفتح في أقل من ٥٠ مللي على موبايل متوسط: الرسم Canvas 2D عادي، مفيش WebGL ولا صور.

const COLORS = {
  'أبيض': '#efefef', 'اسود': '#33383a', 'أسود': '#33383a', 'اسمر': '#4a3a2a',
  'رمادي': '#9aa0a3', 'جراي': '#9aa0a3', 'بيج': '#dfd0b2', 'بني': '#6b4a2f',
  'خشبي': '#8a5a2b', 'ذهبي': '#c9a227', 'اخضر': '#3d6b4f', 'أخضر': '#3d6b4f',
  'ازرق': '#2f5d8a', 'أزرق': '#2f5d8a', 'نحاسي': '#a4673a'
};
const colorOf = (name) => COLORS[String(name || '').trim()] || '#e6e6e6';

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * k));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * k));
  const b = Math.min(255, Math.round((n & 255) * k));
  return `rgb(${r},${g},${b})`;
};

function meshPattern(ctx) {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  const g = c.getContext('2d');
  g.strokeStyle = '#8d9b9b'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, 8); g.lineTo(8, 0); g.stroke();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(8, 8); g.stroke();
  return ctx.createPattern(c, 'repeat');
}

// ===== هندسة الوحدة: بترجع صناديق بالسنتيمتر =====
export function buildBoxes(unit, settings) {
  const S = settings || {};
  const W = Number(unit.widthCm), H = Number(unit.heightCm);
  if (!(W > 0) || !(H > 0)) return [];
  const def = (S.systems || {})[unit.system] || {};
  const ps = (S.profileSystems || {})[unit.profileSystem || (S.defaultProfileSystemByType || {})[unit.system]] || {};
  const vis = ps.visual || {};
  const frameT = (vis.frameMm || 55) / 10;      // عرض قطاع الحلق سم
  const depth = (vis.depthMm || 60) / 10;       // عمق القطاع سم
  const sashT = (vis.sashMm || 45) / 10;
  const leaves = Math.max(1, Math.min(6, Number(unit.leaves) || def.leavesCount || 1));
  const boxColor = colorOf(unit.color);
  const glassCol = '#bcd7e2';
  const boxes = [];
  const add = (x, y, z, w, h, d, color, extra = {}) =>
    boxes.push({ x, y, z, w, h, d, color, ...extra });

  const sides = (def.frame && def.frame.sides) || 'none';
  const t = frameT;
  if (sides !== 'none') {
    add(0, H / 2 - t / 2, 0, W, t, depth, boxColor);              // عتبة علوية
    if (sides === 'all') add(0, -H / 2 + t / 2, 0, W, t, depth, boxColor); // عتبة سفلية
    add(-W / 2 + t / 2, 0, 0, t, H - (sides === 'all' ? 2 * t : t), depth, boxColor);
    add(W / 2 - t / 2, 0, 0, t, H - (sides === 'all' ? 2 * t : t), depth, boxColor);
  }

  const innerW = W - (sides !== 'none' ? 2 * t : 0);
  const innerH = H - (sides === 'all' ? 2 * t : sides === 'top' ? t : 0);
  const innerCY = sides === 'all' ? 0 : sides === 'top' ? -t / 2 : 0;

  if (def.leaves) {
    const leafW = innerW / leaves;
    for (let i = 0; i < leaves; i++) {
      const cx = -innerW / 2 + leafW * (i + 0.5);
      const zOff = leaves > 1 ? (i % 2 === 0 ? -depth * 0.28 : depth * 0.28) : 0;
      const st = sashT;
      // إطار الدرفة
      add(cx, innerCY + innerH / 2 - st / 2, zOff, leafW, st, depth * 0.75, boxColor);
      add(cx, innerCY - innerH / 2 + st / 2, zOff, leafW, st, depth * 0.75, boxColor);
      add(cx - leafW / 2 + st / 2, innerCY, zOff, st, innerH - 2 * st, depth * 0.75, boxColor);
      add(cx + leafW / 2 - st / 2, innerCY, zOff, st, innerH - 2 * st, depth * 0.75, boxColor);
      // الزجاج
      add(cx, innerCY, zOff, leafW - 2 * st, innerH - 2 * st, 1.2, glassCol, { glass: true });
    }
    // المقبض على الجهة الحرة: لو المفصلة يمين، المقبض على الشمال
    if (unit.openDir === 'left' || unit.openDir === 'right') {
      const side = unit.openDir === 'left' ? 1 : -1;
      add(side * (innerW / 2 - 7), innerCY - innerH * 0.05, depth * 0.5, 2.6, 16, 3.4, '#8b9296');
    }
  } else if (def.glass) {
    add(0, innerCY, 0, innerW, innerH, 1.2, glassCol, { glass: true });
  }
  if (def.frame && def.frame.role === 'screen') {
    add(0, innerCY, 0, innerW, innerH, 1.2, '#c9d3d3', { mesh: true });
  }
  return boxes;
}

// ===== الإسقاط والرسم =====
export function renderBoxes(canvas, boxes, opts = {}) {
  const cssW = canvas.clientWidth || opts.width || 320;
  const cssH = canvas.clientHeight || opts.height || 220;
  const dpr = opts.pixelRatio || Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  ctx.fillStyle = opts.background || '#f4f1ea';
  ctx.fillRect(0, 0, cssW, cssH);
  if (!boxes.length) return;

  const size = boxes.reduce((a, b) => Math.max(a, b.x + b.w / 2, b.y + b.h / 2), 1);
  const yaw = opts.yaw == null ? -0.42 : opts.yaw;
  const pitch = opts.pitch == null ? 0.18 : opts.pitch;
  const zoom = Math.max(0.4, Math.min(3, Number(opts.zoom) || 1));
  const dist = (size * (Number(opts.distFactor) || 2.6)) / zoom;
  const focal = Math.min(cssW, cssH) * 1.55;
  const cx = cssW / 2 + (Number(opts.panX) || 0);
  const cy = cssH / 2 + (Number(opts.panY) || 0);
  const light = { x: -0.35, y: 0.72, z: 0.6 };

  const rot = (p) => {
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    let x = p.x * cyw + p.z * syw;
    let z = -p.x * syw + p.z * cyw;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const y = p.y * cp - z * sp;
    z = p.y * sp + z * cp;
    return { x, y, z };
  };
  const project = (p) => {
    const d = p.z + dist;
    const k = focal / Math.max(d, 1);
    return { x: cx + p.x * k, y: cy - p.y * k, z: d };
  };

  const faces = [];
  for (const b of boxes) {
    const hx = b.w / 2, hy = b.h / 2, hz = b.d / 2;
    const v = [
      { x: b.x - hx, y: b.y - hy, z: b.z - hz }, { x: b.x + hx, y: b.y - hy, z: b.z - hz },
      { x: b.x + hx, y: b.y + hy, z: b.z - hz }, { x: b.x - hx, y: b.y + hy, z: b.z - hz },
      { x: b.x - hx, y: b.y - hy, z: b.z + hz }, { x: b.x + hx, y: b.y - hy, z: b.z + hz },
      { x: b.x + hx, y: b.y + hy, z: b.z + hz }, { x: b.x - hx, y: b.y + hy, z: b.z + hz }
    ].map(rot);
    const quads = [
      [0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]
    ];
    for (const q of quads) {
      const pts = q.map((i) => v[i]);
      const p2 = pts.map(project);
      const area = (p2[1].x - p2[0].x) * (p2[2].y - p2[0].y) - (p2[2].x - p2[0].x) * (p2[1].y - p2[0].y);
      if (Math.abs(area) < 0.5) continue;
      const n = { x: 0, y: 0, z: 0 };
      const ax = pts[1].x - pts[0].x, ay = pts[1].y - pts[0].y, az = pts[1].z - pts[0].z;
      const bx = pts[2].x - pts[0].x, by = pts[2].y - pts[0].y, bz = pts[2].z - pts[0].z;
      n.x = ay * bz - az * by; n.y = az * bx - ax * bz; n.z = ax * by - ay * bx;
      const len = Math.hypot(n.x, n.y, n.z) || 1;
      n.x /= len; n.y /= len; n.z /= len;
      const mid = { x: (pts[0].x + pts[2].x) / 2, y: (pts[0].y + pts[2].y) / 2, z: (pts[0].z + pts[2].z) / 2 };
      if (n.x * mid.x + n.y * mid.y + n.z * (mid.z + dist) > 0) continue;  // وجه مش باين
      const lam = Math.max(0, n.x * light.x + n.y * light.y + n.z * light.z);
      faces.push({
        pts: p2, depth: (pts[0].z + pts[1].z + pts[2].z + pts[3].z) / 4,
        color: b.glass ? glassShade(lam) : shade(b.color, 0.62 + 0.42 * lam),
        alpha: b.glass ? 0.55 : 1, mesh: b.mesh
      });
    }
  }
  faces.sort((a, b) => b.depth - a.depth);
  const pattern = meshPattern(ctx);
  for (const f of faces) {
    ctx.beginPath();
    ctx.moveTo(f.pts[0].x, f.pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(f.pts[i].x, f.pts[i].y);
    ctx.closePath();
    ctx.globalAlpha = f.alpha;
    ctx.fillStyle = f.mesh ? pattern : f.color;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(20,40,40,.18)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function glassShade(lam) {
  const k = 0.55 + 0.45 * lam;
  return `rgba(${Math.round(150 * k)},${Math.round(196 * k)},${Math.round(214 * k)},0.55)`;
}

/** الرسم في canvas جوه الصفحة. */
export function drawUnit(canvas, unit, settings, opts = {}) {
  const boxes = buildBoxes(unit, settings);
  if (!boxes.length) return null;
  const ratio = Number(unit.widthCm) > 0 && Number(unit.heightCm) > 0 ? Number(unit.heightCm) / Number(unit.widthCm) : 1;
  const base = opts.big ? 300 : 190;
  const h = Math.max(110, Math.min(opts.big ? 340 : 220, Math.round(base * Math.min(Math.max(ratio, 0.55), 1.6) * 0.8)));
  canvas.style.width = '100%';
  canvas.style.height = h + 'px';
  canvas.style.borderRadius = '12px';
  canvas.style.display = 'block';
  renderBoxes(canvas, boxes, opts);
  return boxes;
}

/** صورة PNG للوحدة — للورقة وللمشاركة. */
export function sceneImage(unit, settings, px = 520) {
  const cv = document.createElement('canvas');
  cv.width = px; cv.height = Math.round(px * 0.68);
  const boxes = buildBoxes(unit, settings);
  renderBoxes(cv, boxes, { width: cv.width, height: cv.height, background: '#ffffff' });
  return cv.toDataURL('image/png');
}

/**
 * صناديق الأمر كله في مشهد واحد: الأضلاع (ضلع، L، U) والدرف فوق وتحت.
 * كل وحدة بتتحوّل صناديق، وبتتحط في مكانها على الضلع بتاعها بدل ما تتعرض لوحدها.
 */
export function buildOrderBoxes(units = [], settings = {}) {
  const list = (units || []).filter((u) => Number(u.widthCm) > 0 && Number(u.heightCm) > 0);
  if (!list.length) return [];
  const S = settings || {};
  const runs = new Map();
  for (const u of list) {
    const key = String(u.run || '');
    if (!runs.has(key)) runs.set(key, []);
    runs.get(key).push(u);
  }
  const boxes = [];
  let ox = 0, oz = 0;
  let runIndex = 0;
  for (const [, group] of runs) {
    const baseH = Math.max(0, ...group.filter((u) => u.tier !== 'wall_low').map((u) => Number(u.heightCm) || 0));
    const runLen = group.reduce((a, u) => a + (Number(u.widthCm) || 0), 0);
    // الضلع الأول على المحور X، والرجوع بيتلف ٩٠° (L و U)
    const dir = runIndex === 0 ? 'x+' : 'z+';
    const originX = runIndex === 0 ? ox : (runIndex === 1 ? ox + runLen : ox);
    const originZ = runIndex === 0 ? oz : oz;
    // الدرف فوق بتقف فوق الدرف اللي تحتها في نفس المكان، مش بعدها على نفس السطر
    let alongBase = 0, alongUpper = 0;
    for (const u of group) {
      const w = Number(u.widthCm) || 0;
      const h = Number(u.heightCm) || 0;
      const isUpper = u.tier === 'wall_low';
      const yShift = isUpper ? baseH + 6 + h / 2 : h / 2;
      const centre = (isUpper ? alongUpper : alongBase) + w / 2;
      for (const b of buildBoxes(u, S)) {
        let bx = b.x, bz = b.z, bw = b.w, bd = b.d;
        if (dir === 'z+') { const t = bx; bx = -bz; bz = t; const tw = bw; bw = bd; bd = tw; }
        boxes.push({
          ...b,
          x: originX + centre + bx,
          z: originZ + (dir === 'z+' ? along + bz : bz),
          y: b.y + yShift,
          w: bw, d: bd
        });
      }
      if (isUpper) alongUpper += w; else alongBase += w;
    }
    if (dir === 'x+') ox += runLen + 10; else oz += runLen + 10;
    runIndex += 1;
  }
  if (!boxes.length) return boxes;
  // توسيط المشهد: من غير كده الرسم بيطلع في ركن الكانفس
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const b of boxes) {
    minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
    minZ = Math.min(minZ, b.z - b.d / 2); maxZ = Math.max(maxZ, b.z + b.d / 2);
  }
  const cxB = (minX + maxX) / 2, cyB = (minY + maxY) / 2, czB = (minZ + maxZ) / 2;
  for (const b of boxes) { b.x -= cxB; b.y -= cyB; b.z -= czB; }
  return boxes;
}

/** رسم الأمر كله في كانفس واحد (وحدة واحدة مجمّعة، مش بنود جنب بعض). */
export function drawOrder(canvas, units, settings, opts = {}) {
  const boxes = buildOrderBoxes(units, settings);
  if (!boxes.length) return null;
  canvas.style.width = '100%';
  canvas.style.height = (opts.big ? 340 : 260) + 'px';
  canvas.style.borderRadius = '12px';
  canvas.style.display = 'block';
  renderBoxes(canvas, boxes, opts);
  return boxes;
}

/** صورة PNG للأمر كله (كل الوحدات في مشهد واحد) — للعميل وللمشاركة. */
export function orderImage(units, settings, px = 1200) {
  const boxes = buildOrderBoxes(units, settings);
  if (!boxes.length) return null;
  const cv = document.createElement('canvas');
  cv.width = px;
  cv.height = Math.round(px * 0.66);
  renderBoxes(cv, boxes, { width: cv.width, height: cv.height, background: '#ffffff', pixelRatio: 1, distFactor: 3.4 });
  return cv.toDataURL('image/png');
}

/**
 * مجسم التصميم: الوحدات بتتقري من **مكانها على الحيطة** في المسقط (نفس الأوضة والزوايا)،
 * كل وحدة تفضل وحدة واحدة (مفيش تفجير لدرف)، والأبعاد بالسنتيمتر زي الرسم.
 */
export function buildDesignBoxes(design = {}, settings = {}) {
  const walls = ((design.room || {}).walls) || [];
  const units = design.units || [];
  const boxes = [];
  for (const w of walls) {
    const ax = Number(w.ax), ay = Number(w.ay), bx = Number(w.bx), by = Number(w.by);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    const nx = -uy, ny = ux; // ناحية جوّه الأوضة — نفس اتجاه رسم المسقط
    const th = Math.atan2(uy, ux);
    const cos = Math.cos(th), sin = Math.sin(th);
    for (const p of w.placed || []) {
      const u = units.find((x) => x.fromDesign === p.id);
      if (!u || !(Number(u.widthCm) > 0) || !(Number(u.heightCm) > 0)) continue;
      const depth = Number(p.depthCm) || 60;
      const along = Number(p.offsetCm) + Number(p.widthCm) / 2;
      const px = ax + ux * along + nx * (depth / 2);
      const pz = ay + uy * along + ny * (depth / 2);
      for (const b of buildBoxes(u, settings)) {
        // محاور الوحدة: x على طول الحيطة، z للعمق جوّه الأوضة، y لفوق
        const rx = b.x * cos - b.z * sin;
        const rz = b.x * sin + b.z * cos;
        boxes.push({ ...b, x: px + rx, z: pz + rz, y: b.y });
      }
    }
  }
  if (!boxes.length) return boxes;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const b of boxes) {
    minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
    minZ = Math.min(minZ, b.z - b.d / 2); maxZ = Math.max(maxZ, b.z + b.d / 2);
  }
  const cxB = (minX + maxX) / 2, cyB = (minY + maxY) / 2, czB = (minZ + maxZ) / 2;
  for (const b of boxes) { b.x -= cxB; b.y -= cyB; b.z -= czB; }
  return boxes;
}

/** رسم التصميم مجسم في كانفس. */
export function drawDesign(canvas, design, settings, opts = {}) {
  const boxes = buildDesignBoxes(design, settings);
  if (!boxes.length) return null;
  // كادر أقرب للوحدات: الأرضية بتفضل ظاهرة للمقاس، بس الكاميرا مش بتضيع الوحدات
  opts = { distFactor: 2.6, pitch: 0.2, ...opts };
  canvas.style.width = '100%';
  canvas.style.height = (opts.big ? 340 : 260) + 'px';
  canvas.style.borderRadius = '12px';
  canvas.style.display = 'block';
  renderBoxes(canvas, boxes, opts);
  return boxes;
}
