// تعديل القطع للأشكال غير المستطيلة: القوس بيغيّر طول القطعة اللي فوق والزجاج.
//
// الشكل بيتحدد على الوحدة (`unit.shape`) من شاشة التصميم، ومساحته الحقيقية من
// `unitShapeAreaCm2` في design.js. هنا بنحوّل المساحة والارتفاع لقطع فعلية:
//
//   قوس (arch) بارتفاع قوس rise:
//     • القطعة اللي فوق (طولها = عرض الوحدة) بتبقى **طول القوس المفرود** = r·θ
//       حيث r = (W²/4 + rise²) / (2·rise) — نفس معادلة arcs.js (هندسة دايرة معروفة).
//     • القوائم الرأسية بتقصر بمقدار rise (الجزء المقوّس مش طوله).
//     • الزجاج بيتحسب بمساحة الشكل الحقيقية ÷ (العرض × الارتفاع) كمعامل على مساحة الزجاج.
//   دائري (round): كل القطع بتحويل نسبي حسب مساحة الشكل، والقطعة الأفقية بتبقى نصف محيط
//     القطع الناقص التقريبي (π × متوسط القطر) — تقريب مكتوب وواضح، مش رقم مخترع.
//   حر (poly): معامل المساحة على القطع الأفقية فقط، والرأسي زي ما هو.
//
// كل تعديل بيرجع معاه `notes` بتقول اللي اتعمل — عشان الشاشة تقول للورشة إن الرقم ده
// محسوب بالشكل مش بالمستطيل.

import { arcFromChord } from './arcs.js';

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

export function shapeOf(unit = {}) {
  const s = unit.shape;
  if (!s || typeof s !== 'object') return { type: 'rect' };
  const type = s.type === 'arch' || s.type === 'round' || s.type === 'poly' ? s.type : 'rect';
  return { type, rise: Math.max(0, num(s.rise)) };
}

export function isShaped(unit = {}) {
  return shapeOf(unit).type !== 'rect';
}

/** طول القوس المفرود (مم) لقوس بعرض W سم وارتفاع rise سم. */
export function archLengthMm(widthCm, riseCm) {
  const a = arcFromChord(num(widthCm) * 10, num(riseCm) * 10);
  return a.ok ? a.arcLengthMm : null;
}

/**
 * تعديل قطع الوحدة للشكل.
 * pieces = [{ role, lengthMm, count }]
 * بيرجّع { pieces, notes, glassScale }
 */
export function adjustPiecesForShape(pieces = [], unit = {}) {
  const shp = shapeOf(unit);
  const w = num(unit.widthCm);
  const h = num(unit.heightCm);
  if (shp.type === 'rect' || !(w > 0) || !(h > 0)) return { pieces, notes: [], glassScale: 1 };

  const notes = [];
  const out = pieces.map((p) => ({ ...p }));
  const widthMm = w * 10;
  const isHorizontal = (p) => Math.abs(num(p.lengthMm) - widthMm) <= Math.max(2, widthMm * 0.01);

  if (shp.type === 'arch') {
    const rise = Math.min(shp.rise || w / 2, w / 2, h * 0.9);
    const arc = archLengthMm(w, rise);
    if (arc) {
      let replaced = 0;
      for (const p of out) {
        if (isHorizontal(p) && replaced === 0) {
          p.lengthMm = r2(arc);
          p.shapeNote = 'طول القوس المفرود';
          replaced += 1;
        }
      }
      if (replaced) notes.push(`القطعة الأفقية بقت طول القوس المفرود ${Math.round(arc / 10)} سم (بدل ${Math.round(w)} سم).`);
    }
    for (const p of out) {
      if (!p.shapeNote && !isHorizontal(p) && num(p.lengthMm) > 0) {
        const shorter = r2(Math.max(0, num(p.lengthMm) - rise * 10));
        if (shorter !== num(p.lengthMm)) { p.lengthMm = shorter; p.shapeNote = 'قصرت بمقدار القوس'; }
      }
    }
    notes.push(`القوائم الرأسية قصرت ${Math.round(rise * 10)} مم (ارتفاع القوس).`);
    // الزجاج بيمشي على مساحة الشكل
    const rectArea = w * h;
    const shapeArea = (w * (h - rise)) + (Math.PI * (w / 2) * rise) / 2;
    const glassScale = rectArea > 0 ? r2(shapeArea / rectArea) : 1;
    notes.push(`مساحة الزجاج بقت ${Math.round(glassScale * 100)}٪ من مساحة المستطيل.`);
    return { pieces: out, notes, glassScale };
  }

  if (shp.type === 'round') {
    const perim = Math.PI * ((w + h) / 2) * 10; // نصف محيط تقريبي (π × متوسط القطر) بالمم
    let replaced = 0;
    for (const p of out) {
      if (isHorizontal(p) && replaced === 0) {
        p.lengthMm = r2(perim / 2);
        p.shapeNote = 'نصف محيط تقريبي';
        replaced += 1;
      }
    }
    if (replaced) notes.push(`القطعة الأفقية بقت نصف محيط تقريبي ${Math.round(perim / 20)} سم.`);
    const glassScale = r2((Math.PI * (w / 2) * (h / 2)) / (w * h));
    notes.push(`مساحة الزجاج ${Math.round(glassScale * 100)}٪ من مساحة المستطيل (شكل بيضاوي).`);
    return { pieces: out, notes, glassScale };
  }

  // poly: معامل المساحة على الأفقية بس
  const pts = Array.isArray(unit.shape.points) ? unit.shape.points : [];
  if (pts.length >= 3) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      a += (num(p.x) / 100) * (num(q.y) / 100) - (num(q.x) / 100) * (num(p.y) / 100);
    }
    const ratio = Math.min(1, Math.abs(a / 2));
    const glassScale = r2(ratio);
    notes.push(`شكل حر: مساحة الزجاج ${Math.round(glassScale * 100)}٪ من المستطيل.`);
    return { pieces: out, notes, glassScale };
  }
  return { pieces: out, notes: [], glassScale: 1 };
}

/** مساحة الشكل الحقيقية بالسنتيمتر المربع (نفس معادلة design.js بالظبط). */
export function shapeAreaCm2(unit = {}) {
  const shp = shapeOf(unit);
  const w = num(unit.widthCm) || 60;
  const h = num(unit.heightCm) || 85;
  if (shp.type === 'arch') {
    const r = Math.max(2, Math.min(shp.rise || w / 2, w / 2, h * 0.9));
    return (w * (h - r)) + (Math.PI * (w / 2) * r) / 2;
  }
  if (shp.type === 'round') return Math.PI * (w / 2) * (h / 2);
  if (shp.type === 'poly') {
    const pts = Array.isArray(unit.shape && unit.shape.points) ? unit.shape.points : [];
    if (pts.length >= 3) {
      let a = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        a += (num(p.x) / 100) * (num(q.y) / 100) - (num(q.x) / 100) * (num(p.y) / 100);
      }
      return Math.abs(a / 2) * w * h;
    }
  }
  return w * h;
}

/** نسبة مساحة الشكل لمساحة المستطيل (للزجاج). */
export function glassScaleOf(unit = {}) {
  const w = num(unit.widthCm), h = num(unit.heightCm);
  if (!(w > 0) || !(h > 0)) return 1;
  const rect = w * h;
  return r2(Math.min(1, shapeAreaCm2(unit) / rect));
}
