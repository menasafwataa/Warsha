// الأقساط: تقسيم إجمالي العرض على دفعات بتواريخ، من غير ما يضيع أو يزيد جنيه.
//
// القواعد:
//   • مجموع الأقساط = الإجمالي بالظبط. الكسور بتتجمع في آخر قسط (أو في القسط اللي عليه الدور).
//   • العربون (لو موجود) بيتخصم الأول، والباقي بيتقسم.
//   • التواريخ شهرية (نفس اليوم من كل شهر) أو كل عدد أيام محدّد.
//   • يوم ٣١ في شهر قصير بينزل لآخر يوم في الشهر (٢٨/٢٩/٣٠) — مش بيتخطاه.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const INSTALMENT_LIMITS = { count: { min: 1, max: 24 }, everyDays: { min: 1, max: 365 } };

/** تاريخ ISO بعد عدد شهور، مع نزول آخر يوم لو الشهر أقصر. */
export function addMonthsISO(iso, months) {
  const [y, m, d] = String(iso || '').slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '';
  const base = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0)).getUTCDate();
  base.setUTCDate(Math.min(d, lastDay));
  return base.toISOString().slice(0, 10);
}

/** تاريخ ISO بعد عدد أيام. */
export function addDaysISO(iso, days) {
  const [y, m, d] = String(iso || '').slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '';
  const t = new Date(Date.UTC(y, m - 1, d));
  t.setUTCDate(t.getUTCDate() + (Number(days) || 0));
  return t.toISOString().slice(0, 10);
}

/**
 * خطة أقساط.
 * @param {Object} opts { total, count, firstDate, deposit, every: 'month'|'days', everyDays }
 * @returns {{lines: Array<{no, due, amount}>, total, deposit, rest, problems: string[]}}
 */
export function instalmentPlan({ total = 0, count = 3, firstDate = '', deposit = 0, every = 'month', everyDays = 30 } = {}) {
  const problems = [];
  const sum = r2(total);
  const dep = r2(deposit);
  const n = Math.round(Number(count) || 0);
  if (!(sum > 0)) problems.push('total');
  if (n < INSTALMENT_LIMITS.count.min || n > INSTALMENT_LIMITS.count.max) problems.push('count');
  if (dep < 0 || dep > sum) problems.push('deposit');
  if (every === 'days' && (Number(everyDays) < INSTALMENT_LIMITS.everyDays.min || Number(everyDays) > INSTALMENT_LIMITS.everyDays.max)) problems.push('everyDays');
  if (!firstDate) problems.push('firstDate');
  if (problems.length) return { lines: [], total: sum, deposit: dep, rest: r2(sum - dep), problems };

  const rest = r2(sum - dep);
  const each = r2(rest / n);
  const lines = [];
  let paid = 0;
  for (let i = 0; i < n; i++) {
    // آخر قسط بياخد الباقي بالظبط (فرق التقريب)
    const amount = i === n - 1 ? r2(rest - paid) : each;
    paid = r2(paid + amount);
    const due = every === 'days' ? addDaysISO(firstDate, Number(everyDays) * i) : addMonthsISO(firstDate, i);
    lines.push({ no: i + 1, due, amount });
  }
  return { lines, total: sum, deposit: dep, rest, problems };
}

/** مجموع الخطة (لازم يساوي الإجمالي). */
export function planTotal(plan = {}) {
  return r2((plan.lines || []).reduce((a, l) => a + (Number(l.amount) || 0), 0) + (Number(plan.deposit) || 0));
}

/** أقرب قسط جاي من تاريخ معيّن: بيرجّع السطر أو null. */
export function nextInstalment(plan = {}, todayISO = '') {
  const lines = (plan.lines || []).filter((l) => String(l.due) >= String(todayISO));
  return lines.length ? lines[0] : null;
}

/**
 * حالة كل قسط من **فلوس المستندات**: بنوزّع المدفوع الفعلي (من مستندات الدفع) على الأقساط بالترتيب.
 * مفيش علامة «مدفوع» مخزّنة على القسط — المدفوع هو اللي في المستندات، والترتيب هو اللي بيقول أنهي قسط اتغطى.
 * @param {Object} plan خطة الأقساط
 * @param {number} paidAmount المدفوع من المستندات
 * @param {string} todayISO النهاردة
 */
export function instalmentStatus(plan = {}, paidAmount = 0, todayISO = '') {
  let left = r2(paidAmount);
  return (plan.lines || []).map((l) => {
    const amount = r2(l.amount);
    const paid = r2(Math.max(0, Math.min(amount, left)));
    left = r2(left - paid);
    const remaining = r2(amount - paid);
    const status = remaining <= 0.004 ? 'paid' : (paid > 0 ? 'partial' : (String(l.due) < String(todayISO) ? 'late' : 'due'));
    return { ...l, amount, paid, remaining, status };
  });
}

/** إجمالي المتأخر من مستندات الدفع. */
export function overdueAmount(plan = {}, paidAmount = 0, todayISO = '') {
  return r2(instalmentStatus(plan, paidAmount, todayISO)
    .filter((l) => l.status === 'late' || (l.status === 'partial' && String(l.due) < String(todayISO)))
    .reduce((a, l) => a + l.remaining, 0));
}
