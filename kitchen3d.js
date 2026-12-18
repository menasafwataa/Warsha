import { INTEGRATED_HANDLE, selectedPart, isApplianceGap } from './designparts.js';
// مطبخ 3D حقيقي: Three.js محلي جوه الريبو، من غير نت. المقاسات داخلة بالسنتيمتر.
// الموديل: كل وحدة ليها حيطة (wall) ودور (tier: base / wall_low / wall_high / tall).
import * as THREE from './vendor/three.module.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { BUNDLED_FINISHES, finishesOf } from './finishes.js';
import { settingsForMaterial } from './materials.js';
import { layoutUnits, itemsFromPlacements, isOpeningUnit } from './layout.js';

const M = 0.01;                       // سم → متر
const COLORS = { 'أبيض': '#efefef', 'اسود': '#33383a', 'أسود': '#33383a', 'اسمر': '#4a3a2a', 'رمادي': '#9aa0a3',
  'جراي': '#9aa0a3', 'بيج': '#dfd0b2', 'بني': '#6b4a2f', 'خشبي': '#8a5a2b', 'ذهبي': '#c9a227', 'اخضر': '#3d6b4f',
  'أخضر': '#3d6b4f', 'ازرق': '#2f5d8a', 'أزرق': '#2f5d8a', 'نحاسي': '#a4673a' };
const hexOf = (name, fallback = '#c9ced4') => COLORS[String(name || '').trim()] || (/^#[0-9a-f]{6}$/i.test(String(name || '')) ? name : fallback);
const num = (v) => { const n = typeof v === 'string' ? Number(v.trim()) : v; return Number.isFinite(n) ? n : 0; };

export const TIERS = {
  base:      { label: 'أرضية',       y0: 10,  h: 72,  d: 56, plinth: true },
  wall_low:  { label: 'معلقة تحت',   y0: 131, h: 80,  d: 35 },
  wall_high: { label: 'معلقة فوق',   y0: 226, h: 70,  d: 35 },
  tall:      { label: 'دولاب',       y0: 10,  h: 220, d: 60, plinth: true }
};
export const tierOf = (u) => (u && TIERS[u.tier] ? u.tier : (u && u.kind === 'wall' ? 'wall_low' : 'base'));
export const wallOf = (u) => Math.max(1, Math.min(4, num(u && u.wall) || 1));

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

/** شكل الوحدة (مستطيل / قوس / دائري / حر) — نفس التعريف اللي في design.js */
const DEFAULT_POLY = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 60 }, { x: 50, y: 100 }, { x: 0, y: 60 }];
export function unitShapeOf(u) {
  const s = (u && u.shape) || {};
  const type = (s.type === 'arch' || s.type === 'round' || s.type === 'poly') ? s.type : 'rect';
  const raw = Array.isArray(s.points) ? s.points : [];
  const points = raw.map((p) => (Array.isArray(p) ? { x: num(p[0]), y: num(p[1]) } : { x: num(p && p.x), y: num(p && p.y) }))
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  return { type, rise: Math.max(0, num(s.rise)), points: points.length >= 3 ? points : DEFAULT_POLY.slice() };
}

/** هندسة الوحدة بشكلها: مستطيل بقوس من فوق، بيضاوي، أو بوليجون — بالسنتيمتر */
const shapeGeometry = (s, wCm, hCm, depthCm) => {
  // الشكل بيتبني بالمتر عشان يطابق باقي المشهد
  const w = wCm * M, h = hCm * M;
  const shp = new THREE.Shape();
  if (s.type === 'arch') {
    const rise = Math.max(0.02, Math.min((s.rise || wCm / 2) * M, w / 2, h * 0.85));
    shp.moveTo(0, 0); shp.lineTo(w, 0); shp.lineTo(w, h - rise);
    shp.absellipse(w / 2, h - rise, w / 2, rise, 0, Math.PI, false);
    shp.lineTo(0, 0);
  } else if (s.type === 'round') {
    shp.absellipse(w / 2, h / 2, w / 2, h / 2, 0, Math.PI * 2, false);
  } else if (s.type === 'poly' && s.points.length >= 3) {
    s.points.forEach((pt, i) => {
      const x = (pt.x / 100) * w, y = (pt.y / 100) * h;
      if (i) shp.lineTo(x, y); else shp.moveTo(x, y);
    });
    shp.lineTo((s.points[0].x / 100) * w, (s.points[0].y / 100) * h);
  } else return null;
  return new THREE.ExtrudeGeometry(shp, { depth: Math.max(2, depthCm) * M, bevelEnabled: false, curveSegments: 26 });
};

// شكل السطح حسب خامة الوحدة: ألومنيوم لامع، ميلامين مطفي، خشب أبيض نص لامع
export function materialLook(material) {
  const m = String(material || '').toLowerCase();
  if (/alum|ألوم|الوم/.test(m)) return { metalness: 0.8, roughness: 0.28 };
  if (/melam|ميلام/.test(m)) return { metalness: 0.04, roughness: 0.72 };
  if (/wood|خشب/.test(m)) return { metalness: 0.06, roughness: 0.52 };
  return { metalness: 0.35, roughness: 0.5 };
}

/** لفّة الشكل حسب الحيطة (نفس لفّة الحيطة: الشكل بيبص ناحية الغرفة) */
const UNIT_ROT = [0, -Math.PI / 2, Math.PI, Math.PI / 2];

const mat = (hex, o = {}) => new THREE.MeshStandardMaterial({
  color: new THREE.Color(hex), metalness: o.metalness ?? 0.15, roughness: o.roughness ?? 0.55, ...o.extra
});

/** مشهد مطبخ كامل جوه canvas — بيرجع دالة رسم بكاميرا بتلف. */
export function createKitchen3D(canvas, { units = [], settings = {}, order = {}, room: roomArg = null, photos = {}, roomPhoto = null } = {}) {
  if (!webglAvailable()) return { supported: false };
  // اتجاه الإضاءة: studio (افتراضي) أو night
  const lightMode = String((settings.kitchen && settings.kitchen.lightMode) || 'studio');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = lightMode === 'night' ? 1.0 : 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const plainBackground = new THREE.Color(lightMode === 'night' ? '#22252a' : '#f4f1ea');
  scene.background = plainBackground;
  const backdrop = roomPhoto ? new THREE.Texture(roomPhoto) : null;
  if (backdrop) { backdrop.colorSpace = THREE.SRGBColorSpace; backdrop.needsUpdate = true; }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const K = settings.kitchen || {};
  const materialSettings = settingsForMaterial(settings, order.material || 'aluminium');
  const unitHex = (u, fallback) => {
    if (!u?.color) return fallback;
    const custom = selectedPart(materialSettings,'profile',u.profileFinishId) || (u.system !== 'kitchen' ? selectedPart(materialSettings,'cladding',u.claddingId) : null);
    if (/^#[0-9a-f]{6}$/i.test(custom?.hex || '')) return custom.hex;
    const options = finishesOf(materialSettings, u.profileSystem);
    const f = (options.length ? options : BUNDLED_FINISHES).find(f => f.name === u.color);
    return /^#[0-9a-f]{6}$/i.test(f?.hex || '') ? f.hex : hexOf(u.color, fallback);
  };
  // ارتفاع القاعدة (البليتة) من إعدادات الورشة — الوحدات الأرضية بتقف عليها
  const plinthCm = num(((settings || {}).kitchen || {}).plinthCm, 0) || 10;
  const tiers = {
    ...TIERS,
    base: { ...TIERS.base, y0: plinthCm },
    tall: { ...TIERS.tall, y0: plinthCm },
    ...(K.tiers || {})
  };
  const profileHex = K.profileColor || K.frameColor || null;
  const panelHex = K.panelColor || '#e8e3d9';
  const topHex = K.topColor || '#26282b';
  // الرخامة المختارة على الوحدات: لون الكتالوج المسجّل عند الورشة لو موجود، وإلا لون السطح الافتراضي
  const marbleKey = (units || []).map((u) => u && u.marble).find((m) => m) || '';
  const marbleHex = marbleKey ? ((((settings || {}).marble || {})[marbleKey] || {}).hex || '') : '';
  const topHexUse = /^#[0-9a-f]{6}$/i.test(marbleHex) ? marbleHex : topHex;
  const glassHex = K.glassColor || '#cfe3ea';
  // لون الأبواب منفصل عن لون الهيكل: لو محدد في الإعدادات بيلبس الأبواب كلها
  const frontHex = K.panelColor || null;
  // لون الوحدات العلوية منفصل عن السفلية
  const wallHex = K.wallColor || null;

  // صورة اللون (لو الورشة حطتها) بتبقى خامة على الضلفة، ولون الـhex بيفضل احتياطي
  const texCache = new Map();
  const matCache = new Map();
  const photoTex = (name) => {
    const key = String(name || '').trim();
    const img = photos[key];
    if (!img) return null;
    if (texCache.has(key)) return texCache.get(key);
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
    texCache.set(key, t);
    return t;
  };
  // خامة السطح: صورة اللون لو موجودة، وإلا لون الـhex
  const surfMat = (name, hex, o = {}) => {
    const tex = photoTex(name);
    if (!tex) return mat(hex, o);
    const key = 'tex|' + String(name || '').trim() + '|' + JSON.stringify(o);
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshStandardMaterial({
      map: tex, metalness: (o.metalness ?? 0.35) * 0.45, roughness: o.roughness ?? 0.45
    });
    matCache.set(key, m);
    return m;
  };
  const panelMat = mat(panelHex, { roughness: 0.36, metalness: 0.04, extra: { envMapIntensity: 1.1 } });
  const topMat = mat(topHexUse, { metalness: 0.2, roughness: 0.16, extra: { envMapIntensity: 1.1 } });
  const plinthMat = mat('#1d1e20', { roughness: 0.8 });
  const handleMat = mat('#c9ced3', { metalness: 1.0, roughness: 0.14 });
  const appMat = mat('#b7bcc1', { metalness: 0.85, roughness: 0.32 });
  const steelMat = mat('#aab1b6', { metalness: 0.9, roughness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(glassHex), metalness: 0, roughness: 0.04, transparent: true,
    opacity: 0.18, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide
  });

  const root = new THREE.Group();
  scene.add(root);
  const box = (w, h, d, m, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    // الأوجه الرفيعة (أبواب وأجهزة) من غير إسقاط ظل — ده كان بيعمل أثر تظليل على وش الثلاجة
    const thin = Math.min(w, h, d) < 0.05;
    mesh.castShadow = !thin; mesh.receiveShadow = true;
    root.add(mesh); return mesh;
  };

  // واجهة ضلفة/درج — كل الأبعاد بالمتر هنا
  const doorFront = (cx, cy, cz, w, h, colorName, glass, axisZ, chosenHex, unit) => {
    const f = Math.min(0.045, w / 4, h / 4);
    const color = chosenHex || hexOf(colorName, panelHex);
    const pMat = surfMat(colorName, color, { metalness: 0.7, roughness: 0.35 });
    const rail = (dx, dy, ww, hh) => (axisZ
      ? box(0.02, hh, ww, pMat, cx, cy + dy, cz + dx)
      : box(ww, hh, 0.02, pMat, cx + dx, cy + dy, cz));
    rail(0, h / 2 - f / 2, w, f);
    rail(0, -h / 2 + f / 2, w, f);
    rail(-w / 2 + f / 2, 0, f, h - 2 * f);
    rail(w / 2 - f / 2, 0, f, h - 2 * f);
    const iw = Math.max(0.004, w - 2 * f), ih = Math.max(0.004, h - 2 * f);
    const panel = selectedPart(materialSettings, 'panel', unit?.panelId) || selectedPart(materialSettings,'cladding',unit?.claddingId);
    const infill = panel ? mat(hexOf(panel.hex, panelHex), { metalness: 0.12, roughness: 0.55 }) : glass ? glassMat : pMat;
    if (axisZ) box(0.008, ih, iw, infill, cx, cy, cz + 0.006);
    else box(iw, ih, 0.008, infill, cx, cy, cz + 0.006);
    // مقبض بارز
    if (unit?.handleChoice === INTEGRATED_HANDLE) return;
    const handle = selectedPart(materialSettings, 'handle', unit?.handleChoice);
    const finish = handle ? mat(hexOf(handle.hex, '#c9ced3'), { metalness: 0.65, roughness: 0.35 }) : handleMat;
    const hl = Math.min(0.26, w * 0.55);
    if (handle?.look === 'round') {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 10), finish);
      knob.position.set(cx + (axisZ ? .028 : 0), cy + h / 2 - .06, cz + (axisZ ? 0 : .028));
      root.add(knob);
      return;
    }
    if (axisZ) box(0.026, 0.014, hl, finish, cx + 0.028, cy + h / 2 - 0.06, cz);
    else box(hl, 0.014, 0.026, finish, cx, cy + h / 2 - 0.06, cz + 0.028);
  };

  // توزيع الوحدات: نفس توزيع الـ٢D من layout.js — حيطة ودور ومكان على الحيطة
  const room = roomArg || (order && order.design && order.design.room) || { widthCm: 400, depthCm: 350, heightCm: 300 };
  const RW = num(room.widthCm) || 400, RD = num(room.depthCm) || 350, RH = num(room.heightCm) || 300;
  const WALL_DIRS = [
    { o: { x: 0, z: 0 }, d: { x: 1, z: 0 }, n: { x: 0, z: 1 } },       // الشمال
    { o: { x: RW, z: 0 }, d: { x: 0, z: 1 }, n: { x: -1, z: 0 } },      // الشرق
    { o: { x: RW, z: RD }, d: { x: -1, z: 0 }, n: { x: 0, z: -1 } },    // الجنوب
    { o: { x: 0, z: RD }, d: { x: 0, z: -1 }, n: { x: 1, z: 0 } }       // الغرب
  ];
  const plan = (room.placements && room.placements.length)
    ? itemsFromPlacements(units, room)
    : layoutUnits(units, room).items;

  const unitMeshes = new Map();
  for (const it of plan) {
    if (it.opening) continue;                     // الفتحات بتترسم في الحيطة نفسها
    const u = it.unit;
    const meshStart = root.children.length;
    const wd = WALL_DIRS[it.wallIndex] || WALL_DIRS[0];
    const origin = wd.o;
    const dx = wd.d.x, dz = wd.d.z;
    const nx = wd.n.x, nz = wd.n.z;               // اتجاه العمق (ناحية الغرفة)
    const place = (along, depth, y, wAlong, h, dDeep, m) => {
      const cx = origin.x + dx * along + nx * depth;
      const cz = origin.z + dz * along + nz * depth;
      if (dx !== 0) return box(wAlong * M, h * M, dDeep * M, m, cx * M, y * M, cz * M);
      return box(dDeep * M, h * M, wAlong * M, m, cx * M, y * M, cz * M);
    };
    try {
      const tier = it.tier;
      const T = tiers[tier] || tiers.base;
      const along = num(it.along);
      const w = Math.max(10, num(it.width));
      const h = Math.min(num(u.heightCm) || T.h, T.h * 1.4);
      const depth = T.d;
      const kind = String(u.kind || u.type || '').trim();
      const isAppliance = /ثلاج|غسال|مايكرو|fridge|washer|micro/i.test(kind);
      const isRack = /مطبق|رفوف|رف مكشوف|rack|shelf/i.test(kind);
      const isDressing = /دريسنج|dressing|مراي|mirror/i.test(kind);
      const isNiche = /نيش|niche/i.test(kind);
      const isDrawers = /ادراج|أدراج|drawer/i.test(kind);
      const isTrolley = /ترول|trolley|cart/i.test(kind);
      const isHob = /بوتاجاز|مسطح|hob|cooktop/i.test(kind);
      const isHood = /شفاط|hood/i.test(kind);
      const isOven = /فرن|oven/i.test(kind);
      const isCorner = /زاوي|corner/i.test(kind);
      const isCupboard = /دولاب|cupboard|wardrobe/i.test(kind);
      const isSink = /حوض|sink/i.test(kind);
      const tierIsWall = u.tier === 'wall_low' || u.tier === 'wall_high';
      const color = (tierIsWall && wallHex) ? wallHex : unitHex(u, panelHex);
      const bodyMat = isAppliance ? appMat : surfMat(u.color, color, materialLook(u.material));
      const y0 = T.y0;

      if (isApplianceGap(u)) {
        // فراغ شفاف وحدوده واضحة. الارتفاع الناقص في بعض الموديلات للمعاينة فقط لحد ما يتقاس.
        const gapHeight = num(u.heightCm) || T.h;
        const regular = u.kind === 'hood_regular';
        const reserveDepth = regular ? 6 : depth;
        const gap = place(along + w / 2, reserveDepth / 2, y0 + gapHeight / 2, w, gapHeight, reserveDepth,
          new THREE.MeshBasicMaterial({ color: '#28a9af', transparent: true, opacity: 0.14, depthWrite: false }));
        // الجهاز نفسه بيقف في الفراغ ده، فبيعمل ظل على الأرضية زي أي وحدة
        gap.castShadow = true;
        const wire = new THREE.LineSegments(new THREE.EdgesGeometry(gap.geometry), new THREE.LineDashedMaterial({ color: '#12676e', dashSize: .07, gapSize: .04 }));
        wire.computeLineDistances(); gap.add(wire);
        if (regular) {
          const ring = new THREE.Mesh(new THREE.RingGeometry(w * .0032, w * .0035, 32), new THREE.MeshBasicMaterial({ color: '#12676e', side: THREE.DoubleSide }));
          ring.rotation.y = UNIT_ROT[it.wallIndex] || 0;
          ring.position.set((origin.x + dx * (along + w / 2) + nx * (reserveDepth+1)) * M, (y0 + gapHeight / 2) * M, (origin.z + dz * (along + w / 2) + nz * (reserveDepth+1)) * M);
          root.add(ring);
        }
        continue;
      }

      // وحدة مش مستطيلة: الجسم نفسه بيتعمل بشكلها (قوس / دائري / بوليجون)
      const shp = unitShapeOf(u);
      if (shp.type !== 'rect') {
        const geo = shapeGeometry(shp, w, h, depth);
        if (geo) {
          const mesh = new THREE.Mesh(geo, shp.type === 'round' && u.glass ? glassMat : bodyMat);
          mesh.rotation.y = UNIT_ROT[it.wallIndex] || 0;
          mesh.position.set((origin.x + dx * along) * M, y0 * M, (origin.z + dz * along) * M);
          mesh.castShadow = true; mesh.receiveShadow = true;
          root.add(mesh);
          const faceBox = (aOff, yOff, zOff, wA, hh, dd, m) => {
            const px = (origin.x + dx * (along + aOff) + nx * (depth + zOff)) * M;
            const pz = (origin.z + dz * (along + aOff) + nz * (depth + zOff)) * M;
            return dz !== 0 ? box(dd * M, hh * M, wA * M, m, px, yOff * M, pz) : box(wA * M, hh * M, dd * M, m, px, yOff * M, pz);
          };
          if (shp.type === 'round') {
            // مليونات صليبية جوه الشباك المدوّر
            faceBox(w / 2, y0 + h / 2, 0.8, w * 0.9, 1.6, 1.2, handleMat);
            faceBox(w / 2, y0 + h / 2, 0.8, 1.6, h * 0.9, 1.2, handleMat);
          } else if (u.handleChoice !== INTEGRATED_HANDLE) {
            const barH = Math.min(22, Math.max(8, (h - Math.min(shp.rise, w / 2)) * 0.35));
            faceBox(w - 7, y0 + (h - barH) / 2 - 2, 0.9, 1.8, barH, 2.2, handleMat);
          }
        }
        continue;
      }

      // الجسم
      const lift = isTrolley ? 7 : 0;
      place(along + w / 2, depth / 2, y0 + h / 2 + lift, w - 0.3, h, depth, bodyMat);
      if (T.plinth) place(along + w / 2, depth / 2 - 3, y0 / 2, w - 0.3, y0, depth - 6, plinthMat);

      // تفاصيل على وش الوحدة: (مسافة على الحيطة، ارتفاع، بروز لبرّه) بالمتر
      const boxFace = (aOff, yOff, zOff, wA, hh, dd, m) => {
        const px = (origin.x + dx * (along + aOff) + nx * (depth + zOff)) * M;
        const pz = (origin.z + dz * (along + aOff) + nz * (depth + zOff)) * M;
        return dz !== 0 ? box(dd * M, hh * M, wA * M, m, px, yOff * M, pz) : box(wA * M, hh * M, dd * M, m, px, yOff * M, pz);
      };
      const cylFace = (aOff, yOff, zOff, r, len, m, axis) => {
        const px = (origin.x + dx * (along + aOff) + nx * (depth + zOff)) * M;
        const pz = (origin.z + dz * (along + aOff) + nz * (depth + zOff)) * M;
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), m);
        if (axis === 'z') c.rotation.x = Math.PI / 2;
        else if (axis === 'x') c.rotation.z = Math.PI / 2;
        c.position.set(px, yOff * M, pz);
        c.castShadow = false; c.receiveShadow = true;
        root.add(c); return c;
      };
      if (isAppliance) {
        // جهاز: بيتقسم حسب نوعه — ثلاجة ببابين، غسالة بباب مدوّر، مايكروويف بشباك
        const isFridge = /ثلاج|fridge/i.test(kind);
        const isWasher = /غسال|washer/i.test(kind);
        const isMicro = /مايكرو|micro/i.test(kind);
        const steel = mat('#c2c8cc', { metalness: 0.85, roughness: 0.3 });
        const darkGlass = mat('#15181a', { metalness: 0.4, roughness: 0.15 });
        const panelGap = 1.2;
        if (isFridge) {
          // ثلاجة: بابين فوق بعض بخط فاصل ومقبضين رأسيين
          const topH = h * 0.62, botH = h - topH - panelGap;
          boxFace(w / 2, y0 + topH / 2 + panelGap, 1.4, w - 3, topH - 1, 1.6, steel);
          boxFace(w / 2, y0 + botH / 2, 1.4, w - 3, botH - 1, 1.6, steel);
          boxFace(w / 2, y0 + topH + panelGap / 2, 1.2, w - 3, panelGap, 1.2, mat('#2b2f31', { roughness: 0.7 }));
          boxFace(w - 7, y0 + topH * 0.75, 3.4, 1.6, topH * 0.55, 2.2, handleMat);
          boxFace(w - 7, y0 + botH * 0.62, 3.4, 1.6, botH * 0.5, 2.2, handleMat);
        } else if (isWasher) {
          // غسالة: باب مدوّر بزجاج غامق وشريط تحكم فوق
          boxFace(w / 2, y0 + h / 2, 1.4, w - 3, h - 3, 1.6, steel);
          const doorY = y0 + h * 0.42, r = Math.min(w, h) * 0.3 * M;
          cylFace(w / 2, doorY, 2.6, r, 0.012, steel, 'z');
          cylFace(w / 2, doorY, 3.3, r * 0.72, 0.008, darkGlass, 'z');
          boxFace(w / 2, y0 + h - 5, 2.2, w - 8, 5, 1.2, mat('#2b2f31', { roughness: 0.6 }));
        } else if (isMicro) {
          // مايكروويف: شباك غامق وجانب أزرار
          boxFace(w / 2, y0 + h / 2, 1.4, w - 3, h - 3, 1.6, steel);
          boxFace(w * 0.42, y0 + h / 2, 2.4, w * 0.62, h - 10, 1.0, darkGlass);
          boxFace(w * 0.85, y0 + h / 2, 2.4, w * 0.16, h - 10, 1.0, mat('#2b2f31', { roughness: 0.6 }));
          boxFace(w * 0.42, y0 + h * 0.5, 3.2, 2, h - 14, 1.4, handleMat);
        } else {
          // أي جهاز تاني: باب ستانلس بمقبض
          boxFace(w / 2, y0 + h / 2, 1.4, w - 3, h - 3, 1.6, steel);
          boxFace(w / 2, y0 + h * 0.66, 3.2, w - 12, 2, 2.2, handleMat);
        }
      } else if (isHood) {
        // شفاط فوق المسطح
        const faceZ = depth * 0.55;
        const cx = origin.x + dx * (along + w / 2) + nx * faceZ;
        const cz = origin.z + dz * (along + w / 2) + nz * faceZ;
        const hoodMat = mat('#c2c7cb', { metalness: 0.85, roughness: 0.3 });
        const hoodY = y0 + h - 12;
        if (dz !== 0) {
          box((w - 4) * M, 10 * M, (depth * 0.7) * M, hoodMat, cx * M, hoodY * M, cz * M);
          box((w * 0.55) * M, 34 * M, (depth * 0.42) * M, hoodMat, cx * M, (hoodY + 22) * M, (cz - nz * 6) * M);
        } else {
          box((w - 4) * M, 10 * M, (depth * 0.7) * M, hoodMat, cx * M, hoodY * M, cz * M);
          box((w * 0.55) * M, 34 * M, (depth * 0.42) * M, hoodMat, cx * M, (hoodY + 22) * M, (cz - 6) * M);
        }
      } else if (isOven) {
        // فرن مبني: واجهة زجاج غامق ومقبض عريض
        const faceZ = depth + 0.8;
        const cx = origin.x + dx * (along + w / 2) + nx * faceZ;
        const cz = origin.z + dz * (along + w / 2) + nz * faceZ;
        const ovMat = mat('#1b1d1f', { metalness: 0.5, roughness: 0.18 });
        const ovH = Math.min(h * 0.55, 60);
        if (dz !== 0) {
          box((w - 4) * M, ovH * M, 0.02, ovMat, cx * M, (y0 + ovH / 2 + 6) * M, cz * M);
          box((w - 10) * M, 0.03, 0.03, handleMat, cx * M, (y0 + ovH - 4) * M, (cz + 3) * M);
        } else {
          box((w - 4) * M, ovH * M, 0.02, ovMat, cx * M, (y0 + ovH / 2 + 6) * M, cz * M);
          box((w - 10) * M, 0.03, 0.03, handleMat, cx * M, (y0 + ovH - 4) * M, (cz + 3) * M);
        }
      } else if (isCorner) {
        // وحدة زاوية: جسم أعمق وضلفة على الوش الطويل
        const faceZ = depth + 0.6;
        const cx = origin.x + dx * (along + w / 2) + nx * faceZ;
        const cz = origin.z + dz * (along + w / 2) + nz * faceZ;
        doorFront(cx * M, (y0 + h / 2) * M, cz * M, (w - 2) * M, (h - 1) * M, frontHex || u.color, false, dz !== 0, color, u);
      } else if (isCupboard) {
        const leaves = Math.max(1, Math.min(4, num(u.leaves) || 2));
        const lw = (w - 0.3 * (leaves + 1)) / leaves;
        for (let k = 0; k < leaves; k++) {
          const a = along + 0.3 + lw / 2 + k * (lw + 0.3);
          const cx = origin.x + dx * a + nx * (depth + 0.6);
          const cz = origin.z + dz * a + nz * (depth + 0.6);
          doorFront(cx * M, (y0 + h / 2) * M, cz * M, lw * M, (h - 0.6) * M, frontHex || u.color, false, dz !== 0, color, u);
        }
      } else if (isTrolley) {
        // ترولي: وحدة متحركة بعجل
        const wheel = mat('#26282a', { roughness: 0.7 });
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const wx = origin.x + dx * (along + w / 2 + sx * (w / 2 - 5)) + nx * (depth / 2 + sz * (depth / 2 - 5));
          const wz = origin.z + dz * (along + w / 2 + sx * (w / 2 - 5)) + nz * (depth / 2 + sz * (depth / 2 - 5));
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), wheel);
          wh.rotation.z = Math.PI / 2; wh.position.set(wx * M, 0.035, wz * M); wh.castShadow = true; root.add(wh);
        }
        const drawers = Math.max(2, Math.min(4, num(u.drawers) || 3));
        const faceZ = depth + 0.6;
        const cx = origin.x + dx * (along + w / 2) + nx * faceZ;
        const cz = origin.z + dz * (along + w / 2) + nz * faceZ;
        const dh = (h - 0.6 * (drawers + 1)) / drawers;
        for (let k = 0; k < drawers; k++) {
          const cy = y0 + 8 + 0.3 + dh / 2 + k * (dh + 0.3);
          doorFront(cx * M, cy * M, cz * M, (w - 2) * M, dh * M, frontHex || u.color, false, dz !== 0, color, u);
        }
      } else if (isNiche) {
        // نيش: فتحة من غير ضلف، وبيرفوف لو مطلوب
        const inner = 0.06;
        place(along + w / 2, depth / 2, y0 + h / 2, w - 0.3, h, depth, panelMat);
        const faceZ = depth + 0.5;
        const cx = origin.x + dx * (along + w / 2) + nx * faceZ;
        const cz = origin.z + dz * (along + w / 2) + nz * faceZ;
        const dark = mat('#3a3f42', { roughness: 0.8 });
        if (dz !== 0) box(0.02, (h - 2 * inner * 100) * M, (w - 2 * inner * 100) * M, dark, cx * M, (y0 + h / 2) * M, cz * M);
        else box((w - 2 * inner * 100) * M, (h - 2 * inner * 100) * M, 0.02, dark, cx * M, (y0 + h / 2) * M, cz * M);
        const shelves = Math.max(0, Math.min(4, num(u.shelves) || (h > 60 ? 2 : 1)));
        for (let k = 1; k <= shelves; k++) place(along + w / 2, depth / 2 + 1, y0 + (h * k) / (shelves + 1), w - 6, 1.4, depth - 6, panelMat);
      } else if (isDressing) {
        // دريسنج: مرايا + رفوف + أدراج
        const faceZ = depth + 0.6;
        const cx = origin.x + dx * (along + w / 2) + nx * faceZ;
        const cz = origin.z + dz * (along + w / 2) + nz * faceZ;
        const mirror = mat('#cfd8dc', { metalness: 0.95, roughness: 0.08 });
        if (dz !== 0) box(0.02, (h * 0.42) * M, (w - 4) * M, mirror, cx * M, (y0 + h * 0.72) * M, cz * M);
        else box((w - 4) * M, (h * 0.42) * M, 0.02, mirror, cx * M, (y0 + h * 0.72) * M, cz * M);
        for (let k = 0; k < 2; k++) {
          const cy = y0 + h * (0.12 + k * 0.14);
          const dh = h * 0.11;
          doorFront(cx * M, cy * M, cz * M, (w - 2) * M, dh * M, frontHex || u.color, false, dz !== 0, color, u);
        }
        for (let k = 0; k < 2; k++) place(along + w / 2, depth / 2 + 1, y0 + h * (0.34 + k * 0.1), w - 1, 1.6, depth - 2, panelMat);
      } else if (isRack) {
        // مطبقية: رفوف مكشوفة
        for (let k = 1; k <= 3; k++) {
          place(along + w / 2, depth / 2 + 1, y0 + (h * k) / 4, w - 1, 1.6, depth - 2, panelMat);
        }
        place(along + w / 2, 0.4, y0 + h / 2, w - 0.3, h, 0.8, panelMat);
      } else {
        const leaves = Math.max(1, Math.min(4, num(u.leaves) || 1));
        const drawers = Math.max(0, Math.min(5, num(u.drawers) || (isDrawers ? 4 : 0)));
        const faceZ = depth + 0.6;
        const glass = u.glass === true || String(u.glass || '').includes('زجاج');
        if (drawers && (tier === 'base' || tier === 'tall')) {
          const dh = (h - 0.6 * (drawers + 1)) / drawers;
          for (let k = 0; k < drawers; k++) {
            const cy = y0 + 0.3 + dh / 2 + k * (dh + 0.3);
            const cx = origin.x + dx * (along + w / 2) + nx * faceZ;
            const cz = origin.z + dz * (along + w / 2) + nz * faceZ;
            doorFront(cx * M, cy * M, cz * M, (w - 0.6) * M, dh * M, frontHex || u.color, false, dz !== 0, color, u);
          }
        } else {
          const lw = (w - 0.3 * (leaves + 1)) / leaves;
          for (let k = 0; k < leaves; k++) {
            const a = along + 0.3 + lw / 2 + k * (lw + 0.3);
            const cx = origin.x + dx * a + nx * faceZ;
            const cz = origin.z + dz * a + nz * faceZ;
            doorFront(cx * M, (y0 + h / 2) * M, cz * M, lw * M, (h - 0.6) * M, frontHex || u.color, glass, dz !== 0, color, u);
          }
        }
        if (isHob) {
          const cx = origin.x + dx * (along + w / 2) + nx * (depth * 0.45);
          const cz = origin.z + dz * (along + w / 2) + nz * (depth * 0.45);
          const topY = y0 + h + 4.5;
          const plate = mat('#111315', { metalness: 0.3, roughness: 0.15 });
          box((w * 0.86) * M, 0.012, (depth * 0.62) * M, plate, cx * M, (topY + 0.4) * M, cz * M);
          const ringMat2 = mat('#3a3d40', { metalness: 0.6, roughness: 0.35 });
          for (const [ddx, ddz] of [[-0.12, -0.07], [0.12, -0.07], [-0.12, 0.09], [0.12, 0.09]]) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.004, 8, 32), ringMat2);
            ring.rotation.x = -Math.PI / 2;
            ring.position.set((cx + ddx * 100) * M, (topY + 1) * M, (cz + ddz * 100) * M);
            root.add(ring);
          }
          // شبكة فوق كل عين
          const grateMat = mat('#1b1d1f', { metalness: 0.5, roughness: 0.5 });
          for (const [ddx, ddz] of [[-0.12, -0.07], [0.12, -0.07], [-0.12, 0.09], [0.12, 0.09]]) {
            const bx = (cx + ddx * 100) * M, bz = (cz + ddz * 100) * M;
            for (const [gw, gd] of [[0.17, 0.014], [0.014, 0.17]]) {
              const g = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.008, gd), grateMat);
              g.position.set(bx, (topY + 1.7) * M, bz); root.add(g);
            }
          }
          // مفاتيح البوتاجاز قدام
          const knobMat = mat('#2b2f31', { metalness: 0.4, roughness: 0.5 });
          for (const k of [-0.28, -0.14, 0.14, 0.28]) {
            const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 16), knobMat);
            kn.rotation.x = Math.PI / 2;
            kn.position.set((cx + k * 100) * M, (topY + 2.4) * M, (cz + nz * depth * 0.3) * M);
            root.add(kn);
          }
        }
        if (isSink) {
          // حوض على السطح
          const cx = origin.x + dx * (along + w / 2) + nx * (depth * 0.45);
          const cz = origin.z + dz * (along + w / 2) + nz * (depth * 0.45);
          const topY = y0 + h + 4.5;
          box((w * 0.62) * M, 0.02, (depth * 0.5) * M, steelMat, cx * M, topY * M, cz * M);
          box((w * 0.5) * M, 0.012, (depth * 0.38) * M, mat('#2a2d30', { metalness: 0.6, roughness: 0.4 }), cx * M, (topY + 0.3) * M, cz * M);
          // حوض غاطس + صرّاف
          box((w * 0.52) * M, 14 * M, (depth * 0.4) * M, steelMat, cx * M, (topY - 7.2) * M, cz * M);
          box((w * 0.44) * M, 0.012, (depth * 0.32) * M, mat('#3b4044', { metalness: 0.6, roughness: 0.35 }), cx * M, (topY - 13.4) * M, cz * M);
          cylFace(w / 2, topY - 13.6, depth * 0.45 - depth * 0.45, 0.02, 0.006, mat('#8d9499', { metalness: 0.9, roughness: 0.2 }), 'y');
          // حنفية: قايم + كوع
          const tapX = cx + nx * (depth * 0.16);
          box(0.036, 0.26, 0.036, steelMat, tapX * M, (topY + 13) * M, (cz + nz * (depth * 0.16)) * M);
          box(0.03, 0.03, 0.16, steelMat, tapX * M, (topY + 26) * M, (cz + nz * (depth * 0.16) - nz * 6) * M);
        }
      }
    } finally {
      unitMeshes.set(u.id, root.children.slice(meshStart));
    }
  }

  // سطح واحد فوق صف الوحدات الأرضية في كل حيطة
  for (let wi = 0; wi < 4; wi++) {
    // الرخا بيتقطع على الوحدات المستطيلة بس — الوحدة المقوّسة أو الحره مش بيسند عليها رخام
    const bases = plan.filter((x) => !x.opening && !isApplianceGap(x.unit) && x.wallIndex === wi && x.tier === 'base' && unitShapeOf(x.unit).type === 'rect')
      .sort((a, b) => num(a.along) - num(b.along));
    if (!bases.length) continue;
    const wd = WALL_DIRS[wi];
    const T = tiers.base;
    const runs = [];
    for (const b of bases) {
      const a0 = num(b.along), a1 = a0 + num(b.width);
      const last = runs[runs.length - 1];
      if (last && a0 - last.end < 3) last.end = Math.max(last.end, a1);
      else runs.push({ start: a0, end: a1 });
    }
    for (const r of runs) {
      const mid = (r.start + r.end) / 2;
      const cx = wd.o.x + wd.d.x * mid + wd.n.x * (T.d + 4) / 2;
      const cz = wd.o.z + wd.d.z * mid + wd.n.z * (T.d + 4) / 2;
      const wAlong = Math.max(4, r.end - r.start + 2);
      if (wd.d.x !== 0) box(wAlong * M, 4 * M, (T.d + 4) * M, topMat, cx * M, (T.y0 + T.h + 2) * M, cz * M);
      else box((T.d + 4) * M, 4 * M, wAlong * M, topMat, cx * M, (T.y0 + T.h + 2) * M, cz * M);
    }
  }

  // وضع ليلي: شرايط LED دافية تحت الوحدات المعلقة
  if (lightMode === 'night') {
    const ledMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#ffd9a0'), emissive: new THREE.Color('#ffca85'), emissiveIntensity: 2.4, roughness: 0.5 });
    for (const it of plan) {
      if (it.opening) continue;
      if (it.tier !== 'wall_low' && it.tier !== 'wall_high') continue;
      const wd = WALL_DIRS[it.wallIndex]; if (!wd) continue;
      const T = tiers[it.tier] || tiers.wall_low;
      const along = num(it.along), w = num(it.width), dep = num(it.depth) || T.d;
      const cx = (wd.o.x + wd.d.x * (along + w / 2) + wd.n.x * (dep * 0.55)) * M;
      const cz = (wd.o.z + wd.d.z * (along + w / 2) + wd.n.z * (dep * 0.55)) * M;
      const y = (num(T.y0) - 1.2) * M;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(
        (wd.d.x !== 0 ? (w - 4) : 2) * M, 0.008, (wd.d.x !== 0 ? 2 : (w - 4)) * M), ledMat);
      bar.position.set(cx, y, cz);
      root.add(bar);
      const lamp = new THREE.PointLight(0xffd2a1, 6, 2.2, 2);
      lamp.position.set(cx, (num(T.y0) - 6) * M, cz);
      root.add(lamp);
    }
  }

  // وضع ليلي: شرايط LED دافية تحت الوحدات المعلقة
  if (lightMode === 'night') {
    const ledMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#ffd9a0'), emissive: new THREE.Color('#ffca85'), emissiveIntensity: 2.4, roughness: 0.5 });
    for (const it of plan) {
      if (it.opening) continue;
      if (it.tier !== 'wall_low' && it.tier !== 'wall_high') continue;
      const wd = WALL_DIRS[it.wallIndex]; if (!wd) continue;
      const T = tiers[it.tier] || tiers.wall_low;
      const along = num(it.along), w = num(it.width), dep = num(it.depth) || T.d;
      const cx = (wd.o.x + wd.d.x * (along + w / 2) + wd.n.x * (dep * 0.55)) * M;
      const cz = (wd.o.z + wd.d.z * (along + w / 2) + wd.n.z * (dep * 0.55)) * M;
      const y = (num(T.y0) - 1.2) * M;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(
        (wd.d.x !== 0 ? (w - 4) : 2) * M, 0.008, (wd.d.x !== 0 ? 2 : (w - 4)) * M), ledMat);
      bar.position.set(cx, y, cz);
      root.add(bar);
      const lamp = new THREE.PointLight(0xffd2a1, 6, 2.2, 2);
      lamp.position.set(cx, (num(T.y0) - 6) * M, cz);
      root.add(lamp);
    }
  }

  // أرضية بمقاس الغرفة وحيطانها، والفتحات بتتقص من الحيطة نفسها
  const floorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(lightMode === 'night' ? '#3a3b3d' : '#c7c0b5'),
    roughness: lightMode === 'night' ? 0.35 : 0.42,
    metalness: lightMode === 'night' ? 0.25 : 0.12,
    envMapIntensity: lightMode === 'night' ? 0.9 : 0.55
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW * M, RD * M), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set((RW / 2) * M, 0, (RD / 2) * M); floor.receiveShadow = true;
  scene.add(floor);
  const surfaces = [floor];

  // الفتحات: وحدات نوعها شباك/باب + فتحات الغرفة المسجلة
  const openings = [[], [], [], []];
  for (const it of plan) {
    if (!it.opening) continue;
    openings[it.wallIndex].push({ along: num(it.along), width: num(it.width), heightCm: num(it.heightCm) || 120, sillCm: num(it.sillCm) || 0, unit: it.unit });
  }
  const WALL_KEY_TO_INDEX = { north: 0, east: 1, south: 2, west: 3 };
  for (const op of room.openings || []) {
    const wi = WALL_KEY_TO_INDEX[op.wall] !== undefined ? WALL_KEY_TO_INDEX[op.wall] : 0;
    openings[wi].push({ along: num(op.offsetCm), width: num(op.widthCm), heightCm: num(op.heightCm) || 120, sillCm: num(op.sillCm) || (op.kind === 'door' ? 0 : 90), unit: null });
  }

  const wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(room.wallColor || '#e4dfd6'), roughness: 0.95, side: THREE.DoubleSide });
  const WALL_ROT = [0, -Math.PI / 2, Math.PI, Math.PI / 2];
  const WALL_POS = [[0, 0], [RW * M, 0], [RW * M, RD * M], [0, RD * M]];
  const drawnWalls = [];
  for (let wi = 0; wi < 4; wi++) {
    const lenCm = (wi === 0 || wi === 2) ? RW : RD;
    // حيطان الشمال والشرق دايماً، والجنوب والغرب بس لو عليهم وحدات أو فتحات
    const used = plan.some((x) => x.wallIndex === wi) || openings[wi].length;
    if (wi > 1 && !used) continue;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(lenCm * M, 0); shape.lineTo(lenCm * M, RH * M); shape.lineTo(0, RH * M); shape.lineTo(0, 0);
    for (const op of openings[wi]) {
      const x0 = Math.max(0, op.along) * M, x1 = Math.min(lenCm, op.along + op.width) * M;
      const y0 = Math.max(0, op.sillCm) * M, y1 = Math.min(RH, op.sillCm + op.heightCm) * M;
      if (x1 - x0 < 0.05 || y1 - y0 < 0.05) continue;
      const hole = new THREE.Path();
      hole.moveTo(x0, y0); hole.lineTo(x0, y1); hole.lineTo(x1, y1); hole.lineTo(x1, y0); hole.lineTo(x0, y0);
      shape.holes.push(hole);
    }
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), wallMat);
    mesh.rotation.y = WALL_ROT[wi];
    mesh.position.set(WALL_POS[wi][0], 0, WALL_POS[wi][1]);
    mesh.receiveShadow = true;
    scene.add(mesh);
    drawnWalls.push(wi);
    mesh.userData.wallIndex = wi;
    surfaces.push(mesh);
  }

  // شباك/باب: إطار وزجاج وعتبة جوه الفتحة اللي في الحيطة
  const frameHex = hexOf(profileHex, '#6f7377');
  const frameMat = mat(frameHex, { metalness: 0.7, roughness: 0.35 });
  const winGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(glassHex), metalness: 0, roughness: 0.05, transparent: true, opacity: 0.26,
    envMapIntensity: 1.1, side: THREE.DoubleSide
  });
  for (let wi = 0; wi < 4; wi++) {
    if (!drawnWalls.includes(wi)) continue;
    for (const op of openings[wi]) {
      const wd = WALL_DIRS[wi];
      const wCm = num(op.width), hCm = num(op.heightCm) || 120, sill = num(op.sillCm) || 0;
      if (wCm < 5 || hCm < 5) continue;
      const g = new THREE.Group();
      g.position.set((wd.o.x + wd.d.x * (op.along + wCm / 2)) * M, (sill + hCm / 2) * M, (wd.o.z + wd.d.z * (op.along + wCm / 2)) * M);
      g.rotation.y = WALL_ROT[wi];
      const openingFrame = op.unit?.color ? surfMat(op.unit.color, unitHex(op.unit, frameHex), { metalness: 0.5, roughness: 0.42 }) : frameMat;
      const bar = (bw, bh, bd, x, y, z, m) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m || openingFrame);
        b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; g.add(b); return b;
      };
      const t = 0.055, dep = 0.09;                 // ٥.٥ سم قايم، ٩ سم عمق
      const W2 = (wCm * M) / 2, H2 = (hCm * M) / 2;
      bar(wCm * M, t, dep, 0, H2 - t / 2, 0);
      bar(wCm * M, t, dep, 0, -H2 + t / 2, 0);
      bar(t, hCm * M, dep, -W2 + t / 2, 0, 0);
      bar(t, hCm * M, dep, W2 - t / 2, 0, 0);
      const leaves = Math.max(1, Math.min(3, num(op.unit && op.unit.leaves) || 2));
      for (let k = 1; k < leaves; k++) bar(t * 0.8, hCm * M, dep * 0.9, -W2 + (wCm * M) * (k / leaves), 0, 0);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.02, wCm * M - t * 2), Math.max(0.02, hCm * M - t * 2)), winGlassMat);
      glass.position.set(0, 0, 0);
      g.add(glass);
      if (sill > 0) bar(wCm * M + 0.06, 0.03, dep + 0.05, 0, -H2 - 0.015, 0.02, mat('#d9d4ca', { roughness: 0.8 }));
      root.add(g);                       // جوه الجروب عشان تدخل في إطار الكاميرا
      if (op.unit) unitMeshes.set(op.unit.id, [g]);
    }
  }

  // اتجاه الإضاءة: استوديو (افتراضي) أو ليلي
  const hemi = new THREE.HemisphereLight(
    lightMode === 'night' ? 0x2a3140 : 0xf5f7fa,
    lightMode === 'night' ? 0x14161a : 0x9c9488,
    lightMode === 'night' ? 0.22 : 1.02
  ); scene.add(hemi);
  const sun = new THREE.DirectionalLight(lightMode === 'night' ? 0xffe2b8 : 0xfff3e0, lightMode === 'night' ? 0.55 : 1.9);
  // استوديو: النور من فوق-يمين، وليلي: خافت من فوق-شمال
  // زاوية أشدّ ميلًا من فوق-يمين عشان ظل الوحدة يبان على الأرضية قصادها، مش ورا الحيطة
  sun.position.set(lightMode === 'night' ? -6.0 : 6.0, 4.2, lightMode === 'night' ? -0.6 : 0.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  // مدى خرايط الظل لازم يغطي الغرفة كلها وإلا حدود الخريطة بتظهر كشكل حاد على الأرضية
  sun.shadow.camera.left = -10; sun.shadow.camera.right = 10; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -10;
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  // الهدف في نص الأوضة: من غير كده اتجاه الضوء كان بيطلع بره الحيطة، فظل الوحدة
  // على الحيطة الشمالية كان بيقع ورا الحيطة نفسها وما كانش بيبان على الأرضية.
  sun.target.position.set((RW * M) / 2, 0, (RD * M) / 2);
  sun.target.updateMatrixWorld();
  scene.add(sun.target);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(lightMode === 'night' ? 0x6f86b8 : 0xdce8f7, lightMode === 'night' ? 0.25 : 0.6);
  fill.position.set(-4.5, 2.2, 3); scene.add(fill);
  // نور أمامي خفيف عشان وش الوحدات ميبقاش غامق
  const front = new THREE.DirectionalLight(0xfff6ea, lightMode === 'night' ? 0.18 : 0.60);
  front.position.set(0.6, 1.9, 5.5); scene.add(front);
  // نور ارتداد من ناحية الحيطة اليمين عشان متبقاش سودة
  const bounce = new THREE.DirectionalLight(0xf3ede2, lightMode === 'night' ? 0.12 : 0.4);
  bounce.position.set(-3.4, 2.1, 4.4); scene.add(bounce);
  // إضاءة محيطة خفيفة تمنع الحوائط الجانبية إنها تبقى سودة
  scene.add(new THREE.AmbientLight(0xfff4e6, lightMode === 'night' ? 0.10 : 0.2));
  root.traverse((o) => { if (o.isMesh && o.material && 'envMap' in o.material) { o.material.envMap = env; o.material.envMapIntensity = 0.8; } });

  const bbox = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3(); bbox.getSize(size);
  const center = new THREE.Vector3(); bbox.getCenter(center);
  center.y = center.y;

  const ray = new THREE.Raycaster();
  const hitMeshes = [];
  for (const [id, nodes] of unitMeshes) for (const node of nodes) node.traverse((mesh) => {
    if (!mesh.isMesh) return;
    mesh.userData.unitId = id;
    hitMeshes.push(mesh);
  });
  const selectedBounds = new THREE.Box3();
  const outline = new THREE.Box3Helper(selectedBounds, '#08c6aa');
  outline.material.depthTest = false;
  outline.renderOrder = 20;
  outline.visible = false;
  scene.add(outline);
  let lastCamera = null;

  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    if (!lastCamera || !r.width || !r.height) return null;
    const hitsAt = (dx, dy) => {
      const x = (clientX + dx - r.left) / r.width, y = (clientY + dy - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return [];
      ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), lastCamera);
      return ray.intersectObjects([...hitMeshes, ...surfaces], false);
    };
    // بناخد أول ضربة **على وحدة**، مش أول ضربة على أي حاجة: الأرضية والحيطان
    // بتتقابل قبل الوحدة في بعض الزوايا، وكانت بتمنع اختيار الوحدة باللمس.
    const rectHit = pickRect(clientX, clientY);
    if (rectHit) return rectHit;
    const firstUnit = (list) => list.find((h) => h.object.userData.unitId);
    const hit = firstUnit(hitsAt(0, 0));
    if (hit) return { id: hit.object.userData.unitId };
    for (const radius of [4, 8, 14, 22]) for (const [x, y] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]) {
      const near = firstUnit(hitsAt(x * radius, y * radius));
      if (near) return { id: near.object.userData.unitId };
    }
    const hitAny = hitsAt(0, 0)[0];
    if (!hitAny) return {};
    const { x, z } = hitAny.point;
    const xx = x / M, zz = z / M;
    const wall = hitAny.object.userData.wallIndex ?? [zz, RW - xx, RD - zz, xx].indexOf(Math.min(zz, RW - xx, RD - zz, xx));
    return { wall, along: Math.max(0, [xx, zz, RW - xx, RD - zz][wall]) };
  }

  function render(yawDeg = -60, opts = {}) {
    const rect = canvas.getBoundingClientRect();
    // مقاس الكادر: ممكن يتحدد من برّه (تصدير فيديو/صورة بمقاس معيّن)
    const w = Math.max(160, Math.round(opts.w || rect.width) || canvas.clientWidth || 360);
    const h = Math.max(120, Math.round(opts.h || rect.height) || canvas.clientHeight || 260);
    renderer.setSize(w, h, false);
    const vfov = 44, aspect = w / h;
    const camera = new THREE.PerspectiveCamera(vfov, aspect, 0.05, 80);
    const hfov = 2 * Math.atan(Math.tan((vfov * Math.PI / 180) / 2) * aspect);
    // إطار الكاميرا: على الأقل ٢.٤ متر عرض و٢.٢ متر ارتفاع، فالمشهد الصغير ميتقصّش
    const spanX = Math.max(size.x, Math.min(RW * M, 2.4));
    const spanY = Math.max(size.y, Math.min(RH * M, 2.2));
    const fit = opts.fit > 0 ? opts.fit : 1.45; // ١.٤٥ = إطار واسع للتصدير، أقل = المطبخ أكبر في الشاشة
    const dist = Math.max((spanX * fit) / 2 / Math.tan(hfov / 2), (spanY * fit) / 2 / Math.tan((vfov * Math.PI / 180) / 2)) + size.z / 2;
    const a = yawDeg * Math.PI / 180;
    const el = (opts.pitch ?? 10) * Math.PI / 180;
    camera.position.set(center.x + Math.sin(a) * dist * Math.cos(el), center.y + Math.sin(el) * dist,
      center.z + Math.cos(a) * dist * Math.cos(el));
    camera.lookAt(center);
    lastCamera = camera;
    selectedBounds.makeEmpty();
    for (const node of unitMeshes.get(opts.selectedId) || []) selectedBounds.expandByObject(node);
    outline.visible = !selectedBounds.isEmpty();
    if (outline.visible) selectedBounds.expandByScalar(0.012);
    if (!window.__k3dLogged) { window.__k3dLogged = 1; console.log('K3D size', JSON.stringify(size.toArray()), 'dist', dist.toFixed(2), 'canvas', w, h); }
    const previewPhoto = !!(opts.showRoomPhoto && backdrop);
    scene.background = previewPhoto ? backdrop : plainBackground;
    // الصورة مرجع للمقارنة، مش بديل لمقاسات الغرفة ولا جزء من التصدير.
    for (const surf of surfaces) surf.visible = !previewPhoto;
    if (previewPhoto) {
      const imageAspect = roomPhoto.naturalWidth / roomPhoto.naturalHeight;
      const scaleX = Math.min(1, aspect / imageAspect), scaleY = Math.min(1, imageAspect / aspect);
      backdrop.repeat.set(scaleX, scaleY);
      backdrop.offset.set((1 - scaleX) / 2, (1 - scaleY) / 2);
      backdrop.updateMatrix();
    }
    renderer.render(scene, camera);
    for (const surf of surfaces) surf.visible = true;
    return dist;
  }
  // مستطيل كل وحدة على الشاشة: بنسقط الـ٨ زوايا بتاعة صندوقها بالكاميرا الحالية.
  // ده مش معتمد على raycast ولا على شكل الوحدة — بيشتغل مع أي حيطة وأي لفّة.
  function screenRects() {
    if (!lastCamera) return [];
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return [];
    const out = [];
    for (const [id, nodes] of unitMeshes) {
      const box = new THREE.Box3();
      for (const n of nodes) { if (n) box.expandByObject(n); }
      if (box.isEmpty()) continue;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, depth = 0, k = 0;
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        const v = new THREE.Vector3(x, y, z).project(lastCamera);
        const px = r.left + ((v.x + 1) / 2) * r.width;
        const py = r.top + ((1 - v.y) / 2) * r.height;
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (py < minY) minY = py; if (py > maxY) maxY = py;
        depth += v.z; k++;
      }
      out.push({ id, x: minX, y: minY, w: maxX - minX, h: maxY - minY, depth: depth / Math.max(1, k) });
    }
    return out;
  }

  /** اختيار الوحدة من نقطة: أقرب وحدة للكاميرا اللي النقطة جواها. */
  function pickRect(clientX, clientY) {
    const rects = screenRects();
    let best = null;
    for (const rc of rects) {
      const pad = 6;
      if (clientX < rc.x - pad || clientX > rc.x + rc.w + pad) continue;
      if (clientY < rc.y - pad || clientY > rc.y + rc.h + pad) continue;
      if (!best || rc.depth < best.depth) best = rc;
    }
    return best ? { id: best.id } : null;
  }

  // إسقاط نقطة (سم) على الشاشة: بيستخدم في اختيار الوحدة باللمس لما الـraycast يفشل
  function project(xCm, yCm, zCm) {
    if (!lastCamera) return null;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const v = new THREE.Vector3(xCm * M, yCm * M, zCm * M).project(lastCamera);
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, z: v.z };
  }

  return {
    supported: true, render, pick, pickRect, screenRects, project, scene, camera: () => lastCamera,
    dispose() {
      const geometry = new Set(), materials = new Set();
      scene.traverse(o => {
        if (o.geometry) geometry.add(o.geometry);
        if (o.material) for (const m of [].concat(o.material)) materials.add(m);
      });
      for (const g of geometry) g.dispose();
      for (const m of materials) m.dispose();
      backdrop?.dispose(); env.dispose(); renderer.dispose(); pmrem.dispose();
      for (const t of texCache.values()) t.dispose();
      texCache.clear(); matCache.clear();
    },
    size: size.toArray()
  };
}
