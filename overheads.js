// مصاريف الورشة والربح الحقيقي.
//
// مصاريف الورشة مش تكلفة أمر شغل: إيجار، كهربا، مياه، أجور عمال، صيانة، عدد وأدوات، مواصلات.
// بتتسجل بمبلغ وتاريخ ونوع (الأنواع مفتوحة في settings.expenseTypes)، وبتتجمّع شهري.
//
// الربح:
//   إيراد الشهر − تكلفة الشغل المباشرة (خامات + مصنعية + أجور مربوطة بأوامر) − مصاريف الورشة = صافي الربح
//
// حصة المصاريف على المتر: توزيع، مش تكلفة مباشرة. الطريقة: بالتناسب مع التكلفة المباشرة لكل أمر،
// لأن أمر بمية ألف جنيه خامات ماياخدش نفس حصة أمر بألفين. الناتج بيتعلّم estimated: true دايمًا.

const r2 = (n) => Math.round(n * 100) / 100;
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const monthOf = (d) => String(d || '').slice(0, 7);

export const overheadNote = 'توزيع استرشادي لمصاريف الورشة على الشغل، مش تكلفة مباشرة على الأمر.';

// أسماء الحقول زي ما الأمر المحفوظ بيحفظها فعلًا: costTotal و total و areaM2.
// قبل كده كان بيدوّر على cost.total و sale و billableM2 — فالإيراد والتكلفة والأمتار كلهم
// بيطلعوا صفر، وربح الشهر بيطلع «خسارة الإيجار» دايمًا (٣٦,٩٩٥٫٧٦ إيراد → ٠).
const directOf = (o) => num(o && o.costTotal != null ? o.costTotal : (o && o.cost ? o.cost.total : o && o.directCost));
const saleOf = (o) => num(o && o.total != null ? o.total : o && o.sale);
const m2Of = (o) => num(o && o.areaM2 != null ? o.areaM2 : (o && o.billableM2 != null ? o.billableM2 : o && o.m2));

export function addExpense(expenses = [], exp = {}) {
  if (!(num(exp.amount) > 0)) throw new Error('المصروف لازم يكون بمبلغ أكبر من صفر');
  if (!exp.date) throw new Error('المصروف لازم يكون ليه تاريخ');
  return [...expenses, {
    id: exp.id || `exp-${expenses.length + 1}-${exp.date}`,
    date: exp.date, typeKey: exp.typeKey || 'other', typeName: exp.typeName || '',
    amount: r2(num(exp.amount)), note: exp.note || '',
    recurring: !!exp.recurring, workerId: exp.workerId || null, fromWages: !!exp.fromWages,
    // الحساب اللي اتدفع منه — من غيره المصروف بينزل من الخزنة حتى لو اتدفع من البنك
    accountId: exp.accountId || null, method: exp.method || null
  }];
}

/** مصاريف شهر معيّن، الأحدث الأول. */
export function expensesInMonth(expenses = [], month) {
  return expenses
    .filter((e) => !month || monthOf(e.date) === month)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

/** التقرير الشهري: الإجمالي، وبالتقسيم على النوع. */
export function monthlyReport(expenses = [], month) {
  const rows = expensesInMonth(expenses, month);
  const total = r2(rows.reduce((a, e) => a + num(e.amount), 0));
  const map = new Map();
  for (const e of rows) {
    const key = e.typeKey || e.typeName || 'other';
    if (!map.has(key)) map.set(key, { key, name: e.typeName || key, amount: 0, count: 0 });
    const t = map.get(key);
    t.amount = r2(t.amount + num(e.amount));
    t.count += 1;
  }
  const byType = [...map.values()]
    .map((t) => ({ ...t, pct: total ? r2((t.amount / total) * 100) : 0 }))
    .sort((a, b) => b.amount - a.amount);
  // الأحدث فوق في قايمة مصاريف الشهر (التجميع بالنوع فوق ليه ترتيبه بالقيمة)
  const newest = [...rows].sort((a, b) => String(b.date || b.createdAt || '').localeCompare(String(a.date || a.createdAt || '')));
  return { month, total, count: rows.length, byType, expenses: newest };
}

/** مصاريف الشهر اللي بتتحملها الورشة: المصاريف المسجلة + الأجور اللي مش مربوطة بأمر شغل. */
export function overheadForMonth({ expenses = [], wageEntries = [], month } = {}) {
  const wageRows = wageEntries.filter((e) => e.kind === 'due' && !e.orderId && (!month || monthOf(e.date) === month));
  const wageTotal = r2(wageRows.reduce((a, e) => a + num(e.amount), 0));
  const rep = monthlyReport(expenses, month);
  return {
    month,
    expenses: rep.total,
    wages: wageTotal,
    wageRows,
    total: r2(rep.total + wageTotal),
    byType: rep.byType
  };
}

/**
 * توزيع مصاريف الشهر على أوامر الشغل بالتناسب مع التكلفة المباشرة.
 * بيرجع حصة كل أمر، وحصته على المتر — رقم استرشادي.
 */
export function allocateOverhead(orders = [], overhead, month) {
  const rows = orders.filter((o) => !month || monthOf(o.date) === month);
  const directTotal = rows.reduce((a, o) => a + directOf(o), 0);
  const lines = rows.map((o) => {
    const direct = directOf(o);
    const m2 = m2Of(o);
    const share = directTotal > 0 ? r2((overhead * direct) / directTotal) : 0;
    return {
      name: o.name || o.id || 'أمر شغل', date: o.date, directCost: r2(direct), m2: r2(m2),
      share, sharePerM2: m2 > 0 ? r2(share / m2) : null
    };
  });
  const m2Total = rows.reduce((a, o) => a + m2Of(o), 0);
  return {
    method: 'by_direct_cost',
    methodLabel: 'بالتناسب مع تكلفة الشغل المباشرة',
    estimated: true, note: overheadNote,
    overhead: r2(overhead), directTotal: r2(directTotal), m2Total: r2(m2Total),
    perM2Average: m2Total > 0 ? r2(overhead / m2Total) : null,
    lines
  };
}

/**
 * تقرير الشهر كامل: إيراد، تكلفة مباشرة، مصاريف ورشة، ربح.
 * orders: نتيجة quote() + { name, date } — أو { name, date, sale, directCost, m2 }.
 */
export function monthlyProfit({ orders = [], expenses = [], wageEntries = [], month } = {}) {
  const rows = orders.filter((o) => !month || monthOf(o.date) === month);
  const revenue = r2(rows.reduce((a, o) => a + saleOf(o), 0));
  const directCost = r2(rows.reduce((a, o) => a + directOf(o), 0));
  const grossProfit = r2(revenue - directCost);
  const oh = overheadForMonth({ expenses, wageEntries, month });
  const netProfit = r2(grossProfit - oh.total);
  const m2 = r2(rows.reduce((a, o) => a + m2Of(o), 0));
  const alloc = allocateOverhead(rows, oh.total, null);

  const warnings = [];
  if (orders.some((o) => !o.date)) warnings.push('فيه أوامر شغل من غير تاريخ، ومش داخلة في الشهر.');
  if (!rows.length) warnings.push('مفيش أوامر شغل في الشهر ده.');
  if (!oh.expenses && !oh.wages) warnings.push('مفيش مصاريف ورشة مسجلة في الشهر ده — الربح هنا ربح قبل المصاريف.');

  return {
    month,
    orders: rows.length,
    m2,
    revenue,
    directCost,
    grossProfit,
    grossMarginPct: revenue ? r2((grossProfit / revenue) * 100) : 0,
    overhead: { expenses: oh.expenses, wages: oh.wages, total: oh.total, byType: oh.byType },
    netProfit,
    netMarginPct: revenue ? r2((netProfit / revenue) * 100) : 0,
    perM2: {
      revenue: m2 ? r2(revenue / m2) : null,
      directCost: m2 ? r2(directCost / m2) : null,
      overhead: alloc.perM2Average,
      overheadEstimated: true,
      net: m2 ? r2(netProfit / m2) : null
    },
    allocation: alloc,
    warnings
  };
}

/** المصاريف المتكررة (إيجار، أجور ثابتة) — بتقترح الشهر الجاي، ومابتتحسبش لوحدها. */
export function prefillRecurring(expenses = [], month) {
  const last = new Map();
  for (const e of expenses) {
    if (!e.recurring) continue;
    const key = e.typeKey || e.typeName;
    const prev = last.get(key);
    if (!prev || String(e.date) > String(prev.date)) last.set(key, e);
  }
  return [...last.values()].map((e) => ({
    date: `${month}-01`, typeKey: e.typeKey, typeName: e.typeName,
    amount: e.amount, note: e.note, recurring: true, draft: true
  }));
}
