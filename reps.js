// المندوبين والعمولات: كل تحصيل بيتنسب لمندوب، والعمولة بتتحسب على اللي اتحصّل فعلًا.
//
// المندوبين بيانات في الإعدادات (settings.reps): اسم + نسبة عمولة + عمولة ثابتة اختيارية.
//   عمولة الدفعة = (مبلغ الدفعة × النسبة ٪) + الثابت (لو مسجل)
// والعمولة بتتحسب على **المحصّل** مش على الفاتورة: الفلوس اللي دخلت هي اللي بتستحق عمولة.
//
// التقرير بفترة: لكل مندوب عدد الدفعات والمبلغ والعمولة، ومين لسه من غير مندوب
// (دفعات مش منسوبة) — دي بتظهر عشان تتنسب، مش بتتخفي.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

export const DEFAULT_REPS = [];

export function repsOf(settings = {}) {
  const list = Array.isArray(settings.reps) ? settings.reps : [];
  return list.map((r) => ({
    id: r.id || `rep-${String(r.name || '').replace(/\s+/g, '-')}`,
    name: String(r.name || ''),
    ratePct: num(r.ratePct),
    // مكتوبة ولا لأ: نسبة مش مكتوبة خالص ≠ نسبة صفر
    rateSet: r.ratePct != null && r.ratePct !== '',
    flat: num(r.flat),
    flatSet: r.flat != null && r.flat !== '',
    active: r.active !== false
  })).filter((r) => r.name);
}

export function repById(settings = {}, id) {
  return repsOf(settings).find((r) => r.id === id) || null;
}

/** عمولة دفعة واحدة لمندوب. */
export function commissionOf(payment = {}, rep = null) {
  if (!rep) return { amount: null, basis: 'من غير مندوب' };
  // مندوب من غير نسبة ولا مبلغ ثابت: عمولته «مش معروفة» — مش صفر يتجمّع في الإجمالي
  const hasRate = rep.rateSet != null ? rep.rateSet : (rep.ratePct != null && rep.ratePct !== '');
  const hasFlat = rep.flatSet != null ? rep.flatSet : (rep.flat != null && rep.flat !== '');
  if (!hasRate && !hasFlat) return { amount: null, basis: 'النسبة مش متسجلة' };
  const amount = num(payment.amount);
  const pct = r2((amount * num(rep.ratePct)) / 100);
  const total = r2(pct + num(rep.flat));
  return {
    amount: total,
    basis: rep.flat ? `${rep.ratePct}٪ + ${rep.flat} لكل دفعة` : `${rep.ratePct}٪`,
    pct, flat: num(rep.flat)
  };
}

/** نسبة الدفعة لمندوب (بيرجّع دفعة جديدة، مفيش تحويل على الأصل). */
export function assignRep(payment = {}, repId) {
  return { ...payment, repId: repId || null };
}

/**
 * تقرير العمولات بفترة.
 * payments: دفعات فيها repId (أو مش فيه)
 */
export function commissionReport(payments = [], settings = {}, { from, to } = {}) {
  const reps = repsOf(settings);
  const inRange = payments.filter((p) => (!from || String(p.date) >= from) && (!to || String(p.date) <= to));
  const rows = reps.map((rep) => {
    const mine = inRange.filter((p) => p.repId === rep.id);
    const collected = r2(mine.reduce((a, p) => a + num(p.amount), 0));
    const amounts = mine.map((p) => commissionOf(p, rep).amount);
    // دفعة نسبة عمولتها مش متسجلة بتخلي عمولة المندوب «مش معروفة» — مش مجموع اللي معروف بس
    const commissionKnown = amounts.every((a) => a != null);
    const commission = r2(amounts.reduce((a, x) => a + num(x), 0));
    return {
      repId: rep.id, repName: rep.name, ratePct: rep.ratePct, flat: rep.flat,
      rateSet: rep.rateSet, flatSet: rep.flatSet,
      payments: mine.length, collected,
      commission: commissionKnown ? commission : null,
      commissionKnown,
      knownCommission: commission,
      netToWorkshop: commissionKnown ? r2(collected - commission) : null
    };
  }).sort((a, b) => b.commission - a.commission);
  const unassigned = inRange.filter((p) => !p.repId || !reps.some((r) => r.id === p.repId));
  const totals = {
    collected: r2(rows.reduce((a, r) => a + r.collected, 0)),
    commission: rows.some((r) => r.commission == null) ? null : r2(rows.reduce((a, r) => a + r.commission, 0)),
    payments: rows.reduce((a, r) => a + r.payments, 0),
    unassignedPayments: unassigned.length,
    unassignedAmount: r2(unassigned.reduce((a, p) => a + num(p.amount), 0))
  };
  return { rows, totals, unassigned, reps };
}

/** مندوب جديد للجدول. */
export function repRecord({ name, ratePct, flat, active } = {}) {
  const clean = String(name || '').trim();
  return {
    id: `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    name: clean,
    // فاضي ≠ صفر: مندوب من غير نسبة مسجلة عمولته «مش معروفة»، مش ٠٪
    ratePct: ratePct == null || ratePct === '' ? null : num(ratePct),
    flat: flat == null || flat === '' ? null : num(flat),
    active: active !== false
  };
}
