// عمليات خطيرة: حذف عميل، وتصفير الدفتر — بنسخة احتياطية إجبارية وتأكيد مزدوج.
//
// القاعدة: البرنامج ما بيمسحش حاجة من غير نسخة احتياطية اتنزّلت الأول. النسخة بتتعمل في
// المتصفح (JSON) والمستخدم بينزّلها، وبعد كده لازم يكتب كلمة التأكيد بنفسه.
//
// حذف عميل: بيشيل العميل وأوامره وفواتيره ودفعاته ومرتجعاته — ومستندات المخزون المرتبطة
// بأوامره (صرف/بواقي) بتتشال كمان، لأنها بقت بتشاور على أمر مش موجود.
// الموردين والقطع اللي في المخزون ما بتتلمسش.
//
// تصفير الدفتر: بيفضي كل المستندات (عملاء، أوامر، فواتير، مدفوعات، مخزون، دهان، عروض...)
// ويسيب الإعدادات زي ما هي (الأسعار والقطاعات والألوان). يعني «ابدأ من جديد» مش «امسح البرنامج».

export const RESET_WORD = 'امسح';
export const CUSTOMER_DELETE_WORD = 'احذف';

/** كل المستندات اللي بتتشال لما عميل بيتحذف. */
export function customerCascade(customerId, data = {}) {
  const orders = (data.orders || []).filter((o) => o.customerId === customerId);
  const orderIds = new Set(orders.map((o) => o.id));
  const invoices = (data.invoices || []).filter((i) => i.customerId === customerId || orderIds.has(i.orderId));
  const invoiceIds = new Set(invoices.map((i) => i.id));
  const payments = (data.payments || []).filter((p) => p.customerId === customerId || invoiceIds.has(p.invoiceId) || orderIds.has(p.orderId));
  const returns = (data.returns || []).filter((r) => r.customerId === customerId || orderIds.has(r.orderId) || invoiceIds.has(r.invoiceId));
  const quotes = (data.quotes || []).filter((q) => orderIds.has(q.orderId));
  const issues = (data.issues || []).filter((i) => orderIds.has(i.orderId));
  const offcuts = (data.offcuts || []).filter((o) => orderIds.has(o.orderId) && !o.usedBy);
  // مستندات بتشاور على الأمر/العميل وكانت بتفضل يتيمة بعد الحذف:
  // صرف الإكسسوار بيرجّع رصيد وهمي، ودفعات الدهان بتفضل في تكاليف التقارير، والصيانة والتصميمات كمان.
  const orphans = {
    accessoryIssues: (data.accessoryIssues || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId),
    paintings: (data.paintings || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId),
    paintingReturns: (data.paintingReturns || []).filter((x) => orderIds.has(x.orderId)),
    designs: (data.designs || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId),
    rooms: (data.rooms || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId),
    measurements: (data.measurements || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId),
    maintenance: (data.maintenance || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId),
    remakes: (data.remakes || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId),
    scans: (data.scans || []).filter((x) => orderIds.has(x.orderId) || x.customerId === customerId)
  };
  return {
    customerId,
    customer: (data.customers || []).find((c) => c.id === customerId) || null,
    counts: {
      orders: orders.length, invoices: invoices.length, payments: payments.length,
      returns: returns.length, quotes: quotes.length, issues: issues.length, offcuts: offcuts.length,
      ...Object.fromEntries(Object.entries(orphans).map(([k, v]) => [k, v.length]))
    },
    ids: {
      orders: [...orderIds], invoices: [...invoiceIds],
      payments: payments.map((p) => p.id), returns: returns.map((r) => r.id),
      quotes: quotes.map((q) => q.id), issues: issues.map((i) => i.id), offcuts: offcuts.map((o) => o.id),
      ...Object.fromEntries(Object.entries(orphans).map(([k, v]) => [k, v.map((x) => x.id)]))
    },
    stores: Object.fromEntries(Object.entries(orphans).map(([k, v]) => [k, v.map((x) => x.id)]))
  };
}

/** ملخّص اللي هيتشال، للنص اللي المستخدم يقراه قبل التأكيد.
 *  `label(key, n)` اختياري: بترجّم اسم النوع بلغة الشاشة (بييجي من app.js).
 *  من غيرها بيرجع العربي زي الأول — عشان الاختبارات والأدوات تشتغل من غير واجهة. */
export function cascadeSummary(cascade = {}, label = null) {
  const c = cascade.counts || {};
  const word = (key, n) => (label ? label(key, n) : `${n} ${{ orders: 'أمر شغل', invoices: 'فاتورة', payments: 'دفعة', returns: 'مرتجع', quotes: 'عرض سعر', issues: 'مستند صرف', offcuts: 'باقة قص' }[key]}`);
  const parts = [];
  for (const key of ['orders', 'invoices', 'payments', 'returns', 'quotes', 'issues', 'offcuts']) {
    if (c[key]) parts.push(word(key, c[key]));
  }
  if (parts.length) return parts.join(' · ');
  return label ? label('none', 0) : 'مفيش مستندات مرتبطة';
}

/** هل كلمة التأكيد صح؟ */
export function confirmWord(typed, expected) {
  return String(typed || '').trim() === expected;
}

/** المتاجر اللي بتتفضّى في التصفير (الإعدادات ما بتتمسحش). */
export const RESET_STORES = [
  'customers', 'orders', 'invoices', 'payments', 'returns', 'quotes', 'issues', 'offcuts',
  'deliveries', 'supplierMoves', 'purchaseRequests', 'paintings', 'paintingReturns', 'rooms', 'designs',
  'counts', 'adjustments', 'expenses', 'attendance', 'wages', 'maintenance',
  'transfers', 'reconciliations', 'gallery',
  // ناقصة وكانت بتخلي المخزون سالب بعد التصفير (تحويل ٥ أعواد → الرئيسي −٥)
  'stockTransfers', 'accessoryIssues', 'accessoryDeliveries', 'accessoryAdjustments',
  'scans', 'remakes', 'supplierPrices', 'purchases'
  // الصنايعية مش مستندات — القايمة اللي بتتعرض للمستخدم بتقول إنهم بيتحفظوا،
  // وكانوا بيتصفّروا فعليًا. (اتشالوا من القايمة دي عشان الكلام والكود يبقوا حاجة واحدة.)
];

/** كل مخازن الورشة — نفس قايمة النسخة الاحتياطية، عشان «اللي بيتحفظ» يتحسب منها مش بإيد. */
export const ALL_STORES = [
  'customers', 'orders', 'invoices', 'settings', 'workers', 'wages',
  'attendance', 'expenses', 'workshops', 'maintenance', 'payments', 'suppliers', 'supplierMoves',
  'deliveries', 'issues', 'offcuts', 'supplierPrices', 'returns', 'purchases', 'transfers',
  'reconciliations', 'counts', 'adjustments', 'purchaseRequests', 'paintings', 'paintingReturns',
  'quotes', 'measurements', 'rooms', 'designs', 'scans', 'remakes', 'media', 'gallery',
  'warehouses', 'stockTransfers',
  'accessoryDeliveries', 'accessoryIssues', 'accessoryAdjustments'
];

/** خطة التصفير: كل متجر وكام سجل فيه. */
export function resetPlan(data = {}) {
  const rows = RESET_STORES.map((store) => ({ store, count: Array.isArray(data[store]) ? data[store].length : 0 }))
    .filter((r) => r.count > 0);
  // المخازن اللي بتفضل زي ما هي: كل اللي مش في RESET_STORES (مش قايمة مكتوبة بإيد
  // بتقول «الصنايعية» بينما الكود كان بيمسحهم).
  const keptStores = ALL_STORES.filter((s) => !RESET_STORES.includes(s));
  // اللي بيفضل بيتعدّد برقمه مش بكلمة عامة: «بيتبقى الموردين» واللي مستني صفر
  // بيفتكر إن التصفير ما اشتغلش، وفيه مورد واحد فعلًا فاضل.
  const keptCount = (store) => (Array.isArray(data[store]) ? data[store].length : 0);
  const kept = ['الإعدادات', 'الأسعار', 'القطاعات والألوان'];
  for (const [label, store] of [['الموردين', 'suppliers'], ['المستخدمين', 'workers']]) {
    const n = keptCount(store);
    kept.push(n > 0 ? `${label} (${n})` : label);
  }
  return {
    rows,
    total: rows.reduce((a, r) => a + r.count, 0),
    kept,
    keptCounts: { suppliers: keptCount('suppliers'), workers: keptCount('workers') },
    keptStores,
    wipedStores: [...RESET_STORES]
  };
}

/** اسم ملف النسخة الاحتياطية قبل عملية خطيرة. */
export function safetyBackupName(workshopName, dateISO) {
  const d = String(dateISO || new Date().toISOString()).slice(0, 10);
  const name = String(workshopName || 'warsha').replace(/[\\/:*?"<>|]/g, '-').slice(0, 40);
  return `${name}-نسخة-قبل-المسح-${d}.json`;
}
