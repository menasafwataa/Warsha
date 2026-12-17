// مجسم الوحدة: رسم 3D من نفس بيانات أمر الشغل، من غير أي مكتبة ومن غير نت.
// كل حاجة boxes في فضاء بالسنتيمتر، إسقاط منظوري، وترتيب الأوجه من الأبعد للأقرب (painter's).
// بيفتح في أقل من ٥٠ مللي على موبايل متوسط: الرسم Canvas 2D عادي، مفيش WebGL ولا صور.

const COLORS = {
  'أبيض': '#efefef', 'اسود': '#33383a', 'أسود': '#33383a', 'اسمر': '#4a3a2a',
  'رمادي': '#9aa0a3', 'جراي': '#9aa0a3', 'بيج': '#dfd0b2', 'بني': '#6b4a2f',
  'خشبي': '#8a5a2b', 'ذهبي': '#c9a227', 'اخضر': '#3d6b4f', 'أخضر': '#3d6b4f',
  'ازرق': '#2f5d8a', 'أزرق': '#2f5d8a', 'نحاسي': '#a4673a'
};
// كتالوج الإنهاءات المسجّل في البرنامج هو المصدر: اسم اللون ← الـhex المسجّل.
// لو الاسم مش في الكتالوج، بنرجع للجدول القديم (ألوان أساسية)، وإلا رمادي محايد.
function catalogueHex(settings) {
  const map = new Map();
  const put = (f) => {
    const name = String((f && (f.name || f.key)) || '').trim();
    const hex = String((f && f.hex) || '');
    if (name && /^#[0-9a-f]{6}$/i.test(hex)) map.set(name, hex);
  };
  const S = settings || {};
  for (const ps of Object.values(S.profileSystems || {})) for (const f of (ps && ps.finishes) || []) put(f);
  for (const f of Array.isArray(S.colors) ? S.colors : []) put(f);
  return map;
}

export function colorOf(name, settings) {
  const key = String(name || '').trim();
  if (!key) return '#e6e6e6';
  const hit = catalogueHex(settings).get(key);
  if (hit) return hit;
  return COLORS[key] || '#e6e6e6';
}

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * k));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * k));
  const b = Math.min(255, Math.round((n & 255) * k));
  return `rgb(${r},${g},${b})`;
};

/** تقسيمة عرض الدرف: من التصميم لو متسجلة وصح، وإلا بالتساوي. */
export function leafWidthsOf(unit = {}, leaves = 1, innerW = 0) {
  const n = Math.max(1, Math.min(6, Number(leaves) || 1));
  const given = Array.isArray(unit.leafWidthsCm) ? unit.leafWidthsCm.map(Number).filter((x) => x > 0) : [];
  if (given.length === n) {
    const sum = given.reduce((a, b) => a + b, 0);
    if (sum > 0) return given.map((w) => (w / sum) * innerW);
  }
  return Array.from({ length: n }, () => innerW / n);
}

/** سماكة الزجاج بالسنتيمتر من نوع الزجاج المسجّل (مثال: «سنجل 6» ← ٠٫٦ سم). */
export function glassThicknessCm(glass) {
  const m = /(\d+(?:\.\d+)?)/.exec(String(glass || ''));
  const mm = m ? Number(m[1]) : 6;
  return Math.max(0.4, Math.min(3, (Number.isFinite(mm) ? mm : 6) / 10));
}

const shadeHex = (hex, k) => {
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `#${[ch((n >> 16) & 255), ch((n >> 8) & 255), ch(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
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
  const boxColor = colorOf(unit.color, S);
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

  // الحوايز: كل حويز زيادة بيقف بينه وبين اللي جنبه قايم فاصل
  const sashes = Math.max(1, Math.min(8, Number(unit.sashes) || 1));
  if (sashes > 1 && !unit.item) {
    const col = '#b9bfc2';
    for (let i = 1; i < sashes; i++) {
      const mx = -W / 2 + (W / sashes) * i;
      add(mx, 0, 0, frameT * 0.7, H, depth * 0.9, col);
    }
  }
  // عناصر المطبخ كخامات: كل نوع له شكله — حوض، بوتاجاز، فرن، رخام
  const item = String(unit.item || '');
  if (item === 'sink') {
    add(0, H * 0.42, 0, W - 8, H * 0.1, depth * 0.5, '#9aa3a8');           // الحلة المعدنية
    add(0, H * 0.36, 0, W - 12, H * 0.08, depth * 0.36, '#c9d1d4');          // القاع
    add(0, H * 0.5, -depth * 0.3, 3, H * 0.18, 3, '#7d8588');                // الحنفية
  } else if (item === 'stove') {
    add(0, H * 0.5, 0, W - 4, 2, depth - 6, '#3a3f42');                      // سطح البوتاجاز
    for (const [bx, bz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      add(bx * (W / 4.4), H * 0.5 + 1.2, bz * (depth / 4.4), 12, 0.8, 12, '#22262a'); // الشعلات
    }
  } else if (item === 'oven') {
    add(0, H * 0.5, depth * 0.3, W - 6, H - 8, 2.4, '#33383a');              // وش الفرن
    add(0, H * 0.72, depth * 0.3 + 1.4, W - 14, 3, 1.6, '#c9d1d4');          // الإيد
    add(0, H * 0.34, depth * 0.3 + 1.4, W - 16, H * 0.3, 0.8, '#1f2326');    // الزجاج
  } else if (item === 'marble') {
    add(0, 0, 0, W, Math.max(2, H), depth, '#ded8cc');                       // الرخامة
  }
  // وحدة مطبخ: الدرفة وش سادة بلون التشطيب (مش زجاج)، وبينها فراغ ٢ مم
  const kitchenFace = unit.system === 'kitchen' && !unit.glass;
  // تقسيمة الدرف: من التصميم لو متسجلة، وإلا بالتساوي
  const widths = leafWidthsOf(unit, leaves, innerW);
  const glassCm = glassThicknessCm(unit.glass);
  if (def.leaves) {
    const gap = kitchenFace ? 0.2 : 0;
    let cursor = -innerW / 2;
    for (let i = 0; i < leaves; i++) {
      const leafW = widths[i];
      const cx = cursor + leafW / 2;
      cursor += leafW;
      const zOff = kitchenFace ? 0 : leaves > 1 ? (i % 2 === 0 ? -depth * 0.28 : depth * 0.28) : 0;
      const st = kitchenFace ? 1.2 : sashT;
      if (kitchenFace) {
        add(cx, innerCY, depth * 0.32, leafW - gap, innerH - gap, 1.8, boxColor);
        add(cx, innerCY, depth * 0.32 + 1.1, leafW - gap - 8, innerH - gap - 8, 0.6, shadeHex(boxColor, 0.92));
      } else {
        add(cx, innerCY + innerH / 2 - st / 2, zOff, leafW, st, depth * 0.75, boxColor);
        add(cx, innerCY - innerH / 2 + st / 2, zOff, leafW, st, depth * 0.75, boxColor);
        add(cx - leafW / 2 + st / 2, innerCY, zOff, st, innerH - 2 * st, depth * 0.75, boxColor);
        add(cx + leafW / 2 - st / 2, innerCY, zOff, st, innerH - 2 * st, depth * 0.75, boxColor);
        add(cx, innerCY, zOff, leafW - 2 * st, innerH - 2 * st, glassCm, glassCol, { glass: true });
      }
    }
    // المقبض على الجهة الحرة: لو المفصلة يمين، المقبض على الشمال
    if ((unit.hinge || unit.openDir) === 'left' || (unit.hinge || unit.openDir) === 'right') {
      const side = (unit.hinge || unit.openDir) === 'left' ? 1 : -1;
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
    if (b.kind === 'wall') {
      const toEye = { x: eye.x - cx, z: eye.z - cz };
      const toWall = { x: b.x - cx, z: b.z - cz };
      if (toEye.x * toWall.x + toEye.z * toWall.z > 0) continue; // حيطة على ناحية المشاهد
    }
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
 * مجسم الأوضة: أرضية + حيطان + الوحدات في مكانها، والكاميرا في مستوى العين.
 * الحيطة اللي بين الكاميرا والمشهد بتتشال عشان تشوف جوه الأوضة.
 */
function pointInWalls(walls, x, z) {
  let inside = false;
  for (let i = 0, j = walls.length - 1; i < walls.length; j = i++) {
    const xi = Number(walls[i].ax), zi = Number(walls[i].ay);
    const xj = Number(walls[j].ax), zj = Number(walls[j].ay);
    const hit = ((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / ((zj - zi) || 1e-6) + xi);
    if (hit) inside = !inside;
  }
  return inside;
}

export function buildRoomScene(design = {}, settings = {}, opts = {}) {
  const walls = ((design.room || {}).walls) || [];
  const units = design.units || [];
  const yaw = Number(opts.yaw) || 0;
  const boxes = [];
  if (!walls.length) return boxes;

  const xs = walls.flatMap((w) => [Number(w.ax), Number(w.bx)]);
  const zs = walls.flatMap((w) => [Number(w.ay), Number(w.by)]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);

  // أرضية: بلاطات صغيرة (الترتيب بالعمق بيبقى صح مع القطع الصغيرة)
  const tile = 25;
  for (let x = minX; x < maxX; x += tile) {
    for (let z = minZ; z < maxZ; z += tile) {
      const cx = x + tile / 2, cz = z + tile / 2;
      if (!pointInWalls(walls, cx, cz)) continue;
      boxes.push({ x: cx, z: cz, y: -1, w: tile, d: tile, h: 2, color: '#e9e3d7', kind: 'floor' });
    }
  }

  // حيطان: شرايح قصيرة، والحيطة اللي على ناحية الكاميرا بتتشال
  const wallH = 260, seg = 40, thick = 6;
  const camDir = { x: Math.sin(yaw), z: Math.cos(yaw) }; // اتجاه نظر الكاميرا في المستوى
  for (const w of walls) {
    const ax = Number(w.ax), ay = Number(w.ay), bx = Number(w.bx), by = Number(w.by);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    const nx = -uy, ny = ux; // ناحية جوّه الأوضة
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    // اتجاه برّه الأوضة
    const ox = pointInWalls(walls, mx + nx * 5, my + ny * 5) ? -nx : nx;
    const oy = pointInWalls(walls, mx + nx * 5, my + ny * 5) ? -ny : ny;
    const isX = Math.abs(ux) >= Math.abs(uy);
    boxes.push({
      x: mx + ox * (thick / 2), z: my + oy * (thick / 2), y: wallH / 2,
      w: isX ? len : thick, d: isX ? thick : len, h: wallH,
      color: '#efe9dc', kind: 'wall', normal: { x: ox, z: oy }
    });
  }

  // الوحدات: في مكانها على الحيطة، قاعدة على الأرضية، وكل وحدة وحدة واحدة
  for (const w of walls) {
    const ax = Number(w.ax), ay = Number(w.ay), bx = Number(w.bx), by = Number(w.by);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    const nx = -uy, ny = ux;
    const th = Math.atan2(uy, ux);
    const cos = Math.cos(th), sin = Math.sin(th);
    // ارتفاع قاعدة الوحدات الأرضية على الحيطة: الرخام بيقف فوقها مش على الأرض
    const baseTop = Math.max(0, ...((w.placed || []).filter((x) => (x.tier || 'base') === 'base' && !x.item)
      .map((x) => Number(x.heightCm) || 0)), 0) || 85;
    for (const p of w.placed || []) {
      const u = units.find((x) => x.fromDesign === p.id);
      if (!u || !(Number(u.widthCm) > 0) || !(Number(u.heightCm) > 0)) continue;
      const depth = Number(p.depthCm) || 60;
      const along = Number(p.offsetCm) + Number(p.widthCm) / 2;
      const px = ax + ux * along + nx * (depth / 2);
      const pz = ay + uy * along + ny * (depth / 2);
      const unitBoxes = buildBoxes(u, settings);
      // صناديق الوحدة بتترسم بإحداثيات محلية؛ بنوسّطها على مركز الوحدة عشان الوش ما يتزحزش
      // نص عرض (ده اللي كان بيخلّي كل وحدة تقطع اللي جنبها).
      if (unitBoxes.length) {
        const minBx = Math.min(...unitBoxes.map((b) => b.x - b.w / 2));
        const maxBx = Math.max(...unitBoxes.map((b) => b.x + b.w / 2));
        const mid = (minBx + maxBx) / 2;
        if (Number.isFinite(mid) && Math.abs(mid) > 0.01) for (const b of unitBoxes) b.x -= mid;
      }
      // جسم الخزانة: يعطي الوحدة عمقها الحقيقي بدل ما تبقى واجهة رفيعة
      const h = Number(u.heightCm) || 85;
      unitBoxes.unshift({ x: 0, y: 0, z: 0, w: Number(u.widthCm) - 2, h, d: depth - 4, color: '#e4dfd2', kind: 'body' });
      // الوحدة بتقف على الأرضية: أدنى نقطة في صناديقها تبقى على ٠
      const minY = Math.min(...unitBoxes.map((b) => b.y - b.h / 2));
      // الرخام: سطحه السفلي على ارتفاع الوحدات الأرضية اللي تحته بالظبط
      const lift = (p.tier || 'base') === 'top'
        ? (Math.max(0, ...((w.placed || []).filter((x) => (x.tier || 'base') === 'base' && !x.item
          && !((Number(x.offsetCm) || 0) + (Number(x.widthCm) || 0) <= p.offsetCm || (Number(x.offsetCm) || 0) >= p.offsetCm + p.widthCm))
          .map((x) => Number(x.heightCm) || 0)), 0) || baseTop)
        : 0;
      for (const b of unitBoxes) {
        const rx = b.x * cos - b.z * sin;
        const rz = b.x * sin + b.z * cos;
        boxes.push({ ...b, x: px + rx, z: pz + rz, y: b.y - minY + lift });
      }
      // قاعدة غامقة ١٠ سم تحت الوحدة الأرضية (شريط أسود زي المطبخ الحقيقي)
      if ((p.tier || 'base') === 'base') {
        const pw = Number(p.widthCm) || 60;
        boxes.push({
          x: px - ux * 0, z: pz, y: 5,
          w: isXWall(ux, uy) ? pw : depth - 6,
          d: isXWall(ux, uy) ? depth - 6 : pw,
          h: 10, color: '#33383a', kind: 'plinth',
        });
      }
      if (globalThis.__dbgBox) {
        const bx = unitBoxes.map((b) => ({ l: +(b.x - b.w / 2).toFixed(1), r: +(b.x + b.w / 2).toFixed(1) }));
        globalThis.__dbgBox.push({ id: p.id, tier: p.tier, center: +px.toFixed(1), w: p.widthCm, boxes: bx.slice(0, 4), n: unitBoxes.length });
      }
      // ظل بسيط على الأرضية تحت الوحدة
      boxes.push({
        x: px + nx * 6, z: pz + ny * 6, y: 0.6,
        w: isXWall(ux, uy) ? Number(p.widthCm) + 6 : depth + 6,
        d: isXWall(ux, uy) ? depth + 6 : Number(p.widthCm) + 6,
        h: 1.2, color: '#c4bcaa', kind: 'shadow'
      });
    }
  }

  // توسيط المشهد أفقياً وبس (الارتفاع بيفضل من الأرضية)
  let mnX = Infinity, mxX = -Infinity, mnZ = Infinity, mxZ = -Infinity;
  for (const b of boxes) {
    mnX = Math.min(mnX, b.x - b.w / 2); mxX = Math.max(mxX, b.x + b.w / 2);
    mnZ = Math.min(mnZ, b.z - b.d / 2); mxZ = Math.max(mxZ, b.z + b.d / 2);
  }
  const cx = (mnX + mxX) / 2, cz = (mnZ + mxZ) / 2;
  // الارتفاع مبيتغيّرش: الأرضية على ٠ عشان الكاميرا تعرف ارتفاع العين الحقيقي
  for (const b of boxes) { b.x -= cx; b.z -= cz; }
  return boxes;
}

function isXWall(ux, uy) { return Math.abs(ux) >= Math.abs(uy); }


/** كاميرا صريحة: عين بره الأوضة على ارتفاع العين، بتنظر لجوه، والحيطة القريبة بتتشال. */
export function renderRoomScene(canvas, boxes, opts = {}) {
  const cssW = canvas.clientWidth || opts.width || 340;
  const cssH = canvas.clientHeight || opts.height || 300;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // خلفية بسيطة متدرجة عشان المشهد يبان له عمق
  const bg = opts.background || '#f7f4ee';
  const grad = ctx.createLinearGradient(0, 0, 0, cssH);
  grad.addColorStop(0, '#fbf9f4');
  grad.addColorStop(1, bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cssW, cssH);
  if (!boxes.length) return;

  const az = Number(opts.yaw) || 0;
  const zoom = Math.max(0.4, Math.min(3, Number(opts.zoom) || 1));
  // الموضوع اللي بيتصوّر: الوحدات نفسها. الكاميرا بتتقاس عليها، والأوضة بتبقى حواليها.
  const subject = boxes.filter((b) => b.kind === 'body');
  const subj = subject.length ? subject : boxes;
  let sMinX = Infinity, sMaxX = -Infinity, sMinY = Infinity, sMaxY = -Infinity, sMinZ = Infinity, sMaxZ = -Infinity;
  for (const b of subj) {
    sMinX = Math.min(sMinX, b.x - b.w / 2); sMaxX = Math.max(sMaxX, b.x + b.w / 2);
    sMinY = Math.min(sMinY, b.y - b.h / 2); sMaxY = Math.max(sMaxY, b.y + b.h / 2);
    sMinZ = Math.min(sMinZ, b.z - b.d / 2); sMaxZ = Math.max(sMaxZ, b.z + b.d / 2);
  }
  const focus = { x: (sMinX + sMaxX) / 2, y: (sMinY + sMaxY) / 2, z: (sMinZ + sMaxZ) / 2 };
  const subjW = Math.max(sMaxX - sMinX, sMaxZ - sMinZ, 60);
  const subjH = Math.max(sMaxY - sMinY, 60);
  // عين على ارتفاع العين، والكاميرا أفقية تقريباً (مش من فوق)
  const eyeY = Math.max(sMaxY + subjH * 0.22, 150);
  const R = (Math.max(subjW, subjH) * 1.9) / zoom;
  const dirX = Math.sin(az), dirZ = Math.cos(az);
  const eye = { x: focus.x + dirX * R, y: eyeY, z: focus.z + dirZ * R };
  // الكاميرا أفقية تقريباً (ميل بسيط لتحت)، مش من فوق
  const target = { x: focus.x, y: eyeY - R * 0.1, z: focus.z };
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  const norm = (v) => { const l = Math.hypot(v.x, v.y, v.z) || 1; return { x: v.x / l, y: v.y / l, z: v.z / l }; };
  const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const f = norm(sub(target, eye));
  const r = norm(cross(f, { x: 0, y: 1, z: 0 }));
  const u = cross(r, f);
  const toCam = (p) => { const v = sub(p, eye); return { x: dot(v, r), y: dot(v, u), z: dot(v, f) }; };
  // الكادر على الوحدات: بنقيس إسقاط الوحدات نفسها في كادر الكاميرا، فالوحدات تملأ الصورة
  let minSx = Infinity, maxSx = -Infinity, minSy = Infinity, maxSy = -Infinity;
  for (const b of subj) {
    const hx = b.w / 2, hy = b.h / 2, hz = b.d / 2;
    const corners = [
      { x: b.x - hx, y: b.y - hy, z: b.z - hz }, { x: b.x + hx, y: b.y - hy, z: b.z - hz },
      { x: b.x + hx, y: b.y + hy, z: b.z - hz }, { x: b.x - hx, y: b.y + hy, z: b.z - hz },
      { x: b.x - hx, y: b.y - hy, z: b.z + hz }, { x: b.x + hx, y: b.y - hy, z: b.z + hz },
      { x: b.x + hx, y: b.y + hy, z: b.z + hz }, { x: b.x - hx, y: b.y + hy, z: b.z + hz }
    ];
    for (const c of corners) {
      const p = toCam(c);
      if (p.z < 8) continue;
      const sx = p.x / p.z, sy = p.y / p.z;
      minSx = Math.min(minSx, sx); maxSx = Math.max(maxSx, sx);
      minSy = Math.min(minSy, sy); maxSy = Math.max(maxSy, sy);
    }
  }
  if (!Number.isFinite(minSx)) return;
  const spanX = Math.max(maxSx - minSx, 0.25), spanY = Math.max(maxSy - minSy, 0.25);
  const focal = 0.86 * Math.min(cssW / spanX, cssH / spanY);
  const ox = cssW / 2 - (focal * (minSx + maxSx)) / 2 + (Number(opts.panX) || 0);
  const oy = cssH * 0.62 + (focal * (minSy + maxSy)) / 2 + (Number(opts.panY) || 0);
  const light = norm({ x: -0.4, y: 0.8, z: 0.45 });
  const fill = norm({ x: 0.65, y: 0.45, z: -0.35 }); // ضوء تاني خفيف عشان الجوانب ما تبقاش سودة
  const faces = [];


  for (const b of boxes) {
    // الحيطة اللي بين العين والوحدات بتتشال، عشان نشوف جوه الأوضة (بيت مفتوح)
    if (b.kind === 'wall' && (b.x - focus.x) * dirX + (b.z - focus.z) * dirZ > 0) continue;
    const hx = b.w / 2, hy = b.h / 2, hz = b.d / 2;
    const v = [
      { x: b.x - hx, y: b.y - hy, z: b.z - hz }, { x: b.x + hx, y: b.y - hy, z: b.z - hz },
      { x: b.x + hx, y: b.y + hy, z: b.z - hz }, { x: b.x - hx, y: b.y + hy, z: b.z - hz },
      { x: b.x - hx, y: b.y - hy, z: b.z + hz }, { x: b.x + hx, y: b.y - hy, z: b.z + hz },
      { x: b.x + hx, y: b.y + hy, z: b.z + hz }, { x: b.x - hx, y: b.y + hy, z: b.z + hz }
    ];
    const cam = v.map(toCam);
    const quads = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];
    for (const q of quads) {
      const cp = q.map((i) => cam[i]);
      if (cp.some((p) => p.z < 8)) continue;
      const mid = { x: (cp[0].x + cp[2].x) / 2, y: (cp[0].y + cp[2].y) / 2, z: (cp[0].z + cp[2].z) / 2 };
      // الوجه اللي ضهره للعين بيتشال
      const wp = q.map((i) => v[i]);
      const e1 = sub(wp[1], wp[0]), e2 = sub(wp[2], wp[0]);
      let n = cross(e1, e2);
      const nl = Math.hypot(n.x, n.y, n.z) || 1;
      n = { x: n.x / nl, y: n.y / nl, z: n.z / nl };
      const toEye = norm(sub(eye, wp[0]));
      if (dot(n, toEye) <= 0) continue;
      // الحيطة بنعرض وشها الداخلي بس، فالحيطة البعيدة تبان من جوه (بيت مفتوح)
      if (b.kind === 'wall') {
        const toCenter = { x: focus.x - wp[0].x, y: 0, z: focus.z - wp[0].z };
        if (dot({ x: n.x, y: 0, z: n.z }, toCenter) <= 0) continue;
      }
      const lam = Math.max(0, dot(n, light)) + 0.35 * Math.max(0, dot(n, fill));
      const pts = cp.map((p) => ({ x: ox + focal * p.x / p.z, y: oy - focal * p.y / p.z }));
      faces.push({
        pts, depth: (cp[0].z + cp[1].z + cp[2].z + cp[3].z) / 4,
        color: b.glass ? glassShade(lam) : shade(b.color, b.kind === 'wall' ? 0.84 + 0.2 * lam : 0.68 + 0.38 * lam),
        alpha: b.glass ? 0.55 : 1, mesh: b.mesh, kind: b.kind
      });
    }
  }
  faces.sort((a, b) => b.depth - a.depth);
  const pattern = meshPattern(ctx);
  for (const fc of faces) {
    ctx.beginPath();
    ctx.moveTo(fc.pts[0].x, fc.pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(fc.pts[i].x, fc.pts[i].y);
    ctx.closePath();
    ctx.globalAlpha = fc.alpha;
    ctx.fillStyle = fc.mesh ? pattern : fc.color;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (fc.kind !== 'floor' && fc.kind !== 'shadow' && fc.kind !== 'wall') {
      ctx.strokeStyle = 'rgba(20,40,40,.16)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
  }
}

/** رسم التصميم مجسم في كانفس: كاميرا في مستوى العين، والأوضة كاملة. */
export function designYaw(design = {}) {
  {
    let yaw = 0;
    // الكاميرا تبدأ من ناحية عكس الوحدات، فتبان واقفة قصاد المشاهد
    const walls = ((design.room || {}).walls) || [];
    const placed = walls.flatMap((w) => (w.placed || []).map((p) => ({ w, p })));
    if (placed.length) {
      const ax = Number(placed[0].w.ax), ay = Number(placed[0].w.ay), bx = Number(placed[0].w.bx), by = Number(placed[0].w.by);
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      const nx = -uy, ny = ux;
      const along = Number(placed[0].p.offsetCm) + Number(placed[0].p.widthCm) / 2;
      const ux2 = ax + ux * along, uz2 = ay + uy * along;
      const allX = walls.flatMap((w) => [Number(w.ax), Number(w.bx)]);
      const allZ = walls.flatMap((w) => [Number(w.ay), Number(w.by)]);
      const cx = (Math.min(...allX) + Math.max(...allX)) / 2, cz = (Math.min(...allZ) + Math.max(...allZ)) / 2;
      yaw = Math.atan2(cx - ux2, cz - uz2);
    }
    return yaw;
  }
}

export function drawDesign(canvas, design, settings, opts = {}) {
  const yaw = opts.yaw == null ? designYaw(design) : opts.yaw;
  const boxes = buildRoomScene(design, settings, { yaw });
  if (!boxes.length) return null;
  canvas.style.width = '100%';
  canvas.style.height = (Number(opts.height) || (opts.big ? 340 : 300)) + 'px';
  canvas.style.borderRadius = '12px';
  canvas.style.display = 'block';
  renderRoomScene(canvas, boxes, { background: '#f7f4ee', ...opts, yaw });
  return boxes;
}
