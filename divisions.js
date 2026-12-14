// التقسيمات الحرة: أي فتحة تتقسم صفوف فوق بعض، وكل صف ليه درف متحركة أو جزء ثابت.
// مثال: شباك ٢٠٠×١٢٠ عليه عرقاية ٣٠ سم → صفين: (١) ٣٠ سم ثابت، (٢) ٩٠ سم بدرفتين.
//
// القاعدة: التقسيم بيتسجل على الوحدة كبيانات، وعدد الدرف الكلي بيتحسب منه،
// فالسعر (بالمتر المربع) والقص بياخدوا الرقم من نفس المكان — مفيش رقم بيتكرر في مكانين.

const r1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

/** أقصى وأقل عدد صفوف ومسموح بيه لكل صف */
export const DIVISION_LIMITS = { rows: { min: 1, max: 6 }, leavesPerRow: { min: 0, max: 4 }, leavesTotal: { min: 1, max: 8 } };

/** صفوف التقسيم. الوحدة اللي مالهاش تقسيم = صف واحد بالنسبة الكاملة ودرفها زي ما هي. */
export function divisionRows(unit = {}) {
  const rows = Array.isArray(unit.div) ? unit.div : null;
  if (rows && rows.length) {
    return rows.map((r) => ({
      share: r1(r.share),
      leaves: Math.max(0, Math.round(Number(r.leaves) || 0)),
      fixed: !!r.fixed
    }));
  }
  return [{ share: 100, leaves: Math.max(0, Math.round(Number(unit.leaves) || 0)), fixed: false }];
}

/** عدد الدرف الكلي = مجموع درف الصفوف المتحركة (الصف الثابت مالوش درف). */
export function divisionLeaves(unit = {}) {
  return divisionRows(unit).filter((r) => !r.fixed).reduce((a, r) => a + r.leaves, 0);
}

/** ارتفاع كل صف بالسنتيمتر من ارتفاع الفتحة والنسبة. مش متسجل = null. */
export function divisionHeights(unit = {}) {
  const h = Number(unit.heightCm) || 0;
  return divisionRows(unit).map((r) => (h > 0 ? r1((h * r.share) / 100) : null));
}

/**
 * مشاكل التقسيم (رموز، مش نصوص — النصوص في القاموس).
 * @returns {string[]} أكواد: rowsCount · shareSum · leavesPerRow · leavesTotal · fixedHasLeaves
 */
export function divisionProblems(rows = []) {
  const out = [];
  const list = (rows || []).map((r) => ({ share: r1(r.share), leaves: Math.round(Number(r.leaves) || 0), fixed: !!r.fixed }));
  if (list.length < DIVISION_LIMITS.rows.min || list.length > DIVISION_LIMITS.rows.max) out.push('rowsCount');
  const sum = r1(list.reduce((a, r) => a + (Number(r.share) || 0), 0));
  if (list.length && Math.abs(sum - 100) > 0.5) out.push('shareSum');
  if (list.some((r) => r.leaves < DIVISION_LIMITS.leavesPerRow.min || r.leaves > DIVISION_LIMITS.leavesPerRow.max)) out.push('leavesPerRow');
  if (list.some((r) => r.fixed && r.leaves > 0)) out.push('fixedHasLeaves');
  const total = list.filter((r) => !r.fixed).reduce((a, r) => a + r.leaves, 0);
  if (list.length && (total < DIVISION_LIMITS.leavesTotal.min || total > DIVISION_LIMITS.leavesTotal.max)) out.push('leavesTotal');
  return out;
}

/**
 * تثبيت التقسيم على الوحدة. بيرجّع وحدة جديدة (مش بيعدّل الأصل).
 * عدد الدرف على الوحدة بيتظبط على مجموع درف الصفوف، عشان السعر والقص ياخدوا نفس الرقم.
 * @returns {{unit: Object, problems: string[]}}
 */
/** فرق درف التقسيم عن درف الوحدة المسجّل: رقم واحد للحقيقة الواحدة، مفيش رقمين متخالفين. */
export function leavesGap(unit = {}, rows = []) {
  const list = rows && rows.length ? rows : divisionRows(unit);
  const total = list.filter((r) => !r.fixed).reduce((a, r) => a + (Math.round(Number(r.leaves) || 0)), 0);
  // درف الوحدة مش مسجلة = مفيش رقم تاني يتعارض معاه، وما بنخترعش رقم
  const raw = Number(unit.leaves);
  const recorded = raw > 0 ? Math.round(raw) : null;
  return { total, recorded, diff: recorded == null ? 0 : total - recorded };
}

export function setDivisionRows(unit = {}, rows = []) {
  const clean = (rows || []).map((r) => ({
    share: r1(r.share),
    leaves: Math.max(0, Math.round(Number(r.leaves) || 0)),
    fixed: !!r.fixed
  }));
  const problems = divisionProblems(clean);
  const next = { ...unit };
  if (clean.length === 1 && !clean[0].fixed && clean[0].share === 100) delete next.div;
  else next.div = clean;
  const leaves = clean.filter((r) => !r.fixed).reduce((a, r) => a + r.leaves, 0);
  if (leaves > 0) next.leaves = leaves;
  // درف التقسيم لازم يساوي حوايز الوحدة — وإلا كان فيه رقمين لنفس الحقيقة
  const gap = leavesGap(unit, clean);
  if (gap.recorded != null && gap.total !== gap.recorded) problems.push('leavesVsRecorded');
  return { unit: next, problems, gap };
}

/** وصف قصير للعرض: «٢ صف · ٤ درف · ثابت ٣٠ سم» أو null لو مفيش تقسيم. */
export function divisionSummary(unit = {}) {
  const rows = divisionRows(unit);
  if (rows.length === 1 && !rows[0].fixed && rows[0].share === 100 && rows[0].leaves === (Number(unit.leaves) || 0) && !unit.div) return null;
  const heights = divisionHeights(unit);
  const fixed = rows.filter((r) => r.fixed).length;
  return { rows: rows.length, leaves: divisionLeaves(unit), fixed, heights };
}
