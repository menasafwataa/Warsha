// حساب الصنايعية: كل صنايعي ليه حساب زي العميل — بياناته، نوع أجره، مستحقاته، المدفوع له، ورصيده.
//
// نوع الأجر بيانات من الإعدادات (settings.wageTypes)، مش مثبت في الكود:
//   per_day      يومية   → الأيام اللي اشتغلها × اليومية
//   per_piece    بالقطعة → عدد القطع × سعر القطعة
//   per_m2       بالمتر  → الأمتار × سعر المتر
//   pct_of_sale  نسبة    → نسبة من سعر العميل لأمر الشغل
//
// الحركة: استحقاق (due) + دفعة (payment) + سلفة (advance).
// الرصيد = مجموع الاستحقاقات − (المدفوع + السلف). لو موجب → ليه، لو سالب → خد أكتر من حقه.
//
// أجر الصنايعي بيدخل **مكان واحد** بس: لو الحركة مربوطة بأمر شغل → تكلفة الأمر،
// ولو مش مربوطة → مصاريف الورشة (نوع «أجور عمال»). wageSplit() هي اللي بتفصل، ومفيش حركة بتتحسب مرتين.

const r2 = (n) => Math.round(n * 100) / 100;
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export function wageTypeOf(settings, key) {
  return (settings.wageTypes || []).find((t) => t.key === key)
    || (settings.wageTypes || []).find((t) => t.name === key)
    || null;
}

/** المبلغ المستحق لحركة واحدة، حسب نوع أجر الصنايعي. */
export function wageAmount(worker, entry = {}, settings = {}, order = null) {
  const type = wageTypeOf(settings, worker.wageType);
  const calc = type ? type.calc : 'per_day';
  const rate = num(worker.rate);
  // مبلغ مكتوب بإيد الورشة بيغلب الحساب
  if (entry.amount != null && entry.amount !== '') return { amount: r2(num(entry.amount)), calc: 'manual', rate };
  switch (calc) {
    case 'per_piece':
      return { amount: r2(num(entry.pieces) * rate), calc, rate, qty: num(entry.pieces) };
    case 'per_m2': {
      // الأمر المحفوظ فيه areaM2 (وbillableM2 وقت الحساب) — كان بيقرا billableM2 بس فيرجع صفر
      const raw = entry.meters != null ? entry.meters
        : (order && order.areaM2 != null ? order.areaM2 : (order && order.billableM2));
      const m = num(raw);
      return { amount: r2(m * rate), calc, rate, qty: m };
    }
    case 'pct_of_sale': {
      // السعر المحفوظ اسمه total مش sale
      const sale = num(order && (order.total != null ? order.total : order.sale));
      return { amount: r2((sale * rate) / 100), calc, rate, qty: sale };
    }
    default: {
      const days = entry.days != null ? num(entry.days) : 1;
      return { amount: r2(days * rate), calc: 'per_day', rate, qty: days };
    }
  }
}

/** رصيد الصنايعي من كل حركاته. */
export function workerBalance(entries = []) {
  let due = 0;
  let paid = 0;
  let advances = 0;
  for (const e of entries) {
    const a = num(e.amount);
    if (e.kind === 'due') due += a;
    else if (e.kind === 'advance') advances += a;
    else paid += a;                     // payment أو أي نوع دفعة
  }
  return {
    due: r2(due), paid: r2(paid), advances: r2(advances),
    paidTotal: r2(paid + advances),
    balance: r2(due - paid - advances)
  };
}

/** كشف حساب الصنايعي: الحركة بالترتيب والرصيد بيمشي معاها. */
export function workerStatement(worker, entries = []) {
  const mine = entries.filter((e) => e.workerId === worker.id);
  const sorted = [...mine].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  let running = 0;
  const lines = sorted.map((e) => {
    const a = num(e.amount);
    const delta = e.kind === 'due' ? a : -a;
    running = r2(running + delta);
    return {
      id: e.id, date: e.date,
      kind: e.kind,
      label: e.kind === 'due' ? 'استحقاق' : e.kind === 'advance' ? 'سلفة' : 'دفعة',
      amount: r2(a), delta: r2(delta), balance: running,
      orderId: e.orderId || null,
      note: e.note || ''
    };
  });
  const bal = workerBalance(mine);
  const byMonth = {};
  for (const l of lines) {
    const m = String(l.date).slice(0, 7);
    if (!byMonth[m]) byMonth[m] = { month: m, due: 0, paid: 0 };
    if (l.kind === 'due') byMonth[m].due = r2(byMonth[m].due + l.amount);
    else byMonth[m].paid = r2(byMonth[m].paid + l.amount);
  }
  return {
    worker: { id: worker.id, name: worker.name, phone: worker.phone || '', wageType: worker.wageType, rate: worker.rate },
    lines, ...bal,
    byMonth: Object.values(byMonth).sort((a, b) => b.month.localeCompare(a.month))
  };
}

/** كل الصنايعية مرة واحدة: ليه كام وعليه كام. */
export function workersSummary(workers = [], entries = []) {
  // الأحدث فوق: آخر صنايعي اتضاف يظهر الأول
  const ordered = [...workers].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  const rows = ordered.map((w) => ({ ...workerStatement(w, entries) }));
  return {
    workers: rows,
    totalDue: r2(rows.reduce((a, r) => a + r.due, 0)),
    totalPaid: r2(rows.reduce((a, r) => a + r.paidTotal, 0)),
    totalBalance: r2(rows.reduce((a, r) => a + r.balance, 0))
  };
}

/**
 * فصل أجور الصنايعية عن بعضها:
 *   byOrder: الأجور المربوطة بأمر شغل → بتدخل تكلفة الأمر (ctx.order.wages)
 *   unlinked: الأجور اللي مش مربوطة بأمر → مصاريف ورشة (أجور عمال)
 * كل حركة بتطلع في مكان واحد بس.
 */
export function wageSplit(entries = [], settings = {}) {
  const byOrder = {};
  const unlinked = [];
  for (const e of entries) {
    if (e.kind !== 'due') continue;
    if (e.orderId) {
      (byOrder[e.orderId] = byOrder[e.orderId] || []).push(e);
    } else {
      unlinked.push({
        date: e.date, typeKey: 'wages',
        typeName: (settings.expenseTypes || []).find((t) => t.key === 'wages')?.name || 'أجور عمال',
        amount: num(e.amount),
        note: [e.workerName || e.note, 'من غير أمر شغل'].filter(Boolean).join(' — '),
        fromWages: true
      });
    }
  }
  return { byOrder, unlinked };
}
