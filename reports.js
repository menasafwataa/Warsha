// التقارير: فترة مخصصة، ضريبة، ومخزون دوري. كل رقم من مستنداته.
//
//   تقرير الفترة : مبيعات (فواتير) · تحصيل · مشتريات · مصاريف · مرتجعات · ربح إجمالي وصافي
//   تقرير الضريبة: ضريبة مخرجات على المبيعات − ضريبة مدخلات على المشتريات = الصافي
//   مخزون دوري  : أول المدة + وارد − منصرف = آخر المدة، لكل قطاع/جزء/لون

import { invoiceAmountView } from './purchases.js';
import { shrinkageValue } from './costing.js';
import { batchCost } from './painting.js';
import { orderProfit } from './orderprofit.js';

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// فاتورة الشراء ليها عملتها: amount هو المعادل بالجنيه وamountIn هو الرقم اللي اتكتب
// على المستند. التقرير كان بيجمع amount ويحطه تحت عمود عملة المستند، ففاتورة ١٠٠ $
// (٥٠٠٠ ج) كانت تطلع ٥٠٠٠ $. القاعدة: العمود يقول رقم المستند.
const purchaseAmount = (p) => {
  const v = invoiceAmountView(p || {});
  return Number(v.amount) || 0;
};

const inRange = (date, from, to) => {
  const d = String(date || '');
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
};

/** نسبة الضريبة من الإعدادات (افتراضي ١٤٪ مصر) — والأرقام بتتحسب على إنها شاملة الضريبة. */
export function taxRate(settings = {}) {
  const r = settings.tax && settings.tax.rate != null ? Number(settings.tax.rate) : 14;
  return Number.isFinite(r) ? r : 14;
}

/** ضريبة مدمجة في مبلغ شامل: المبلغ × النسبة ÷ (١٠٠ + النسبة). */
export function taxIncluded(amount, rate) {
  const a = Number(amount) || 0;
  const r = Number(rate) || 0;
  if (!(a > 0) || !(r > 0)) return 0;
  return r2((a * r) / (100 + r));
}

/** عملة المستند: اللي متسجلة عليه، وإلا عملة الورشة (المستندات القديمة). */
const codeOf = (doc, base) => String((doc && doc.currency) || base || '').toUpperCase();

/**
 * تقسيم مستندات التقرير بعملتها — ممنوع نجمع عملتين في رقم واحد،
 * وممنوع نحوّل في السكوت. المستند اللي مالهوش عملة بياخد عملة الورشة.
 */
export function splitByCurrency(docs = {}, base = '') {
  const keys = ['invoices', 'payments', 'expenses', 'returns', 'purchases', 'orders', 'supplierMoves', 'wages'];
  const groups = new Map();
  const bucket = (code) => {
    const k = code || 'BASE';
    if (!groups.has(k)) groups.set(k, {});
    return groups.get(k);
  };
  for (const key of keys) {
    for (const d of docs[key] || []) bucket(codeOf(d, base))[key] = [...(bucket(codeOf(d, base))[key] || []), d];
  }
  return groups;
}

/**
 * تقرير الفترة.
 * orders فيها costTotal محفوظ مع الأمر (تكلفة وقت البيع).
 * أكتر من عملة؟ الأرقام بتتطلع لكل عملة لوحدها (`byCurrency`)، والإجمالي المالي بيبقى null.
 */
export function rangeReport({ from, to } = {}, docs = {}) {
  const base = String(docs.baseCurrency || '').toUpperCase();
  const groups = splitByCurrency(docs, base);
  if (groups.size > 1) {
    const byCurrency = {};
    for (const [code, d] of groups) {
      // الدهان مالوش عملة: بيتحسب مرة واحدة على مجموعة العملة الأساسية
      const isBase = code === 'BASE' || (base && code === base);
      byCurrency[code] = rangeReportOne({ from, to }, isBase
        ? { ...d, paintings: docs.paintings || [], paintingReturns: docs.paintingReturns || [], settings: docs.settings }
        : d);
    }
    const counts = Object.values(byCurrency).reduce((a, r) => ({
      invoices: a.invoices + r.counts.invoices, orders: a.orders + r.counts.orders,
      purchases: a.purchases + r.counts.purchases, expenses: a.expenses + r.counts.expenses
    }), { invoices: 0, orders: 0, purchases: 0, expenses: 0 });
    const money = { sales: null, saleReturns: null, netSales: null, salesGross: null, salesTax: null, cost: null,
      maintenanceCost: null, maintenanceCostUnknown: null,
      gross: null, expenses: null, wages: null, net: null, collections: null, purchasesTotal: null, supplierPaid: null, marginPct: null,
      costGross: null, returnedCost: null, purchaseReturns: null, purchasesNet: null, shrinkage: null, shrinkageBars: null, shrinkageCount: null, shrinkageUps: null, shrinkageShortage: null, shrinkageSurplus: null };
    return {
      ...money, from: from || null, to: to || null, mixed: true,
      currencies: [...groups.keys()].filter((k) => k !== 'BASE').concat(groups.has('BASE') ? [base || 'BASE'] : []),
      byCurrency, counts,
      missingCost: Object.values(byCurrency).reduce((a, r) => a + r.missingCost, 0)
    };
  }
  const only = groups.size ? [...groups.values()][0] : {};
  // المخزون (توريد/صرف/تسويات) مالوش عملة في التقسيم، فبيتمرر لوحده — من غيره
  // قيمة العجز كانت بتوصل صفر جوه التقرير رغم إن حسابها صح لوحده.
  const stock = {
    deliveries: docs.deliveries || [],
    issues: docs.issues || [],
    adjustments: docs.adjustments || [],
    method: docs.method || 'fifo',
    // حسابات الخزنة/البنك كمان مالها عملة — من غيرها كل مصروف بيتحسب على الخزنة
    treasuryAccounts: docs.treasuryAccounts || []
  };
  const one = rangeReportOne({ from, to }, {
    ...stock, ...only,
    paintings: docs.paintings || [], paintingReturns: docs.paintingReturns || [], settings: docs.settings
  });
  const code = groups.size ? [...groups.keys()][0] : (base || null);
  return { ...one, mixed: false, currencies: code && code !== 'BASE' ? [code] : (code === 'BASE' ? [base || 'BASE'] : []), byCurrency: { [code || 'BASE']: one } };
}

function rangeReportOne({ from, to } = {}, docs = {}) {
  const { invoices = [], payments = [], expenses = [], returns = [], purchases = [], orders = [], supplierMoves = [] } = docs;
  // فاتورة ملغاة مش مبيعات ومش ضريبة.
  const invs = invoices.filter((i) => i.voided !== true && inRange(i.date, from, to));
  const pays = payments.filter((p) => inRange(p.date, from, to));
  const exps = expenses.filter((e) => inRange(e.date, from, to));
  const rets = returns.filter((r) => inRange(r.date, from, to));
  const purchs = purchases.filter((p) => inRange(p.date, from, to));
  const ords = orders.filter((o) => inRange(o.date, from, to));

  // الضريبة مش دخل: المبيعات بتتحسب قبل الضريبة، والمبلغ اللي العميل دفعه (شامل الضريبة)
  // لسه هو اللي بيتحصّل. لو الفاتورة بلا ضريبة، الرقمين زي بعض.
  const salesGross = r2(invs.reduce((a, i) => a + (Number(i.total) || 0), 0));
  const salesTax = r2(invs.reduce((a, i) => a + (Number(i.taxAmount) || 0), 0));
  const sales = r2(salesGross - salesTax);
  const returnsGross = r2(rets.filter((r) => r.kind === 'sale').reduce((a, r) => a + (Number(r.amount) || 0), 0));
  const returnsTax = r2(rets.filter((r) => r.kind === 'sale').reduce((a, r) => a + (Number(r.taxAmount) || 0), 0));
  const saleReturns = r2(returnsGross - returnsTax);
  const netSales = r2(sales - saleReturns);
  // الشيك المعلّق مش تحصيل لسه — يتحسب لما يتحصّل
  const notCash = (p) => String((p && p.method) || '') === 'cheque'
    && ['pending', 'bounced'].includes(String((p && p.chequeStatus) || ''));
  const collections = r2(pays.filter((p) => !notCash(p)).reduce((a, p) => a + (Number(p.amount) || 0), 0));
  // نفس مصدر شاشة المورد: حركة مشتريات ملهاش فاتورة شراء لسه بتتحسب — قبل كده
  // التقرير كان بيقول «فواتير شراء ٠» والمورد بيقول ٢,٥٠٠، ورقمين لنفس الحقيقة.
  const purchIds = new Set(purchs.map((p) => p && p.id).filter(Boolean));
  // الحركة بتتحسب «بدون فاتورة» بس لو مفيش أي ربط بالـid. قبل كده الربط كان بيتكتب
  // في sourcePurchaseId والتقرير ماكانش بيقراه، ففاتورة الآجل كانت بتتحسب مرتين.
  const linkedToPurchase = (m) => [m.purchaseId, m.invoiceId, m.sourcePurchaseId]
    .some((id) => id && purchIds.has(id));
  const orphanPurch = (supplierMoves || []).filter((m) => m && m.kind === 'purchase' && inRange(m.date, from, to)
    && !linkedToPurchase(m));
  // إجمالي المشتريات = فواتير الشراء الحقيقية بس (نفس قاعدة شاشة المشتريات، نفس الدالة).
  // الحركات اللي مالهاش فاتورة بتتعرض في سطر تحذير لوحدها ومش بتتضاف على الإجمالي.
  const purchasesTotal = r2(purchs.reduce((a, p) => a + purchaseAmount(p), 0));
  const purchasesOrphans = orphanPurch.length;
  const purchasesOrphanTotal = r2(orphanPurch.reduce((a, m) => a + (Number(m.amount) || 0), 0));
  const supplierPaid = r2(supplierMoves.filter((m) => m.kind === 'payment' && inRange(m.date, from, to))
    .reduce((a, m) => a + (Number(m.amount) || 0), 0));
  // مرتجع الشراء بيقلّل رصيد المورد، فلازم يبان في التقرير: قبل كده «فواتير شراء ١٬٠٠٠»
  // ورصيد المورد ٦٠٠ والفرق ٤٠٠ مش مكتوب في أي مكان.
  const purchaseReturnsTotal = r2(rets.filter((r) => r.kind === 'purchase')
    .reduce((a, r) => a + (Number(r.amount) || 0), 0));
  const purchasesNet = r2(purchasesTotal - purchaseReturnsTotal);
  // أجور الصنايعية جزء من تكلفة الشهر — مرة واحدة:
  //  • الاستحقاق (due) بس هو التكلفة؛ الدفعات والسلف حركة خزنة مش تكلفة تانية.
  //  • الاستحقاق المربوط بأمر شغل داخل في تكلفة الأمر نفسها (costTotal)، فمايتحسبش هنا تاني.
  // قبل كده كان بيجمع due + payment + advance مع بعض، فالتكلفة تتضاعف.
  const wagesTotal = r2((docs.wages || [])
    .filter((w) => w && w.kind === 'due' && !w.orderId && inRange(w.date || w.month || '', from, to))
    .reduce((a, w) => a + (Number(w.amount) || 0), 0));
  // المصاريف مقسومة بالحساب اللي اتدفعت منه: خزنة / بنك. المصروف القديم اللي مالوش
  // حساب بيتحسب على الخزنة (ده اللي حصل فعلًا قبل ما الحقل يتوجد) — مش بنحوّله.
  const accKinds = new Map((docs.treasuryAccounts || []).map((a) => [String(a.id), a.kind || 'cash']));
  const expensesByAccount = { cash: 0, bank: 0, other: 0 };
  for (const e of exps) {
    const kind = accKinds.get(String(e.accountId || '')) || 'cash';
    const key = kind === 'bank' ? 'bank' : (kind === 'cash' ? 'cash' : 'other');
    expensesByAccount[key] = r2(expensesByAccount[key] + (Number(e.amount) || 0));
  }
  expensesByAccount.total = r2(expensesByAccount.cash + expensesByAccount.bank + expensesByAccount.other);
  const expensesTotal = r2(exps.reduce((a, e) => a + (Number(e.amount) || 0), 0) + wagesTotal);
  // التكلفة بتتنسب لنفس الفاتورة: أمر اتقري في نوفمبر واتفوتر في ديسمبر،
  // تكلفته تتحسب في ديسمبر مع بيعه — مش شهر لوحده وشهر تاني.
  const invoicedOrderIds = new Set(invs.map((i) => i.orderId).filter(Boolean));
  // لو الفواتير مربوطة بأوامر: التكلفة تتنسب لشهر الفاتورة. لو مفيش ربط (بيانات قديمة): بالأمر.
  // «مربوط» يعني الفواتير بقت بتحمل رقم الأمر — مش إن الشهر ده فيه فواتير
  const anyLinked = invoices.some((i) => i.orderId);   // الفواتير بقت بتحمل رقم الأمر
  const costOrders = anyLinked ? orders.filter((o) => invoicedOrderIds.has(o.id)) : ords;
  // التكلفة بتتجمع من الأوامر اللي تكلفتها معروفة بس. أمر تكلفته «مش معروفة»
  // (أسعار ناقصة أو قطاع مرجعي) ما يتحمّلش برقم مخترع على الشهر — بيتعدّ في missingCost.
  const costKnownOrder = (o) => o && o.costKnown !== false && Number(o.costTotal) > 0;
  // الريميك تكلفة على أمره (قرار مينا ٢٥ ديسمبر): بيتحسب مع تكلفة الأمر في التقارير كمان،
  // وإلا التقارير تقول ربح أعلى من كارت الأمر بنفس التكلفة اللي شالها.
  // الدهان: دفعة مربوطة بأمر بتحل مكان تقدير الدهان اللي في تكلفة الأمر (مرة واحدة)،
  // والدفعة اللي مش مربوطة بأمر بتتحسب تكلفة على الورشة في الفترة.
  const paintBatches = docs.paintings || [];
  const paintReturns = docs.paintingReturns || [];
  const batchesByOrder = new Map();
  for (const b of paintBatches) {
    if (!b || !b.orderId) continue;
    const k = String(b.orderId);
    batchesByOrder.set(k, [...(batchesByOrder.get(k) || []), b]);
  }
  const orderCostWithRemake = (o) => {
    const mine = batchesByOrder.get(String(o.id)) || [];
    if (!mine.length) return r2((Number(o.costTotal) || 0) + (Number(o.remakeCost) || 0));
    try {
      const p = orderProfit({ order: o, settings: docs.settings || {}, paintingBatches: mine, paintingReturns: paintReturns, returns: rets });
      if (p && p.costTotal != null) return r2(p.costTotal);
    } catch (e) { void e; }
    return r2((Number(o.costTotal) || 0) + (Number(o.remakeCost) || 0));
  };
  let paintingUnlinked = 0;
  for (const b of paintBatches) {
    if (!b || b.orderId) continue;
    if (!inRange(b.date, from, to)) continue;
    const c = batchCost(b, paintReturns);
    if (c.amount != null) paintingUnlinked = r2(paintingUnlinked + c.amount);
  }
  const paintingLinked = r2(costOrders.filter((o) => batchesByOrder.has(String(o.id)))
    .reduce((a, o) => a + (batchesByOrder.get(String(o.id)) || []).reduce((x, b) => {
      const c = batchCost(b, paintReturns);
      return x + (c.amount == null ? 0 : c.amount);
    }, 0), 0));
  const remakeTotal = r2(costOrders.filter(costKnownOrder).reduce((a, o) => a + (Number(o.remakeCost) || 0), 0));
  const costGross = r2(costOrders.filter(costKnownOrder).reduce((a, o) => a + orderCostWithRemake(o), 0));
  // تكلفة البضاعة المرتجعة تطلع من تكلفة الفترة: البضاعة رجعت المخزن، مش مصروف بيع.
  // قبل كده المرتجع كان بينزّل المبيعات بس، فالتكلفة تفضل كاملة والربح ينزل مرتين.
  // النسبة من نفس الفاتورة: (قيمة المرتجع ÷ إجمالي الفاتورة) × تكلفة أمرها.
  const costByOrderId = new Map(costOrders.filter(costKnownOrder).map((o) => [o.id, orderCostWithRemake(o)]));
  const returnsByInvoice = new Map();
  for (const r of rets) {
    if (!r || r.kind !== 'sale' || !r.invoiceId) continue;
    returnsByInvoice.set(r.invoiceId, r2((returnsByInvoice.get(r.invoiceId) || 0) + (Number(r.amount) || 0)));
  }
  // التكلفة بتتبع **تاريخ المرتجع** زي المبيعات بالحرف: مرتجع في نوفمبر على فاتورة ديسمبر
  // بينزّل صافي نوفمبر وتكلفته في نوفمبر. قبل كده المرتجع كان بيتاخد بتاريخه والتكلفة
  // بتتحسب على الأوامر المفوترة في الشهر، فالاتنين ما يتقابلوش وتكلفة البضاعة المرتجعة تختفي.
  const allInvoicesById = new Map((invoices || []).map((i) => [String(i.id), i]));
  const allOrdersById = new Map((orders || []).map((o) => [String(o.id), o]));
  let returnedCost = 0;
  for (const r of rets) {
    if (!r || r.kind !== 'sale' || !r.invoiceId) continue;
    const inv = allInvoicesById.get(String(r.invoiceId));
    if (!inv) continue;
    const total = Number(inv.total) || 0;
    const order = inv.orderId ? allOrdersById.get(String(inv.orderId)) : null;
    const orderCost = order && order.costKnown !== false ? orderCostWithRemake(order) : 0;
    const ret = Number(r.amount) || 0;
    if (!(ret > 0) || !(total > 0) || !(orderCost > 0)) continue;
    returnedCost += orderCost * Math.min(1, ret / total);
  }
  returnedCost = r2(returnedCost);
  // من غير سقف صفر: مرتجع في شهر تاني بيطلّع تكلفة الشهر سالبة (البضاعة رجعت، مصروفها مش في الشهر ده).
  // السقف كان بيخفي التنزيل لما الشهر مفيهوش فواتير، فالتكلفة تفضل كاملة على الفاتورة وتضيع من الشهرين.
  // العجز في المخزون (تسوية جرد بالسالب) مصروف حقيقي: البضاعة اتلفت أو ضاعت.
  // بيتقيّم بنفس طبقات التكلفة اللي البيع بيستخدمها، وبيبان سطر مستقل في التقرير.
  const shrink = shrinkageValue({
    deliveries: docs.deliveries || [], issues: docs.issues || [], returns: docs.returns || [], adjustments: docs.adjustments || []
  }, { from, to, method: docs.method || 'fifo' });
  // مصدر واحد للتكلفة: نفس حساب جدول العملاء بالحرف (لكل فاتورة في الفترة: تكلفة أمرها
  // ناقص نسبة المرتجع). قبل كده الإجمالي كان بيتجمع من الأوامر والجدول من الفواتير — فأمر
  // واحد بفاتورتين، أو فاتورة مرتبطة بأمر مش في القايمة، كانوا يطلّعوا رقمين لنفس التكلفة
  // على نفس الشاشة (٥٦٬٩١٢٫٧٣ فوق و١٠٥٬٨٥١٫٣٦ تحت).
  let costFromInvoices = 0;
  const invIdsInRange = new Set(invs.map((i) => String(i.id)));
  for (const inv of invs) {
    const order = inv.orderId ? allOrdersById.get(String(inv.orderId)) : null;
    const orderCost = order && order.costKnown !== false ? orderCostWithRemake(order) : 0;
    const invTotal = r2((Number(inv.total) || 0) - (Number(inv.taxAmount) || 0));
    const invRet = r2(rets.filter((r) => r && r.kind === 'sale' && r.invoiceId === inv.id)
      .reduce((a, r) => a + (Number(r.amount) || 0) - (Number(r.taxAmount) || 0), 0));
    const invShare = invTotal > 0 ? Math.min(1, invRet / invTotal) : 0;
    costFromInvoices = r2(costFromInvoices + r2(orderCost * (1 - invShare)));
  }
  let crossMonthReturnCost = 0;
  for (const r of rets) {
    if (!r || r.kind !== 'sale' || !r.invoiceId || invIdsInRange.has(String(r.invoiceId))) continue;
    const inv = allInvoicesById.get(String(r.invoiceId));
    if (!inv || inv.voided === true) continue;
    const order = inv.orderId ? allOrdersById.get(String(inv.orderId)) : null;
    const orderCost = order && order.costKnown !== false ? orderCostWithRemake(order) : 0;
    const invTotal = r2((Number(inv.total) || 0) - (Number(inv.taxAmount) || 0));
    const ret = r2((Number(r.amount) || 0) - (Number(r.taxAmount) || 0));
    if (!(ret > 0) || !(invTotal > 0) || !(orderCost > 0)) continue;
    crossMonthReturnCost = r2(crossMonthReturnCost + r2(orderCost * Math.min(1, ret / invTotal)));
  }
  // قطع الصيانة: بتخرج من المخزون بمستند صرف وقت تحويل الطلب لفاتورة، وتكلفتها بتتسجل
  // على الفاتورة. مفيش أمر شغل وراها، فمش داخلة في حساب تكلفة الأوامر فوق — وبتتضاف هنا
  // عشان الربح الإجمالي = المبيعات − تكلفة القطع (قرار مينا ٢٦ ديسمبر).
  let maintenanceCost = 0;
  let maintenanceCostUnknown = 0;
  for (const inv of invs) {
    if (!inv || inv.kind !== 'maintenance') continue;
    if (inv.partsCostKnown === false || inv.partsCost == null) { maintenanceCostUnknown += 1; continue; }
    maintenanceCost = r2(maintenanceCost + (Number(inv.partsCost) || 0));
  }
  const cost = anyLinked
    ? r2(costFromInvoices - crossMonthReturnCost + shrink.value + paintingUnlinked + maintenanceCost)
    : r2(costGross - returnedCost + shrink.value + paintingUnlinked + maintenanceCost);
  const costUnknown = costOrders.filter((o) => !costKnownOrder(o)).length;
  // تكلفة ناقصة = الربح **مش معروف**، مش صفر ومش 100٪.
  // كان التقرير بيحسب الناقص صفر، فورشة لسه ما سجلتش أسعارها تشوف «ربح 100٪».
  const costKnown = costUnknown === 0 && maintenanceCostUnknown === 0;
  const gross = costKnown ? r2(netSales - cost) : null;
  const net = costKnown ? r2(gross - expensesTotal) : null;
  const costOut = costKnown ? cost : null;
  return {
    from: from || null, to: to || null,
    counts: { invoices: invs.length, orders: ords.length, purchases: purchs.length, expenses: exps.length },
    sales, saleReturns, netSales, salesGross, salesTax, returnsGross, returnsTax,
    expensesByAccount, purchaseReturns: purchaseReturnsTotal, purchasesNet, cost: costOut, costKnown, maintenanceCost, maintenanceCostUnknown, costFromInvoices, crossMonthReturnCost, costGross, returnedCost, remake: remakeTotal, shrinkage: shrink.value, shrinkageBars: shrink.unknownBars, shrinkageCount: shrink.count, shrinkageUps: shrink.upCount, shrinkageShortage: shrink.shortageValue, shrinkageSurplus: shrink.surplusValue, gross, expenses: expensesTotal, wages: wagesTotal, net,
    collections, purchasesTotal, purchasesOrphans, purchasesOrphanTotal, supplierPaid,
    pendingCheques: r2(pays.filter((p) => String((p && p.method) || '') === 'cheque' && String((p && p.chequeStatus) || '') === 'pending')
      .reduce((a, p) => a + (Number(p.amount) || 0), 0)),
    paintingCost: r2(paintingUnlinked + paintingLinked),
    paintingUnlinked,
    paintingLinked,
    marginPct: netSales > 0 && gross != null ? r2((gross / netSales) * 100) : null,
    missingCost: costUnknown,
    costOrdersCount: costOrders.length
  };
}

/**
 * الربح لكل عميل أو لكل صنف — من نفس أرقام تقرير الفترة (بيع − تكلفة).
 * العميل: تجميع الفواتير بعميلها.
 * الصنف: بنود الفاتورة باسمها، والتكلفة بتتوزّع على البنود بنسبة قيمة البند من الفاتورة
 *       (تكلفة الأمر متسجلة على الأمر مش على البند، والتوزيع بالنسبة أوضح من اختراع رقم).
 * @returns {Array<{key,name,sales,cost,profit,invoices}>}
 */
/**
 * تكلفة فاتورة واحدة — المصدر الوحيد اللي التقرير وشاشة الفاتورة بيقرأوا منه.
 * تكلفة أمرها (بما فيها الريميك) ناقص نسبة المرتجع المسجّل عليها.
 * @returns {{cost:number|null, orderCost:number, share:number, known:boolean}}
 */
export function invoiceCostOf({ invoice = {}, order = null, returns = [] } = {}) {
  // فاتورة صيانة: مفيش أمر شغل وراها. تكلفتها هي تكلفة القطع اللي خرجت من المخزون
  // بمستند الصرف وقت التحويل — نفس الرقم اللي تقرير الفترة بيجمعه.
  if (invoice && invoice.kind === 'maintenance') {
    const known = invoice.partsCostKnown !== false && invoice.partsCost != null;
    return { cost: known ? r2(Number(invoice.partsCost) || 0) : null, orderCost: null, share: 0, known, maintenance: true };
  }
  const orderCost = order && order.costKnown !== false
    ? r2((Number(order.costTotal) || 0) + (Number(order.remakeCost) || 0))
    : null;
  const total = r2((Number(invoice.total) || 0) - (Number(invoice.taxAmount) || 0));
  const ret = r2((returns || []).filter((r) => r && r.kind === 'sale' && r.invoiceId === invoice.id)
    .reduce((a, r) => a + (Number(r.amount) || 0) - (Number(r.taxAmount) || 0), 0));
  const share = total > 0 ? Math.min(1, ret / total) : 0;
  if (orderCost == null) return { cost: null, orderCost: null, share, known: false };
  return { cost: r2(orderCost * (1 - share)), orderCost, share, known: true };
}

/**
 * تكلفة بند أعلى من سعره: رقم الفرق والنسبة — عشان الشاشة تقولها بصراحة
 * بدل ما تسيب رقم صامت. (طلب مينا ٢٨ ديسمبر: أي بند تكلفته > سعره يطلع تحذير واضح.)
 */
export function costOverSale({ cost = null, sale = 0 } = {}) {
  const c = Number(cost);
  const s = Number(sale);
  if (!Number.isFinite(c) || !Number.isFinite(s) || !(c > 0) || !(s > 0)) return { over: false, gap: 0, pct: null };
  if (!(c > s + 0.009)) return { over: false, gap: 0, pct: null };
  return { over: true, gap: r2(c - s), pct: r2(((c - s) / s) * 100) };
}

export function profitBreakdown({ from, to } = {}, docs = {}, by = 'customer') {
  const invoices = (docs.invoices || []).filter((i) => i && i.voided !== true && inRange(i.date, from, to));
  const orders = new Map((docs.orders || []).map((o) => [String(o.id), o]));
  const returns = docs.returns || [];
  const rows = new Map();
  // تكلفة ناقصة على فاتورة = صف «الربح مش معروف»، مش صفر.
  // نفس عيب تقرير الفترة (v1121): الفاتورة كانت بتظهر «بيع 1,920 − تكلفة 0».
  const bump = (key, name, sales, cost, invId, costUnknown = false) => {
    const k = String(key);
    if (!rows.has(k)) rows.set(k, { key: k, name, sales: 0, cost: 0, profit: 0, costUnknown: false, invoices: new Set() });
    const r = rows.get(k);
    r.sales = r2(r.sales + sales);
    r.cost = r2(r.cost + cost);
    if (costUnknown) r.costUnknown = true;
    if (invId) r.invoices.add(String(invId));
  };
  for (const inv of invoices) {
    // الضريبة مش بيع ومش ربح: البيع هنا قبل الضريبة، بنفس قاعدة تقرير الفترة بالحرف.
    const total = r2((Number(inv.total) || 0) - (Number(inv.taxAmount) || 0));
    const order = inv.orderId ? orders.get(String(inv.orderId)) : null;
    // مرتجع الفاتورة بينزّل البيع والتكلفة بنفس النسبة (نفس قاعدة تقرير الفترة)
    // المرتجع يدخل بالفترة اللي اتعمل فيها، مش بفاتورة الشهر اللي قبله: مرتجع نوفمبر
    // مالوش دخل بأرباح ديسمبر. نفس فلتر التقرير بالحرف (inRange على تاريخ المرتجع).
    const retInRange = returns.filter((r) => r && r.kind === 'sale' && r.invoiceId === inv.id && inRange(r.date, from, to));
    const ret = r2(retInRange.reduce((a, r) => a + (Number(r.amount) || 0) - (Number(r.taxAmount) || 0), 0));
    const netSales = r2(total - ret);
    // نفس دالة تكلفة الفاتورة اللي شاشة الفاتورة بتقرا منها — رقم واحد في المكانين
    const ic = invoiceCostOf({ invoice: inv, order, returns: retInRange });
    const costMissing = ic.cost == null;
    const netCost = costMissing ? 0 : ic.cost;
    if (by === 'customer') {
      bump(inv.customerId || (inv.customer || {}).id || '—', (inv.customer || {}).name || 'بدون عميل', netSales, netCost, inv.id, costMissing);
      continue;
    }
    const lines = (inv.lines || []).filter((l) => l && Number(l.total) > 0);
    const linesTotal = r2(lines.reduce((a, l) => a + (Number(l.total) || 0), 0));
    if (!lines.length || !(linesTotal > 0)) {
      bump('—', 'بنود من غير اسم', netSales, netCost, inv.id, costMissing);
      continue;
    }
    for (const l of lines) {
      const part = (Number(l.total) || 0) / linesTotal;
      bump(l.name || '—', l.name || 'بنود من غير اسم', r2(netSales * part), r2(netCost * part), inv.id, costMissing);
    }
  }
  return [...rows.values()]
    .map((r) => ({ ...r, invoices: r.invoices.size, costKnown: !r.costUnknown, profit: r.costUnknown ? null : r2(r.sales - r.cost) }))
    // صفوف التكلفة المجهولة آخر الجدول: مش بنرتّبها كأن ربحها أعلى رقم
    .sort((a, b) => (b.profit == null ? -Infinity : b.profit) - (a.profit == null ? -Infinity : a.profit));
}

/** تقرير الضريبة: مخرجات − مدخلات = الصافي. */
/**
 * أوامر تحت التكلفة: عدد + إجمالي الفرق (التكلفة − سعر البيع).
 * نفس شرط كارت الأرباح: تكلفة معروفة، بيع > 0، والفرق سالب. الفترة بتتحسب بتاريخ الأمر.
 */
export function belowCostSummary(orders = [], { from = '', to = '' } = {}) {
  const list = [];
  for (const o of orders) {
    if (!o || o.costKnown === false) continue;
    const cost = Number(o.costTotal);
    const sale = Number(o.total);
    if (!Number.isFinite(cost) || cost <= 0) continue;
    if (!Number.isFinite(sale) || sale <= 0) continue;
    const date = String(o.date || '').slice(0, 10);
    if (from && date && date < from) continue;
    if (to && date && date > to) continue;
    const loss = cost - sale;
    if (loss <= 0) continue;
    list.push({ id: o.id, number: o.number, date, sale, cost, loss: Math.round(loss * 100) / 100 });
  }
  const total = list.reduce((sum, x) => sum + x.loss, 0);
  return { count: list.length, loss: Math.round(total * 100) / 100, list };
}

/**
 * فواتير تحت التكلفة — **نفس أساس الربح بالحرف**: بيع الفاتورة بعد المرتجعات،
 * وتكلفتها من `invoiceCostOf` (اللي بتنزّل نصيب المرتجع).
 * كان بيحسب على الأمر قبل المرتجع، فالسطر يقول ٧٬٩٣٩٫٥ والربح فوقه يقول ٤٬١٣٥٫١٦
 * في نفس الشاشة. رقمين لنفس الحاجة لازم يطلعوا من نفس الأساس (قرار ٢٨ ديسمبر).
 */
export function belowCostInvoices({ from = '', to = '' } = {}, docs = {}) {
  const invoices = (docs.invoices || []).filter((i) => i && i.voided !== true && inRange(i.date, from, to));
  const orders = new Map((docs.orders || []).map((o) => [String(o.id), o]));
  const returns = docs.returns || [];
  const list = [];
  for (const inv of invoices) {
    const total = r2((Number(inv.total) || 0) - (Number(inv.taxAmount) || 0));
    const order = inv.orderId ? orders.get(String(inv.orderId)) : null;
    const retInRange = returns.filter((r) => r && r.kind === 'sale' && r.invoiceId === inv.id && inRange(r.date, from, to));
    const ret = r2(retInRange.reduce((a, r) => a + (Number(r.amount) || 0) - (Number(r.taxAmount) || 0), 0));
    const netSales = r2(total - ret);
    const ic = invoiceCostOf({ invoice: inv, order, returns: retInRange });
    if (ic.cost == null) continue;
    const loss = r2(ic.cost - netSales);
    if (!(loss > 0)) continue;
    list.push({ id: inv.id, number: inv.number, date: String(inv.date || '').slice(0, 10), sale: netSales, cost: ic.cost, loss, orderId: inv.orderId || '' });
  }
  return { count: list.length, loss: r2(list.reduce((a, x) => a + x.loss, 0)), list };
}

export function taxReport({ from, to } = {}, docs = {}, settings = {}) {
  const base = String(docs.baseCurrency || settings.currency || '').toUpperCase();
  const groups = splitByCurrency({ invoices: docs.invoices, purchases: docs.purchases, returns: docs.returns }, base);
  if (groups.size > 1) {
    const byCurrency = {};
    for (const [code, d] of groups) byCurrency[code] = taxReportOne({ from, to }, d, settings);
    // العدادات بتتجمع من كل العملات — مش صفر. الفلوس هي اللي ممنوع تتجمع.
    const counts = Object.values(byCurrency).reduce((a, r) => ({
      invoicesWithTax: a.invoicesWithTax + (Number(r.invoicesWithTax) || 0),
      invoicesWithoutTax: a.invoicesWithoutTax + (Number(r.invoicesWithoutTax) || 0),
      unknownPurchases: a.unknownPurchases + (Number(r.unknownPurchases) || 0)
    }), { invoicesWithTax: 0, invoicesWithoutTax: 0, unknownPurchases: 0 });
    return { mixed: true, currencies: [...groups.keys()], byCurrency, rate: taxRate(settings), from: from || null, to: to || null,
      salesTotal: null, purchasesTotal: null, output: null, input: null, payable: null, ...counts };
  }
  const only = groups.size ? [...groups.values()][0] : docs;
  return { ...taxReportOne({ from, to }, only, settings), mixed: false };
}

function taxReportOne({ from, to } = {}, docs = {}, settings = {}) {
  const rate = taxRate(settings);
  const invoices = (docs.invoices || []).filter((i) => i.voided !== true && inRange(i.date, from, to));
  const purchases = (docs.purchases || []).filter((p) => inRange(p.date, from, to));
  const returns = (docs.returns || []).filter((r) => inRange(r.date, from, to));
  // ضريبة المخرجات بتتجاب من الفواتير نفسها (اللي عليها ضريبة بس)، مش بضرب النسبة
  // على كل المبيعات: العميل غير المسجل فاتورته بلا ضريبة أصلاً.
  // أي فاتورة عليها ضريبة — بما فيها فاتورة التصحيح (ضريبتها سالبة).
  // كان الشرط `> 0` فورقة تصحيح ضريبتها −١٤ كانت بتتشال من قسم الضريبة، وهي داخلة
  // في إجمالي المبيعات — يعني رقمين من مصدرين على نفس الفترة.
  const withTax = invoices.filter((i) => Math.abs(Number(i.taxAmount) || 0) > 0);
  const outputGross = r2(withTax.reduce((a, i) => a + (Number(i.taxAmount) || 0), 0));
  const taxableSalesGross = r2(withTax.reduce((a, i) => a + (Number(i.total) || 0), 0));
  // بس المرتجعات اللي أصلها عليه ضريبة هي اللي بتخصم من الضريبة ومن الوعاء
  const taxedReturns = returns.filter((r) => r.kind === 'sale' && (r.taxAppliedFromInvoice || Number(r.taxAmount) > 0));
  const returnsTax = r2(taxedReturns.reduce((a, r) => a + (Number(r.taxAmount) || 0), 0));
  const returnsGross = r2(taxedReturns.reduce((a, r) => a + (Number(r.amount) || 0), 0));
  const output = r2(outputGross - returnsTax);
  const taxableSales = r2(taxableSalesGross - outputGross - (returnsGross - returnsTax));
  const purchasesTotal = r2(purchases.reduce((a, p) => a + purchaseAmount(p), 0));
  const purchaseReturns = r2(returns.filter((r) => r.kind === 'purchase').reduce((a, r) => a + (Number(r.amount) || 0), 0));
  // ضريبة المدخلات: الرقم الحقيقي من الفواتير اللي عليها ضريبة مسجلة، والتقديري
  // (فك الضريبة من الإجمالي على أساس إن السعر شامل) للفواتير اللي مالهاش ضريبة مسجلة بس.
  const purchasesWithTax = purchases.filter((p) => Math.abs(Number(p.taxAmount) || 0) > 0);
  const purchasesNoTax = purchases.filter((p) => !(Math.abs(Number(p.taxAmount) || 0) > 0));
  const purchaseReturnDocs = returns.filter((r) => r.kind === 'purchase');
  const purchaseReturnsWithTax = purchaseReturnDocs.filter((r) => Math.abs(Number(r.taxAmount) || 0) > 0);
  const inputReal = r2(purchasesWithTax.reduce((a, p) => a + (Number(p.taxAmount) || 0), 0)
    - purchaseReturnsWithTax.reduce((a, r) => a + (Number(r.taxAmount) || 0), 0));
  // مرتجع الشراء اللي ضريبته مش مسجلة بيقلّل الوعاء التقديري بنفس منطقه
  const purchaseReturnsNoTax = r2(purchaseReturnDocs
    .filter((r) => !(Math.abs(Number(r.taxAmount) || 0) > 0))
    .reduce((a, r) => a + (Number(r.amount) || 0), 0));
  const inputEstimated = taxIncluded(r2(purchasesNoTax.reduce((a, p) => a + purchaseAmount(p), 0) - purchaseReturnsNoTax), rate);
  const input = r2(inputReal + inputEstimated);
  return {
    rate, from: from || null, to: to || null,
    salesTotal: taxableSales,
    salesGross: taxableSalesGross,
    purchasesTotal: r2(purchasesTotal - purchaseReturns),
    output, outputGross, returnsTax, returnsGross,
    input,
    // الفلاج القديم فضل للتوافق: التقرير بقى فيه رقم حقيقي ورقم تقديري وعدّاد لكل واحد.
    inputEstimated: inputEstimated > 0 || purchasesWithTax.length === 0,
    inputReal,
    inputEstimatedValue: inputEstimated,
    purchasesWithTax: purchasesWithTax.length,
    purchasesEstimated: purchasesNoTax.length,
    purchasesTotalCount: purchases.length,
    // المستحق ما يبقاش سالب: صاحب الورشة مش بيسترد زيادة مدخلات، والرقم السالب
    // بيتقرا «عليك فلوس». الفرق الموجب بيتقال في `overpaid` مع تنبيه.
    payable: r2(Math.max(0, output - input)),
    payableRaw: r2(output - input),
    overpaid: r2(Math.max(0, input - output)),
    hasOutput: r2(output) > 0,
    invoicesWithTax: withTax.length,
    invoicesWithoutTax: invoices.length - withTax.length,
    unknownPurchases: purchases.filter((p) => p.amount == null).length
  };
}

/** المخزون الدوري: أول المدة + وارد − منصرف = آخر المدة. */
export function stockPeriodReport({ from, to } = {}, docs = {}) {
  const key = (g) => `${g.profileSystem}|${g.role || 'frame'}|${g.color || ''}`;
  const map = new Map();
  const row = (g) => {
    const k = key(g);
    if (!map.has(k)) {
      map.set(k, {
        profileSystem: g.profileSystem, role: g.role || 'frame', color: g.color || '',
        opening: 0, in: 0, out: 0, closing: 0,
        // v987: تفصيل الخارج — نفس الإجمالي، بس كل خروج معروف طالع من فين،
        // بنفس تقسيم جدول الرصيد في شاشة المخزون (صرف لأوامر / مرتجع للمورد / تسوية).
        issued: 0, toSupplier: 0, adjustedOut: 0, adjustedIn: 0
      });
    }
    return map.get(k);
  };
  const before = (d) => (from ? String(d || '') < from : false);
  const within = (d) => inRange(d, from, to);

  for (const d of docs.deliveries || []) {
    const r = row(d);
    if (before(d.date)) r.opening += Number(d.bars) || 0;
    else if (within(d.date)) r.in += Number(d.bars) || 0;
  }
  for (const it of docs.issues || []) {
    for (const l of it.lines || []) {
      const r = row(l);
      if (before(it.date)) r.opening -= Number(l.bars) || 0;
      else if (within(it.date)) { r.out += Number(l.bars) || 0; r.issued += Number(l.bars) || 0; }
    }
  }
  for (const ret of docs.returns || []) {
    if (ret.kind === 'purchase') {
      for (const l of ret.lines || []) {
        const r = row(l);
        if (before(ret.date)) r.opening -= Number(l.bars) || 0;
        else if (within(ret.date)) { r.out += Number(l.bars) || 0; r.toSupplier += Number(l.bars) || 0; }
      }
    } else {
      for (const l of ret.restock || []) {
        const r = row(l);
        if (before(ret.date)) r.opening += Number(l.bars) || 0;
        else if (within(ret.date)) r.in += Number(l.bars) || 0;
      }
    }
  }
  for (const a of docs.adjustments || []) {
    const r = row(a);
    const v = Number(a.bars) || 0;
    if (before(a.date)) r.opening += v;
    else if (within(a.date)) { if (v > 0) { r.in += v; r.adjustedIn += v; } else { r.out += -v; r.adjustedOut += -v; } }
  }
  // صف كله أصفار مش حركة — ده صنف ليه مستند بره الفترة. الشاشة كانت بتعرض
  // «0 + 0 − 0 = 0» بدل ما تقول «مفيش حركة مخزون في الفترة».
  const rows = [...map.values()]
    .map((r) => ({ ...r, closing: r2(r.opening + r.in - r.out) }))
    .filter((r) => Number(r.opening) || Number(r.in) || Number(r.out) || Number(r.closing));
  return {
    from: from || null, to: to || null,
    rows: rows.sort((a, b) => String(a.profileSystem).localeCompare(String(b.profileSystem)) || a.role.localeCompare(b.role)),
    totals: {
      opening: r2(rows.reduce((a, r) => a + r.opening, 0)),
      in: r2(rows.reduce((a, r) => a + r.in, 0)),
      out: r2(rows.reduce((a, r) => a + r.out, 0)),
      issued: r2(rows.reduce((a, r) => a + r.issued, 0)),
      toSupplier: r2(rows.reduce((a, r) => a + r.toSupplier, 0)),
      adjustedOut: r2(rows.reduce((a, r) => a + r.adjustedOut, 0)),
      closing: r2(rows.reduce((a, r) => a + r.closing, 0))
    }
  };
}
