// لوحة القيادة: شاشة واحدة فيها الإنتاج والمتأخر والمبيعات والتحصيل والمخزون.
//
// الأرقام كلها محسوبة من المستندات في اللحظة (مفيش أرقام متخزنة): نفس الدوال اللي الشاشات
// التانية بتستخدمها، فمستحيل اللوحة تقول رقم والفاتورة تقول رقم تاني.
//
// اللي بتعرضه:
//   الإنتاج   : أوامر مفتوحة، متأخرة، في الخطر، خلصت النهاردة
//   الفلوس    : محصّل الشهر، مستحق (أعمار ديون)، مصاريف الشهر، ربح الشهر
//   المخزون   : أصناف تحت الحد الأدنى، بواقي متاحة
//   البنش     : مسحات النهاردة
//   الريميك   : تكلفة الريميك في الشهر (فلوس بتتاكل)

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * بيانات اللوحة من الحالة + الدوال المحسوبة.
 * helpers: { deliveryRisk, stockBalances, lowStock, agingReport, monthlyReport, benchBoard, remakeReport, taxReport }
 */
export function dashboardData(state = {}, helpers = {}, opts = {}) {
  const month = opts.month || String(opts.today || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)).slice(0, 7);
  // اسم الشهر باللغة الحالية («ديسمبر 2026» / «December 2026») — الخام بيتقلب في RTL
  const mLabel = opts.monthLabel || month;
  const orders = state.orders || [];
  const risk = helpers.deliveryRisk ? helpers.deliveryRisk(orders) : { totals: {} };
  const bal = helpers.stockBalances || [];
  const low = helpers.lowStock ? helpers.lowStock(bal, state.settings || {}) : [];
  const val = (h, dflt) => (typeof h === 'function' ? h() : (h || dflt));
  const aging = val(helpers.agingReport, { totals: { total: 0 } });
  const expenses = helpers.monthlyReport ? helpers.monthlyReport(state.expenses || [], month) : { total: 0 };
  const sales = helpers.salesReport ? helpers.salesReport(month) : null;
  const bench = val(helpers.benchBoard, { totals: { scansToday: 0 } });
  const remake = val(helpers.remakeReport, { totals: { cost: 0 } });
  const freeOffcuts = (state.offcuts || []).filter((o) => !o.usedBy).length;
  // الشيك المعلّق (والمرتجع) مش فلوس محصّلة — نفس قاعدة /collections و/reports.
  // قبل كده اللوحة كانت بتجمعه، فتطلع ٣٬٧٠٠ قبل التحصيل و٣٬٧٠٠ بعده.
  const notCashYet = (p) => !!p && String(p.method || '') === 'cheque'
    && ['pending', 'bounced'].includes(String(p.chequeStatus || ''));
  const collectedMonth = (state.payments || [])
    .filter((p) => String(p.date || '').slice(0, 7) === month && !notCashYet(p))
    .reduce((a, p) => a + num(p.amount), 0);
  const pendingMonth = (state.payments || [])
    .filter((p) => String(p.date || '').slice(0, 7) === month && String(p.method || '') === 'cheque' && String(p.chequeStatus || '') === 'pending')
    .reduce((a, p) => a + num(p.amount), 0);

  // العملات: ممنوع نجمع عملتين في رقم واحد. البطاقات اللي بنقدر نقسمها بنفس الدالة
  // بتطلع لكل عملة لوحدها، واللي مش بنقدر نقسمها (أعمار الديون/الربح/الريميك)
  // بتتعلم «أكتر من عملة» بدل ما تطلع رقم مجموع غلط.
  const baseCode = String((state.settings || {}).currency || '').toUpperCase();
  const curOf = (d) => String((d && d.currency) || baseCode || '').toUpperCase();
  const monthExpenses = (state.expenses || []).filter((e) => String(e.date || '').slice(0, 7) === month);
  const monthPays = (state.payments || []).filter((p) => String(p.date || '').slice(0, 7) === month && !notCashYet(p));
  const codesIn = (docs) => [...new Set(docs.map(curOf).filter(Boolean))];
  const mixedMoney = new Set([...codesIn(monthPays), ...codesIn(monthExpenses),
    ...codesIn(state.invoices || []), ...codesIn(state.remakes || [])]).size > 1;
  const partsOf = (docs, fn) => {
    const codes = codesIn(docs);
    if (!codes.length) return null;
    return codes.map((code) => ({ currency: code, value: fn(docs.filter((d) => curOf(d) === code)) }));
  };

  const tr = (k, d) => ((opts && typeof opts.t === 'function') ? opts.t(k, d) : d);
  const cards = [
    { key: 'open', label: tr('dash.openOrders', 'أوامر مفتوحة'), value: num(risk.totals.all) - num(risk.totals.done), kind: 'count', href: '#/production' },
    { key: 'late', label: tr('dash.lateOrders', 'أوامر متأخرة'), value: num(risk.totals.late), kind: 'count', alert: num(risk.totals.late) > 0, href: '#/production' },
    { key: 'risk', label: tr('dash.atRisk', 'في الخطر'), value: num(risk.totals.atRisk), kind: 'count', alert: num(risk.totals.atRisk) > 0, href: '#/production' },
    // «تحت التحصيل» بعملة كل شيك — مش بعملة الورشة الحالية (شيك جنيه ما يظهرش دولار)
    ...(pendingMonth > 0 ? [{
      key: 'pendingCheques', label: tr('dash.pendingCheques', 'تحت التحصيل (شيكات معلّقة)'), value: null, kind: 'money', href: '#/treasury',
      parts: partsOf((state.payments || []).filter((p) => String(p.date || '').slice(0, 7) === month
        && String(p.method || '') === 'cheque' && String(p.chequeStatus || '') === 'pending'),
      (ds) => r2(ds.reduce((a, p) => a + num(p.amount), 0)))
    }] : []),
    { key: 'collected', label: `${tr('dash.collected', 'محصّل')} ${mLabel}`, value: mixedMoney ? null : r2(collectedMonth), kind: 'money', href: '#/collections',
      parts: mixedMoney ? partsOf(monthPays, (ds) => r2(ds.reduce((a, p) => a + num(p.amount), 0))) : null },
    // الرقم ده = فواتير مفتوحة (أعمار الديون)، مش مجموع أرصدة شاشة العملاء
    // (اللي بيشمل الافتتاحي والدفعات الزيادة). الاسم لازم يقول اللي الرقم بيقوله.
    { key: 'due', label: tr('dash.openInvoices', 'فواتير مفتوحة'), value: mixedMoney ? null : r2(num(aging.totals && aging.totals.total)), kind: 'money', href: '#/aging', mixed: mixedMoney },
    { key: 'expenses', label: `${tr('dash.expenses', 'مصاريف')} ${mLabel}`, value: mixedMoney ? null : r2(num(expenses.total)), kind: 'money', href: '#/expenses',
      parts: mixedMoney ? partsOf(monthExpenses, (ds) => r2(num(helpers.monthlyReport ? helpers.monthlyReport(ds, month).total : 0))) : null },
    { key: 'profit', label: `${tr('dash.profit', 'ربح')} ${mLabel} ${tr('dash.profitNote', '(على تاريخ الفاتورة)')}`, value: mixedMoney ? null : (sales && sales.profit != null ? r2(num(sales.profit)) : null), kind: 'money', href: '#/reports', mixed: mixedMoney },
    { key: 'low', label: tr('dash.lowItems', 'أصناف تحت الحد'), value: low.length, kind: 'count', alert: low.length > 0, href: '#/stock' },
    { key: 'offcuts', label: tr('dash.offcuts', 'بواكي متاحة'), value: freeOffcuts, kind: 'count', href: '#/stock' },
    { key: 'scans', label: tr('dash.scansToday', 'مسحات النهاردة'), value: num(bench.totals && bench.totals.scansToday), kind: 'count', href: '#/bench' },
    { key: 'remake', label: `${tr('dash.remake', 'تكلفة ريميك')} ${mLabel}`, value: mixedMoney ? null : r2(num(remake.totals && remake.totals.cost)), kind: 'money', alert: num(remake.totals && remake.totals.cost) > 0, href: '#/remakes', mixed: mixedMoney }
  ];
  return {
    month,
    cards,
    alerts: cards.filter((c) => c.alert),
    lateOrders: risk.late || [],
    atRiskOrders: risk.atRisk || [],
    lowStock: low.slice(0, 8)
  };
}
