// عرض ٣D حقيقي بالكانفس: كاميرا بمنظور، إضاءة ناعمة، خامات بلون القطاع والزجاج،
// أرضية وحيطة محايدة وظل تحت كل وحدة. كله محلي — مفيش مكتبات برة.

import { finishesOf, resolveColourName } from './finishes.js';

const num = (v) => {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return Number.isFinite(n) ? n : 0;
};

// ألوان الخامات: نفس إحساس السوق — ألوميتال فضي، PVC أبيض، خشب، أكريليك، حديد
const MATERIAL_COLORS = {
  aluminium: '#c9ced4', pvc: '#f3f1ea', acrylic: '#ece4d6', steel: '#98a0a8', wood: '#b3855a'
};

const GLASS_COLORS = [
  [/عاكس|reflective|mirror/i, [150, 172, 186, 0.78]],
  [/مفرزن|frost|sand/i, [226, 233, 234, 0.88]],
  [/دبل|double|dbl/i, [196, 219, 228, 0.6]],
  [/ملون|tint|bronze|برونزي/i, [178, 168, 140, 0.62]],
  [/شفاف|clear|سيكوريت|sec/i, [200, 226, 238, 0.55]]
];

function hexToRgb(hex) {
  const h = String(hex || '').replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v, 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [200, 200, 200];
}
const css = (rgb, a = 1) => `rgba(${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])},${a})`;
const shade = (rgb, k) => rgb.map((c) => Math.max(0, Math.min(255, c * k)));

/** لون القطاع من الإعدادات: خامة القطاع، وإلا فضي ألوميتال. */
export function profileColor(settings = {}, code) {
  const ps = (settings.profileSystems || {})[code];
  const mat = (ps && ps.material) || 'aluminium';
  return hexToRgb(MATERIAL_COLORS[mat] || MATERIAL_COLORS.aluminium);
}

/**
 * لون الوحدة: اللون اللي المستخدم اختاره (**اللون** في شريط 3D) وإلا لون القطاع.
 * مينا (١٨ ديسمبر): «اخترت لون أحمر ليه ما ظهرش» — الراسم كان بياخد لون القطاع دايمًا
 * وبيتجاهل `unit.color`، فأي لون يختاره كان بيضيع.
 */
export function unitColorOf(item = {}, settings = {}) {
  const hexOk = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(v || '').trim());
  const own = (item && (item.colorHex || (item.colourRef && item.colourRef.hex))) || '';
  if (hexOk(own)) return hexToRgb(own);
  const name = resolveColourName((item && (item.color || (item.colourRef && item.colourRef.name))) || '');
  if (name) {
    const f = (finishesOf(settings, item.profileSystem) || []).find((x) => resolveColourName(x.name) === name);
    if (f && hexOk(f.hex)) return hexToRgb(f.hex);
  }
  return profileColor(settings, item.profileSystem);
}

/** لون الزجاج من نوع الزجاج في الإعدادات. */
export function glassColor(settings = {}, key) {
  const g = (settings.glass || {})[key] || {};
  const name = `${g.name || ''} ${key || ''}`;
  for (const [re, rgba] of GLASS_COLORS) if (re.test(name)) return rgba;
  return [204, 227, 238, 0.6];
}

/**
 * عمق الوحدة في المشهد: الشبابيك والأبواب رقيقة (٨–١٢ سم) والمطابخ والدواليب ٦٠ سم.
 * العمق مش هو الارتفاع — الوحدة اللي بتترسم بعمق ١٤٠ سم بتبان صندوق مش شباك.
 */
export function depthOf(item = {}, settings = {}) {
  const own = num(item.depthCm);
  if (own > 0) return own;
  const types = settings.workTypes || {};
  const t = types[item.type] || types[item.system] || {};
  if (num(t.depthCm) > 0) return num(t.depthCm);
  const name = `${item.type || ''} ${item.name || ''} ${t.name || ''}`;
  if (/مطبخ|دولاب|درابزين|مكتب|كاونتر|وحدة/.test(name)) return 60;
  if (/سقف|تندة|ساتر|كلادينج|واجهة/.test(name)) return 20;
  return 10;
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/**
 * كاميرا ثلاثية الأرباع: من قدام شمال، فوق شوية.
 * بترجع دالة بتحوّل نقطة (سم) لإحداثيات الشاشة + عمق.
 */
function makeCamera(room, w, h, opts) {
  const W = num(room.widthCm) || 400, D = num(room.depthCm) || 350, H = num(room.heightCm) || 300;
  const yaw = (opts.yaw || 30) * Math.PI / 180;
  const el = (opts.el || 27) * Math.PI / 180;
  const target = [W / 2, D / 2, H * 0.38];
  const dist = (opts.dist || 2.9) * Math.max(W, D, H * 0.9);
  const eye = [target[0] - Math.sin(yaw) * Math.cos(el) * dist,
    target[1] - Math.cos(yaw) * Math.cos(el) * dist,
    target[2] + Math.sin(el) * dist];
  const f = norm(sub(target, eye));
  const right = norm(cross(f, [0, 0, 1]));
  const up = cross(right, f);
  const focal = (h * 0.5) / Math.tan((opts.fov || 34) * Math.PI / 360);
  const project = (p) => {
    const v = sub(p, eye);
    const z = dot(v, f);
    return { x: dot(v, right) / z * focal, y: -dot(v, up) / z * focal, z };
  };
  project.eye = eye;
  return project;
}

/**
 * رسم المشهد. scene: {room, units, settings, selectedId}
 * opts: {w, h, yaw, el, fov, shadow, caption}
 */
export function render3d(ctx, scene, opts = {}) {
  const { room, units = [], settings = {}, selectedId } = scene;
  const w = opts.w || ctx.canvas.width;
  const h = opts.h || ctx.canvas.height;
  const W = num(room.widthCm) || 400, D = num(room.depthCm) || 350, H = num(room.heightCm) || 300;

  ctx.save();
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#fdfdfc');
  bg.addColorStop(1, '#f0eee9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  /**
   * حدود المطبخ في السنتميتر + مستوى الحيطة اللي وراه.
   * مينا (١٨ ديسمبر): «المطبخ واقف في نص الأرض والحيطة بعيدة والعلوية طايرة».
   * الحل: الحيطة بتتحط على **ظهر** الوحدات بالظبط، والوحدات العلوية عمقها ٣٥ سم
   * فبترجع لورا لحد الحيطة بدل ما تفضل في نص الأوضة.
   */
  const wallDep = 35;
  const isWallTier = (it) => it.tier === 'wall_low' || it.tier === 'wall_high';
  let kX0 = Infinity, kX1 = -Infinity, kY0 = Infinity, kBack = -Infinity, kZ1 = 0;
  for (const item of units) {
    if (isWallTier(item)) continue;
    const pl = item.placement || {};
    const x0 = num(pl.xCm), y0 = num(pl.yCm);
    if (!Number.isFinite(x0) || !Number.isFinite(y0)) continue;
    const span = unitSpanOf(item, pl.rotationDeg);
    const uw = span.w > 0 ? span.w : num(item.widthCm) || 60;
    const dep = depthOf(item, settings);
    kX0 = Math.min(kX0, x0); kX1 = Math.max(kX1, x0 + uw);
    kY0 = Math.min(kY0, y0); kBack = Math.max(kBack, y0 + dep);
    kZ1 = Math.max(kZ1, Math.max(0, num(pl.zCm)) + (num(item.heightCm) || 85));
  }
  for (const item of units) {
    if (!isWallTier(item)) continue;
    const pl = item.placement || {};
    const x0 = num(pl.xCm);
    if (!Number.isFinite(x0)) continue;
    const span = unitSpanOf(item, pl.rotationDeg);
    const uw = span.w > 0 ? span.w : num(item.widthCm) || 60;
    kX0 = Math.min(kX0, x0); kX1 = Math.max(kX1, x0 + uw);
    kZ1 = Math.max(kZ1, Math.max(0, num(pl.zCm)) + (num(item.heightCm) || 85));
  }
  const hasKitchen = Number.isFinite(kBack) && kX1 > kX0;
  const kYWall = hasKitchen ? kBack : 0; // ظهر الوحدات = مستوى الحيطة
  const cam = makeCamera(room, w, h, opts);
  const pad = Math.min(w, h) * 0.06;
  /**
   * ملاءمة المشهد للكانفس.
   *
   * مينا (١٨ ديسمبر): «الأوضة كبيرة والمطبخ صغير جواها». الكاميرا كانت بتأطّر **الغرفة**،
   * فالمطبخ بيطلع نقطة في نص فراغ. دلوقتي بتأطّر **حدود المطبخ** — والحيطة والأرضية
   * بتفضل ورا كخلفية. لو مفيش وحدات (أو حدودها مش سليمة) بترجع تأطّر الغرفة زي الأول.
   */
  const kitchenPoints = [];
  for (const item of units) {
    const pl = item.placement || {};
    const x0 = num(pl.xCm), y0 = num(pl.yCm);
    const span = unitSpanOf(item, pl.rotationDeg);
    const dep = isWallTier(item) ? Math.min(wallDep, depthOf(item, settings)) : depthOf(item, settings);
    const uw = span.w > 0 ? span.w : num(item.widthCm) || 60;
    const yWall = isWallTier(item) && hasKitchen ? Math.max(0, kYWall - dep) : num(pl.yCm);
    const z0 = num(pl.zCm);
    const z1 = z0 + (num(item.heightCm) || 85);
    if (!Number.isFinite(x0) || !Number.isFinite(y0)) continue;
    for (const x of [x0, x0 + uw]) for (const y of [yWall, yWall + dep]) for (const z of [z0, z1]) kitchenPoints.push(cam([x, y, z]));
  }
  const corners = [];
  if (kitchenPoints.length) corners.push(...kitchenPoints);
  else for (const x of [0, W]) for (const y of [0, D]) for (const z of [0, H]) corners.push(cam([x, y, z]));
  const xs = corners.map((c) => c.x), ys = corners.map((c) => c.y);
  const bw = Math.max(...xs) - Math.min(...xs);
  const bh = Math.max(...ys) - Math.min(...ys);
  // هامش أمان ١٢٪ عشان الحواف والظل ميتقطعوش
  // المطبخ نفسه بيكبر شوية وينزل للنص، عشان ياخد أغلب الكادر وميسيبش فراغ تحته.
  const framed = kitchenPoints.length > 0;
  const scale = Math.min((w - pad * 2) / bw, (h - pad * 2) / bh) * (framed ? 1 : 0.88);
  const cx = w / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * scale;
  const cy = h / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * scale - h * (framed ? 0.04 : 0);
  const P = (p) => { const c = cam(p); return [cx + c.x * scale, cy + c.y * scale, c.z]; };

  const light = norm([-0.45, -0.7, 0.85]);
  const faces = [];   // أوجه الوحدات — بتترتب بالعمق
  const base = [];    // الأرضية والحيطان — بتترسم الأول وبالترتيب، مش بالعمق
  const push = (pts3, rgb, alpha, normal, extra) => {
    const pts = pts3.map(P);
    if (pts.some((p) => p[2] <= 0.5)) return;
    const n = normal || norm(cross(sub(pts3[1], pts3[0]), sub(pts3[2], pts3[0])));
    const lam = Math.max(0, dot(n, light));
    const k = 0.66 + 0.44 * lam;
    const rec = { pts, rgb, alpha, k, z: pts.reduce((s, p) => s + p[2], 0) / pts.length, ...(extra || {}) };
    ((extra && extra.layer === 'base') ? base : faces).push(rec);
  };

  // أرضية الغرفة — أغمق من الحيط عشان الوحدات تبان قدامها
  push([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], hexToRgb('#dcd7cd'), 1, [0, 0, 1], { layer: 'base' });
  // حيطان بعيدة بس — بنختار الحيطين اللي على الناحية التانية من الكاميرا
  // (نفس المنطق بيشتغل في الصورة الثابتة وفي الفيديو اللي بيلف حوالين الغرفة)
  const eye = cam.eye;
  const backY = hasKitchen ? kYWall : (eye[1] < D / 2 ? D : 0); // حيطة الخلف — ملزوقة في ظهر المطبخ
  // حيطة المطبخ أطول من الكادر عشان حرفها العلوي يطلع بره الصورة (مش سقف)
  const wallH = hasKitchen ? Math.max(H, kZ1 * 3.2) : H;
  const sideX = eye[0] < W / 2 ? W : 0;          // حيطة اليمين/الشمال
  const wallN = eye[1] < backY ? [0, -1, 0] : [0, 1, 0];
  const sideN = sideX === W ? [-1, 0, 0] : [1, 0, 0];
  push([[0, backY, 0], [W, backY, 0], [W, backY, wallH], [0, backY, wallH]], hexToRgb('#f7f5f1'), 1, wallN, { layer: 'base' });
  push([[sideX, 0, 0], [sideX, D, 0], [sideX, D, wallH], [sideX, 0, wallH]], hexToRgb('#f1eee8'), 1, sideN, { layer: 'base' });
  // بلاك تحت الحيطة
  push([[0, backY, 0], [W, backY, 0], [W, backY, 8], [0, backY, 8]], hexToRgb('#e4dfd5'), 1, wallN, { layer: 'base' });
  push([[sideX, 0, 0], [sideX, D, 0], [sideX, D, 8], [sideX, 0, 8]], hexToRgb('#ded9cf'), 1, sideN, { layer: 'base' });

  // فتحات في الحيطة (شبابيك وأبواب): مستطيل غامق شوية
  for (const op of room.openings || []) {
    const ow = num(op.widthCm), oh = num(op.heightCm), off = num(op.offsetCm);
    const z0 = num(op.sillCm) || 0;
    // الفتحة بتترسم كفتحة غاطسة: خلفية أغمق + إطار رفيع، مش لوح فاتح معلّق على الحيطة
    if (op.wall === 'back' || op.wall === 'front') {
      const inset = backY === D ? -0.6 : 0.6;
      push([[off, backY + inset, z0], [off + ow, backY + inset, z0], [off + ow, backY + inset, z0 + oh], [off, backY + inset, z0 + oh]], hexToRgb('#b9c3c7'), 1, wallN, { layer: 'base' });
      const f = 4;
      for (const e of [
        [[off, backY + inset, z0], [off + ow, backY + inset, z0], [off + ow, backY + inset, z0 + f], [off, backY + inset, z0 + f]],
        [[off, backY + inset, z0 + oh - f], [off + ow, backY + inset, z0 + oh - f], [off + ow, backY + inset, z0 + oh], [off, backY + inset, z0 + oh]],
        [[off, backY + inset, z0], [off + f, backY + inset, z0], [off + f, backY + inset, z0 + oh], [off, backY + inset, z0 + oh]],
        [[off + ow - f, backY + inset, z0], [off + ow, backY + inset, z0], [off + ow, backY + inset, z0 + oh], [off + ow - f, backY + inset, z0 + oh]]
      ]) push(e, hexToRgb('#9aa5aa'), 1, wallN, { layer: 'base' });
    } else {
      const inset = sideX === W ? -0.6 : 0.6;
      push([[sideX + inset, off, z0], [sideX + inset, off + ow, z0], [sideX + inset, off + ow, z0 + oh], [sideX + inset, off, z0 + oh]], hexToRgb('#b9c3c7'), 1, sideN, { layer: 'base' });
    }
  }

  // الأرضية والحيطان الأول وبالترتيب — ترتيب العمق على مساحة كبيرة زي الأرضية
  // بيحطها فوق الوحدات ويخليها تختفي
  for (const f of base) {
    ctx.beginPath();
    f.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = css(shade(f.rgb, f.k), f.alpha);
    ctx.fill();
    if (f.alpha >= 1) { ctx.strokeStyle = css(shade(f.rgb, f.k * 0.82), 0.9); ctx.lineWidth = 1; ctx.stroke(); }
  }

  // ظل ناعم تحت كل وحدة (قبل الوحدات)
  const shadows = [];
  for (const item of units) {
    const p = item.placement || {};
    const span = unitSpanOf(item, p.rotationDeg);
    const dep = depthOf(item, settings);
    const c = P([p.xCm + span.w / 2, p.yCm + dep / 2, 0]);
    const e1 = P([p.xCm, p.yCm, 0]), e2 = P([p.xCm + span.w, p.yCm + dep, 0]);
    const rx = Math.abs(e2[0] - e1[0]) * 0.62 + 6, ry = Math.abs(e2[1] - e1[1]) * 0.5 + 8;
    shadows.push({ c, rx, ry });
  }
  for (const sh of shadows) {
    // وحدة بلا مكان سليم ما ترسمش ظل — بدل ما الشاشة كلها تقع على قيمة مش رقم.
    if (![sh.c[0], sh.c[1], sh.rx, sh.ry].every(Number.isFinite)) continue;
    const g = ctx.createRadialGradient(sh.c[0], sh.c[1], 1, sh.c[0], sh.c[1], Math.max(sh.rx, sh.ry));
    g.addColorStop(0, 'rgba(38,44,50,0.30)');
    g.addColorStop(0.5, 'rgba(38,44,50,0.14)');
    g.addColorStop(1, 'rgba(38,44,50,0)');
    ctx.save();
    ctx.translate(sh.c[0], sh.c[1]);
    ctx.scale(1, Math.max(0.28, sh.ry / Math.max(sh.rx, 1)));
    ctx.translate(-sh.c[0], -sh.c[1]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sh.c[0], sh.c[1], Math.max(sh.rx, sh.ry), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  const slabs = []; // الرخام: بلاطة واحدة على طول الصف مش بلاطة لكل وحدة
  // الوحدات: صندوق بلون القطاع + إطار وزجاج على الوش
  for (const item of units) {
    const p = item.placement || {};
    const span = unitSpanOf(item, p.rotationDeg);
    const dep = isWallTier(item) ? Math.min(wallDep, depthOf(item, settings)) : depthOf(item, settings);
    const hgt = Math.min(num(item.heightCm) || 100, H);
    const zb = Math.max(0, num(p.zCm)); // الوحدة العلوية بتبدأ فوق الرخام مش من الأرض
    const x = num(p.xCm);
    // العلوية ٣٥ سم: بترجع لورا لحد الحيطة عشان ظهرها يبقى ملزوق فيها
    const y = isWallTier(item) && hasKitchen ? Math.max(0, kYWall - dep) : num(p.yCm);
    const base = unitColorOf(item, settings);
    const sel = selectedId && selectedId === item.id;
    const tint = sel ? [Math.min(255, base[0] * 0.92 + 30), base[1] * 0.8, base[2] * 0.7] : base;
    const frame = shade(tint, 0.78);
    // الوش القدام (ناحية الكاميرا: y الأصغر)
    push([[x, y, zb], [x + span.w, y, zb], [x + span.w, y, zb + hgt], [x, y, zb + hgt]], tint, 1, [0, -1, 0]);
    // الجناب
    push([[x + span.w, y, zb], [x + span.w, y + dep, zb], [x + span.w, y + dep, zb + hgt], [x + span.w, y, zb + hgt]], shade(tint, 0.9), 1, [1, 0, 0]);
    push([[x, y, zb], [x, y + dep, zb], [x, y + dep, zb + hgt], [x, y, zb + hgt]], shade(tint, 0.86), 1, [-1, 0, 0]);
    // القمة
    push([[x, y, zb + hgt], [x + span.w, y, zb + hgt], [x + span.w, y + dep, zb + hgt], [x, y + dep, zb + hgt]], shade(tint, 1.06), 1, [0, 0, 1]);
    /**
     * المطبخ مش شباك: الوحدة السفلية جسم مقفول + باب/درج + مقبض، وفوقها رخام، وتحتها قاعدة
     * غامقة. الوحدات العلوية نفس الجسم من غير زجاج. الزجاج بيرجع بس لو الوحدة زجاج فعلًا.
     * مينا (١٨ ديسمبر): «ده مش مطبخ، ده ٤ شبابيك سحاب على الأرض».
     */
    const isKitchen = item.system === 'kitchen' || item.tier === 'base' || item.tier === 'wall_low' || item.tier === 'wall_high';
    const wantsGlass = item.glass === true || item.front === 'glass' || item.front === 'showcase';
    if (isKitchen && !wantsGlass) {
      const wallUnit = item.tier === 'wall_low' || item.tier === 'wall_high';
      const inset = Math.min(3, Math.max(1.5, span.w * 0.04));
      const panel = shade(tint, 0.97);
      const panelEdge = shade(tint, 0.72);
      const doorTop = zb + hgt - inset, doorBottom = wallUnit ? zb + inset : zb + 12 + inset;
      // باب/درف: مستطيل مسطّح بلون مختلف شوية عن الجسم، بارز ٠٫٤ سم
      const leaves = Math.max(1, Math.min(4, Math.round(num(item.leaves) || 1)));
      const lw = (span.w - inset * 2 - (leaves - 1) * 0.6) / leaves;
      const drawers = Math.round(num(item.drawers) || 0);
      if (drawers > 0) {
        const dh = (doorTop - doorBottom) / drawers;
        for (let i = 0; i < drawers; i++) {
          const z0 = doorBottom + i * dh, z1 = z0 + dh - 0.5;
          push([[x + inset, y - 0.4, z0], [x + span.w - inset, y - 0.4, z0], [x + span.w - inset, y - 0.4, z1], [x + inset, y - 0.4, z1]], panel, 1, [0, -1, 0]);
          // مقبض الدرج
          const hz = (z0 + z1) / 2;
          push([[x + span.w / 2 - 6, y - 0.9, hz], [x + span.w / 2 + 6, y - 0.9, hz], [x + span.w / 2 + 6, y - 0.9, hz + 0.8], [x + span.w / 2 - 6, y - 0.9, hz + 0.8]], [70, 74, 78], 1, [0, -1, 0]);
        }
      } else {
        for (let i = 0; i < leaves; i++) {
          const lx = x + inset + i * (lw + 0.6);
          push([[lx, y - 1.2, doorBottom], [lx + lw, y - 1.2, doorBottom], [lx + lw, y - 1.2, doorTop], [lx, y - 1.2, doorTop]], panel, 1, [0, -1, 0]);
          // حرف الباب: جنبه الظاهر عشان العمق يبان
          push([[lx, y - 1.2, doorBottom], [lx, y, doorBottom], [lx, y, doorTop], [lx, y - 1.2, doorTop]], shade(panel, 0.82), 1, [-1, 0, 0]);
          push([[lx + lw, y - 1.2, doorBottom], [lx + lw, y, doorBottom], [lx + lw, y, doorTop], [lx + lw, y - 1.2, doorTop]], shade(panel, 0.78), 1, [1, 0, 0]);
          // خط فاصل رفيع بين الأبواب
          push([[lx + lw, y - 0.5, doorBottom], [lx + lw + 0.6, y - 0.5, doorBottom], [lx + lw + 0.6, y - 0.5, doorTop], [lx + lw, y - 0.5, doorTop]], panelEdge, 1, [0, -1, 0]);
          // مقبض: خط صغير جنب حرف الباب
          const hx = i % 2 === 0 ? lx + lw - 2.4 : lx + 1.4;
          const hz = wallUnit ? doorBottom + 6 : doorTop - 8;
          push([[hx, y - 0.9, hz], [hx + 1, y - 0.9, hz], [hx + 1, y - 0.9, hz + 5], [hx, y - 0.9, hz + 5]], [70, 74, 78], 1, [0, -1, 0]);
        }
      }
      if (!wallUnit) {
        // قاعدة غامقة ١٢ سم تحت الوحدة — بارزة ٢ سم وبلون غامق واضح
        push([[x, y - 2, zb], [x + span.w, y - 2, zb], [x + span.w, y - 2, zb + 12], [x, y - 2, zb + 12]], [24, 26, 28], 1, [0, -1, 0]);
        // وش القاعدة البارز (باين من فوقها)
        push([[x, y - 2, zb + 12], [x + span.w, y - 2, zb + 12], [x + span.w, y, zb + 12], [x, y, zb + 12]], [70, 74, 78], 1, [0, 0, 1]);
        // الرخام: بيتجمع هنا ويتترسم بلاطة واحدة على طول الصف بعد اللوب
        slabs.push({ x0: x, x1: x + span.w, y0: y, y1: y + dep, top: zb + hgt });
      }
      continue;
    }
    // زجاج مقسوم على عدد الدرف + عمدان الإطار بنفس لون القطاع
    const leaves = Math.max(1, Math.min(6, Math.round(num(item.leaves) || 1)));
    const gl = glassColor(settings, item.glassType || (settings.glass && settings.glass.default) || 'clear');
    const fr = Math.min(9, Math.max(4, Math.min(span.w, hgt) * 0.085));
    const gw = (span.w - fr * (leaves + 1)) / leaves;
    const gh = hgt - fr * 2;
    if (gw > 4 && gh > 4) {
      for (let i = 0; i < leaves; i++) {
        const gx = x + fr + i * (gw + fr);
        push([[gx, y - 0.4, fr], [gx + gw, y - 0.4, fr], [gx + gw, y - 0.4, fr + gh], [gx, y - 0.4, fr + gh]],
          [gl[0], gl[1], gl[2]], gl[3], [0, -1, 0]);
      }
      // إطار الوش: شريط غامق حوالين الزجاج
      const edges = [
        [[x, y - 0.6, 0], [x + span.w, y - 0.6, 0], [x + span.w, y - 0.6, fr], [x, y - 0.6, fr]],
        [[x, y - 0.6, hgt - fr], [x + span.w, y - 0.6, hgt - fr], [x + span.w, y - 0.6, hgt], [x, y - 0.6, hgt]],
        [[x, y - 0.6, fr], [x + fr, y - 0.6, fr], [x + fr, y - 0.6, hgt - fr], [x, y - 0.6, hgt - fr]],
        [[x + span.w - fr, y - 0.6, fr], [x + span.w, y - 0.6, fr], [x + span.w, y - 0.6, hgt - fr], [x + span.w - fr, y - 0.6, hgt - fr]]
      ];
      for (const e of edges) push(e, frame, 1, [0, -1, 0]);
      // عمدان رأسية بين الدرف
      for (let i = 0; i <= leaves; i++) {
        const mx = x + i * (gw + fr) - (i === 0 || i === leaves ? 0 : 0);
        const w0 = Math.max(1.6, fr * 0.5);
        const mx0 = Math.min(Math.max(x, mx - (i === 0 ? 0 : w0 / 2)), x + span.w - w0);
        push([[mx0, y - 0.8, 0], [mx0 + w0, y - 0.8, 0], [mx0 + w0, y - 0.8, hgt], [mx0, y - 0.8, hgt]],
          frame, 1, [0, -1, 0]);
      }
    }
  }

  /**
   * رخام: بلاطة واحدة متصلة على طول الصف (٤ سم سُمك، بارزة ٢ سم من الجناب والواجهة).
   * مينا (١٨ ديسمبر): «بيتقطع لكل وحدة وفيه خط رفيع بينهم».
   */
  const runs = new Map();
  for (const sl of slabs) {
    const k = Math.round(sl.top * 10) / 10;
    const cur = runs.get(k);
    if (!cur) runs.set(k, { top: sl.top, x0: sl.x0, x1: sl.x1, y0: sl.y0, y1: sl.y1 });
    else { cur.x0 = Math.min(cur.x0, sl.x0); cur.x1 = Math.max(cur.x1, sl.x1); cur.y0 = Math.min(cur.y0, sl.y0); cur.y1 = Math.max(cur.y1, sl.y1); }
  }
  for (const r of runs.values()) {
    const mTop = r.top + 4;
    const mx0 = r.x0 - 2, mx1 = r.x1 + 2, my0 = r.y0 - 2, my1 = r.y1;
    push([[mx0, my0, mTop], [mx1, my0, mTop], [mx1, my1, mTop], [mx0, my1, mTop]], [237, 233, 223], 1, [0, 0, 1]);
    push([[mx0, my0, mTop - 4], [mx1, my0, mTop - 4], [mx1, my0, mTop], [mx0, my0, mTop]], [216, 211, 200], 1, [0, -1, 0]);
    push([[mx0, my0, mTop - 4], [mx0, my1, mTop - 4], [mx0, my1, mTop], [mx0, my0, mTop]], [208, 203, 192], 1, [-1, 0, 0]);
    push([[mx1, my0, mTop - 4], [mx1, my1, mTop - 4], [mx1, my1, mTop], [mx1, my0, mTop]], [202, 197, 186], 1, [1, 0, 0]);
  }

  // الكادر = المطبخ: بنرجّع ارتفاع المحتوى الفعلي عشان الشاشة تقص الكانفس عليه
  const contentH = framed ? Math.round(bh * scale + pad * 2) : Math.round(h);
  const contentBox = { h: contentH };
  faces.sort((a, b) => b.z - a.z);
  for (const f of faces) {
    ctx.beginPath();
    f.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = css(shade(f.rgb, f.k), f.alpha);
    ctx.fill();
    if (f.alpha >= 1) { ctx.strokeStyle = css(shade(f.rgb, f.k * 0.82), 0.9); ctx.lineWidth = 1; ctx.stroke(); }
  }

  // ظل هوائي خفيف تحت الأرضية عشان المشهد يبان مصوّر مش مرسوم
  if (opts.shadow !== false) {
    const g = ctx.createLinearGradient(0, h * 0.55, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(120,112,100,0.10)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);
  }

  let caption = opts.caption;
  if (caption) {
    // العربي على الكانفس بيقلب ترتيب الأرقام لو اتكتب سطر واحد.
    // بنرسمه كلمة كلمة من اليمين للشمال بإحداثيات محسوبة — كل كلمة بتتشكّل لوحدها صح،
    // وكل رقم بيفضل في مكانه.
    const fs = Math.max(12, Math.round(w * 0.022));
    ctx.font = `600 ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(38,48,52,0.72)';
    const words = String(caption).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split(/\s+/).filter(Boolean);
    const space = ctx.measureText(' ').width;
    const widths = words.map((t) => ctx.measureText(t).width);
    const total = widths.reduce((a, b) => a + b, 0) + space * Math.max(0, words.length - 1);
    let x = (w + total) / 2;
    const y = h - fs * 0.9;
    words.forEach((t, i) => {
      ctx.fillText(t, x, y);
      x -= widths[i] + space;
    });
  }
  ctx.restore();
  return contentBox;
}
/** مقاس الوحدة على الأرض بعد الدوران. */
export function unitSpanOf(u, rotationDeg) {
  const w = num(u.widthCm), h = num(u.heightCm);
  const rot = Math.abs(Math.round(num(rotationDeg) / 90)) % 2 === 1;
  return rot ? { w: h, d: w } : { w, d: h };
}
