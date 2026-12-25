// المعاينة الميدانية: قياس الفتحة على الطبيعة وتصويرها قبل التصنيع.
//
// القاعدة المهمة: القياس الميداني **مش** بيغيّر الأمر لوحده. بيتسجل جانب الأمر،
// ولو الصنايعي لقى المقاس مختلف بيكتبه، وبعدين يقرر يطبّقه على الأمر بزرار صريح.
// السبب إن أي تغيير في المقاس بيمس القص والسعر، ومينفعش يحصل في السر.
//
// كل رقم هنا جاي من إدخال الميدان. اللي مش متقاس بيفضل null، وبيتعرض «مش متسجل»
// مش صفر.

/** مفتاح الفتحة جوه الأمر: معرّف الوحدة، ولو مش موجود رقمها. */
export function fieldKey(unit, index = 0) {
  if (unit && unit.id) return String(unit.id);
  return `u${Number(index) + 1}`;
}

const num = (v) => {
  if (v == null || v === '') return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** سجل الفتحة الميداني: { wCm, hCm, note, checkedAt } أو فاضي. */
export function fieldRecord(order, key) {
  const rec = order && order.field && order.field[key];
  return rec && typeof rec === 'object' ? rec : {};
}

/** تحديث سجل فتحة واحدة (بيرجّع نسخة جديدة من الأمر، مش بيعدّل الأصل). */
export function setField(order, key, patch = {}) {
  if (!order || !key) return order;
  const field = { ...(order.field || {}) };
  const cur = { ...(field[key] || {}) };
  if ('wCm' in patch) cur.wCm = num(patch.wCm);
  if ('hCm' in patch) cur.hCm = num(patch.hCm);
  if ('note' in patch) cur.note = String(patch.note == null ? '' : patch.note).slice(0, 400);
  if ('checked' in patch) cur.checkedAt = patch.checked ? (cur.checkedAt || new Date().toISOString()) : null;
  const empty = !cur.wCm && !cur.hCm && !cur.note && !cur.checkedAt;
  if (empty) delete field[key];
  else field[key] = cur;
  const next = { ...order };
  if (Object.keys(field).length) next.field = field;
  else delete next.field;
  return next;
}

/** صورة عامة للتقدم: كام فتحة اتقاست / اتصوّرت / اتأكدت. */
export function fieldProgress(order, photosByKey = {}) {
  const units = (order && order.units) || [];
  let measured = 0; let checked = 0; let photographed = 0;
  const missing = [];
  units.forEach((u, i) => {
    const key = fieldKey(u, i);
    const rec = fieldRecord(order, key);
    const hasSize = !!(rec.wCm && rec.hCm);
    if (hasSize) measured += 1; else missing.push(key);
    if (rec.checkedAt) checked += 1;
    if ((photosByKey[key] || []).length) photographed += 1;
  });
  return { total: units.length, measured, checked, photographed, missing, done: units.length > 0 && measured === units.length };
}

/** فرق المقاس بين التصميم والميدان بالمليمتر (أكبر فرق من العرض والارتفاع). */
export function sizeDiffMm(unit = {}, rec = {}) {
  const dw = Number(unit.widthCm) || 0;
  const dh = Number(unit.heightCm) || 0;
  const fw = num(rec.wCm);
  const fh = num(rec.hCm);
  const dwmm = fw && dw ? Math.round(Math.abs(fw - dw) * 10) : null;
  const dhmm = fh && dh ? Math.round(Math.abs(fh - dh) * 10) : null;
  const vals = [dwmm, dhmm].filter((v) => v != null);
  if (!vals.length) return null;
  return Math.max(...vals);
}

/** التحذير اللي بيتعرض للصنايعي: الفرق أكبر من ١٠ مم يستاهل وقفة. */
export function sizeWarning(unit = {}, rec = {}, thresholdMm = 10) {
  const diff = sizeDiffMm(unit, rec);
  if (diff == null) return null;
  if (diff <= thresholdMm) return { level: 'ok', diffMm: diff };
  return { level: 'warn', diffMm: diff };
}

/**
 * تطبيق قياسات الميدان على وحدات الأمر — بزرار صريح من المستخدم.
 * بيرجّع الأمر الجديد + قايمة التغييرات عشان تتأكد قبل الحفظ.
 * الفتحات اللي اتقاست بس اللي بتتغير، واللي مقاسها زي التصميم مش بتتكتب.
 */
export function applyToUnits(order) {
  const units = ((order && order.units) || []).map((u) => ({ ...u }));
  const changes = [];
  units.forEach((u, i) => {
    const key = fieldKey(u, i);
    const rec = fieldRecord(order, key);
    const fw = num(rec.wCm); const fh = num(rec.hCm);
    const from = { wCm: Number(u.widthCm) || null, hCm: Number(u.heightCm) || null };
    const to = { wCm: fw || from.wCm, hCm: fh || from.hCm };
    if (to.wCm === from.wCm && to.hCm === from.hCm) return;
    changes.push({ key, no: i + 1, from, to });
    u.widthCm = to.wCm; u.heightCm = to.hCm;
  });
  return { order: changes.length ? { ...order, units } : order, changes };
}

/** سطر عرض المقاس: «مش متسجل» بدل الصفر لو مفيش قياس. */
export function sizeLabel(wCm, hCm) {
  if (!wCm || !hCm) return null;
  return `${wCm}×${hCm}`;
}
