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
  const dist = size * 2.6;
  const focal = Math.min(cssW, cssH) * 1.55;
  const cx = cssW / 2;
  const cy = cssH / 2;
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
