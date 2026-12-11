// معايرة التخصيم على وحدة عيّنة: الورشة بتقيس وحدة عملتها فعلًا، وبتدخل المقاسات
// الحقيقية اللي طلعت، والبرنامج يحسب الإزاحة اللي بتخلي التخصيم يطلع نفس المقاسات.
// ده أسرع من إن حد يخمّن، وأدق من أي جدول منشور.
//
// القاعدة اللي المحرك بيمشي عليها:
//   القيمة = (الأساس + الإزاحة + نقاط التشابك × التداخل) ÷ القاسم + زيادة لكل درفة
// فعكسها: الإزاحة = (المقاس الحقيقي − زيادة لكل درفة) × القاسم − الأساس − نقاط التشابك × التداخل

const r2 = (n) => Math.round(n * 100) / 100;
const num = (v) => {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return Number.isFinite(n) ? n : null;
};

/** إزاحة مقاس واحد: من المقاس الحقيقي اللي الورشة قاسته لوصفة التخصيم. */
export function offsetFor(spec = {}, actualCm, vars = {}, leaves = 1) {
  const actual = num(actualCm);
  if (!(actual > 0)) throw new Error('المقاس الحقيقي لازم يكون أكبر من صفر');
  const base = num(vars[spec.base]);
  if (base == null) throw new Error(`أساس غير معروف: ${spec.base}`);
  const joints = Math.max(0, leaves - 1);
  const div = spec.div === 'leaves' ? leaves : (num(spec.div) || 1);
  const addPerLeaf = leaves > 1 ? (num(spec.addPerLeaf) || 0) : 0;
  return r2((actual - addPerLeaf) * div - base - joints * (num(spec.perJoint) || 0));
}

/**
 * معايرة تخصيم نوع شغل على قطاع من وحدة واحدة معمولة فعلًا.
 * measurements: { sashWCm, sashHCm, glassWCm, glassHCm } — اللي الورشة قاسته
 * بيرجع { rules, notes, warnings } — rules هي اللي تتخزن في القطاع.
 */
export function calibrate({ def = {}, spec = {}, leaves = 1, widthCm, heightCm, measurements = {} }) {
  const W = num(widthCm);
  const H = num(heightCm);
  if (!(W > 0) || !(H > 0)) throw new Error('مقاس الفتحة لازم يكون أكبر من صفر');
  const lv = Math.max(1, Math.round(num(leaves) || 1));
  const vars = { W, H, joints: lv - 1 };
  const warnings = [];
  const notes = [];
  const out = { sashW: { ...spec.sashW }, sashH: { ...spec.sashH } };
  const glass = { ...(spec.glass || {}) };

  const sashW = num(measurements.sashWCm);
  const sashH = num(measurements.sashHCm);
  const gW = num(measurements.glassWCm);
  const gH = num(measurements.glassHCm);
  if (!(sashW > 0) && !(sashH > 0) && !(gW > 0) && !(gH > 0)) {
    throw new Error('ادخل على الأقل مقاس الدرفة أو الزجاج اللي قسته');
  }

  if (sashW > 0) {
    out.sashW.offset = offsetFor(spec.sashW, sashW, vars, lv);
    notes.push(`عرض الدرفة: إزاحة ${out.sashW.offset} سم`);
  }
  if (sashH > 0) {
    out.sashH.offset = offsetFor(spec.sashH, sashH, vars, lv);
    notes.push(`ارتفاع الدرفة: إزاحة ${out.sashH.offset} سم`);
  }

  // الزجاج: بيتقاس جوه الدرفة، فالمتغيرات بقت مقاسات الدرفة اللي اتقاست
  if (gW > 0 || gH > 0) {
    const sashWFinal = sashW > 0 ? sashW : null;
    const sashHFinal = sashH > 0 ? sashH : null;
    if (gW > 0) {
      if (!(sashWFinal > 0)) warnings.push('عرض الزجاج محتاج عرض الدرفة كمان عشان يتحسب صح');
      else { glass.w = { ...(spec.glass || {}).w, offset: r2(gW - sashWFinal) }; notes.push(`عرض الزجاج: ${glass.w.offset} سم`); }
    }
    if (gH > 0) {
      if (!(sashHFinal > 0)) warnings.push('ارتفاع الزجاج محتاج ارتفاع الدرفة كمان');
      else { glass.h = { ...(spec.glass || {}).h, offset: r2(gH - sashHFinal) }; notes.push(`ارتفاع الزجاج: ${glass.h.offset} سم`); }
    }
  }

  // تحقق: نعيد الحساب بالوصفة الجديدة ونتأكد إنها بتطلع نفس المقاسات
  const check = (spec2, base) => {
    const joints = Math.max(0, lv - 1);
    const div = spec2.div === 'leaves' ? lv : (num(spec2.div) || 1);
    return r2((base + (num(spec2.offset) || 0) + joints * (num(spec2.perJoint) || 0)) / div
      + (lv > 1 ? (num(spec2.addPerLeaf) || 0) : 0));
  };
  if (sashW > 0 && Math.abs(check(out.sashW, W) - sashW) > 0.05) warnings.push('مراجعة عرض الدرفة: الحساب مش مطابق للمقاس اللي دخلته');
  if (sashH > 0 && Math.abs(check(out.sashH, H) - sashH) > 0.05) warnings.push('مراجعة ارتفاع الدرفة: الحساب مش مطابق للمقاس اللي دخلته');

  const rules = {
    sashW: out.sashW, sashH: out.sashH,
    ...(Object.keys(glass).length ? { glassW: glass.w, glassH: glass.h } : {}),
    estimated: false,
    calibratedAt: new Date().toISOString()
  };
  return { rules, notes, warnings, leaves: lv, system: def.name || '' };
}

/** ملخّص اللي هيتغير على الشاشة قبل الحفظ. */
export function calibrateSummary(result) {
  return [...result.notes, ...result.warnings].join(' · ');
}
