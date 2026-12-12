// ترحيل العربون: فواتير اتسجل عليها «مدفوع» من غير مستند دفعة.
//
// الفلوس في النظام ده مستندات. أي رقم «مدفوع» على الفاتورة من غير مستند معناه
// إن الفلوس ظاهرة في كشف الحساب وغايبة عن الخزنة. الترحيل بيعمل المستند الناقص
// بتاريخ الفاتورة وملاحظة مكتوبة، وبيتعرض جدول قبل/بعد قبل أي تنفيذ.
//
// مفيش تعديل صامت: العملية بتتشغل بزرار، وبتتسجل في سجل النشاط، ولو اتشغلت تاني
// مش بتعمل مستند مكرر (الفرق بيبقى صفر).

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** مدفوع الفاتورة من مستنداتها. */
export function docsPaidOf(invoiceId, payments = []) {
  return r2(payments.filter((p) => p && p.invoiceId === invoiceId).reduce((a, p) => a + (Number(p.amount) || 0), 0));
}

/**
 * خطة الترحيل: كل فاتورة، المدفوع المخزّن، مستنداتها، الفرق، واللي هيتعمل.
 * الفرق السالب (مستندات أكتر من المخزّن) بيتعرض كحالة شاذة ومبيتلمسش.
 */
export function planDepositMigration({ invoices = [], payments = [] } = {}) {
  const rows = [];
  for (const inv of invoices) {
    const stored = r2(inv.paid);
    const docs = docsPaidOf(inv.id, payments);
    const diff = r2(stored - docs);
    if (Math.abs(diff) < 0.005) continue;
    rows.push({
      invoiceId: inv.id,
      number: inv.number != null ? String(inv.number) : '',
      customer: (inv.customer && inv.customer.name) || '',
      date: inv.date || '',
      stored,
      docs,
      diff,
      action: diff > 0 ? 'create' : 'anomaly'
    });
  }
  const create = rows.filter((r) => r.action === 'create');
  return {
    rows,
    actionable: create,
    anomalies: rows.filter((r) => r.action === 'anomaly'),
    totalDiff: r2(create.reduce((a, r) => a + r.diff, 0)),
    count: create.length
  };
}

/**
 * تنفيذ الترحيل: بيرجّع مستندات الدفعات الجديدة (مش بيعدّل حاجة بنفسه).
 * المستند: تاريخ الفاتورة، الحساب الافتراضي، وملاحظة مكتوبة تشرح مصدره.
 */
export function applyDepositMigration({ invoices = [], payments = [] } = {}, { accountId = null, workshopId = null, stamp = null } = {}) {
  const plan = planDepositMigration({ invoices, payments });
  const created = plan.actionable.map((row) => {
    const inv = invoices.find((i) => i.id === row.invoiceId) || {};
    const rec = {
      id: `pay-mig-${row.invoiceId}`,
      date: inv.date || (stamp || new Date().toISOString().slice(0, 10)),
      amount: row.diff,
      method: inv.paymentMethod || 'cash',
      invoiceId: row.invoiceId,
      customerId: inv.customerId || null,
      orderId: inv.orderId || null,
      note: 'عربون كان متسجل على الفاتورة بس',
      workshopId,
      source: 'deposit-migration'
    };
    if (accountId) rec.accountId = accountId;
    return rec;
  });
  return { plan, created, totalDiff: plan.totalDiff };
}

/** سطر سجل النشاط للعملية — بيتحفظ مع الإعدادات. */
export function migrationLogEntry(result, at = new Date().toISOString()) {
  return {
    id: `mig-${Date.parse(at) || Date.now()}`,
    at,
    kind: 'deposit-migration',
    name: 'ترحيل العربون',
    created: result.created.length,
    totalDiff: result.totalDiff,
    anomalies: result.plan.anomalies.length
  };
}

/** إضافة سطر للسجل مع حد أقصى. */
export function addActivity(log = [], entry, { max = 100 } = {}) {
  return [entry, ...(log || [])].slice(0, max);
}
