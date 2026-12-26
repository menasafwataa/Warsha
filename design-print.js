// صورة التصميم للورق: مسقط الأوضة بالمقاسات + صورة المجسم — الاتنين بيتولّدوا في التطبيق
// على كانفس، وبيتحوّلوا data URL، فمفيش سيرفر ولا نت: الطباعة بتشتغل أوفلاين.
//
// الهندسة نفسها في planLayout (دالة نقيّة بتتختبر من غير متصفح)، والرسم في planImage.

import { drawDesign } from './scene3d.js';

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** هندسة المسقط: حيطان وخطوط ووحدات ونصوص مقاسات، بالسنتيمتر محوّلة لبكسل. */
export function planLayout(design = {}, { width = 900, height = 640, pad = 46 } = {}) {
  const walls = ((design.room || {}).walls) || [];
  if (!walls.length) return { ok: false, walls: [], units: [], labels: [], scale: 1 };
  const xs = walls.flatMap((w) => [num(w.ax), num(w.bx)]);
  const ys = walls.flatMap((w) => [num(w.ay), num(w.by)]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = Math.max(maxX - minX, 1), h = Math.max(maxY - minY, 1);
  const scale = Math.min((width - pad * 2) / w, (height - pad * 2) / h);
  const ox = pad + (width - pad * 2 - w * scale) / 2;
  const oy = pad + (height - pad * 2 - h * scale) / 2;
  const P = (x, y) => ({ x: ox + (num(x) - minX) * scale, y: oy + (num(y) - minY) * scale });
  const lines = walls.map((wl) => {
    const a = P(wl.ax, wl.ay), b = P(wl.bx, wl.by);
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y, lenCm: Math.round(Math.hypot(num(wl.bx) - num(wl.ax), num(wl.by) - num(wl.ay))) };
  });
  // نصوص المقاسات: نص طول كل حيطة برّه الحيطة
  const labels = [];
  for (const wl of walls) {
    const a = P(wl.ax, wl.ay), b = P(wl.bx, wl.by);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const outX = mx + nx * 18, outY = my + ny * 18;
    labels.push({ x: outX, y: outY, text: String(Math.round(Math.hypot(num(wl.bx) - num(wl.ax), num(wl.by) - num(wl.ay)))), kind: 'dim' });
  }
  // الوحدات: مستطيل على الحيطة بعرضها وعمقها
  const units = [];
  for (const wl of walls) {
    const ax = num(wl.ax), ay = num(wl.ay), bx = num(wl.bx), by = num(wl.by);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len, uy = (by - ay) / len;
    let nx = -uy, ny = ux;
    // النرمال لاتجاه جوّه الأوضة
    const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
    const testX = (ax + bx) / 2 + nx * 5, testY = (ay + by) / 2 + ny * 5;
    if ((testX - midX) ** 2 + (testY - midY) ** 2 > ((ax + bx) / 2 - midX) ** 2 + ((ay + by) / 2 - midY) ** 2) { nx = -nx; ny = -ny; }
    for (const p of (wl.placed || [])) {
      const off = num(p.offsetCm), uw = num(p.widthCm), dep = num(p.depthCm) || 60;
      const c = [
        P(ax + ux * off, ay + uy * off),
        P(ax + ux * (off + uw), ay + uy * (off + uw)),
        P(ax + ux * (off + uw) + nx * dep, ay + uy * (off + uw) + ny * dep),
        P(ax + ux * off + nx * dep, ay + uy * off + ny * dep)
      ];
      units.push({ pts: c, widthCm: Math.round(uw), cx: (c[0].x + c[2].x) / 2, cy: (c[0].y + c[2].y) / 2 });
    }
  }
  return { ok: true, width, height, scale, walls: lines, units, labels };
}

/** صورة PNG للمسقط (data URL) — بترسم بالكانفس جوه التطبيق. */
export function planImage(design, opts = {}) {
  const { width = 900, height = 640, fmt = (s) => String(s) } = opts;
  const L = planLayout(design, { width, height });
  const cv = document.createElement('canvas');
  cv.width = width; cv.height = height;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, width, height);
  if (!L.ok) return cv.toDataURL('image/png');
  g.lineCap = 'round';
  for (const l of L.walls) {
    g.strokeStyle = '#23282e'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(l.x1, l.y1); g.lineTo(l.x2, l.y2); g.stroke();
  }
  for (const u of L.units) {
    g.beginPath();
    g.moveTo(u.pts[0].x, u.pts[0].y);
    for (let i = 1; i < 4; i++) g.lineTo(u.pts[i].x, u.pts[i].y);
    g.closePath();
    g.fillStyle = '#e7e1d4'; g.fill();
    g.strokeStyle = '#7a7466'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#333'; g.font = 'bold 20px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(fmt(`${u.widthCm}`), u.cx, u.cy);
  }
  g.fillStyle = '#23282e'; g.font = 'bold 22px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const lb of L.labels) g.fillText(fmt(lb.text), lb.x, lb.y);
  return cv.toDataURL('image/png');
}

/** صورة المجسم (data URL) من نفس الرسم اللي في الشاشة. */
export function renderImage(design, settings = {}, opts = {}) {
  const { width = 900, height = 620 } = opts;
  const cv = document.createElement('canvas');
  cv.width = width; cv.height = height;
  cv.style.width = width + 'px'; cv.style.height = height + 'px';
  try { drawDesign(cv, design, settings, { width, height }); } catch (e) { void e; }
  return cv.toDataURL('image/png');
}
