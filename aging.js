// ربط كل دفعة بفاتورتها + أعمار الديون.
//
// الفاتورة عليها إجمالي ومدفوع (paid) بيتحدّث مع كل تحصيل. الدفعة نفسها (payments) عليها
// رقم الفاتورة لو اتحصّلت من شاشة الفاتورة، وممكن تكون من غير فاتورة (دفعة على الحساب أو
// دفعة قديمة) — دي بتظهر في «دفعات مش مربوطة» عشان تتربط، مش بتتخفي.
//
//   باقي الفاتورة = الإجمالي − المدفوع المسجل عليها
//   عمر الدين    = النهاردة − تاريخ الفاتورة، وبيتقسم ٠–٣٠ / ٣١–٦٠ / ٦١–٩٠ / أكتر من ٩٠
//   رصيد العميل  = مجموع باقي فواتيره + دفعات على الحساب من غير فاتورة (بتقلل اللي عليه)
//
// الأعمار بتتحسب من تاريخ الفاتورة مش من تاريخ آخر دفعة: السؤال هو «فلوسي عند الناس بقالها قد إيه».

import { returnedOfInvoice } from './returns.js';
import { liveInvoices } from './invoice.js';

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;
const dayMs = 24 * 60 * 60 * 1000;

export const BUCKETS = [
  { key: 'd0', name: '٠–٣٠ يوم', from: 0, to: 30 },
  { key: 'd31', name: '٣١–٦٠ يوم', from: 31, to: 60 },
  { key: 'd61', name: '٦١–٩٠ يوم', from: 61, to: 90 },
  { key: 'd90', name: 'أكتر من ٩٠', from: 91, to: Infinity }
];

export function daysBetween(fromISO, toISO) {
  const a = new Date(`${String(fromISO).slice(0, 10)}T00:00:00Z`).getTime();
  const b = new Date(`${String(toISO).slice(0, 10)}T00:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.round((b - a) / dayMs);
}

export function bucketOf(days) {
  const d = num(days);
  for (const b of BUCKETS) if (d >= b.from && d <= b.to) return b.key;
  return 'd0';
}

/** باقي الفاتورة = الصافي − المدفوع، والصافي = الإجمالي − المرتجعات. */
export function invoiceRemaining(inv, returns = []) {
  const total = num(inv && inv.total);
  const paid = num(inv && inv.paid);
  const returned = returnedOfInvoice(returns, inv && inv.id);
  // الصافي اللي الفاتورة وكشف الحساب بيستخدموه (بيضم الكاش اللي اتردّ للعميل)
  // هو المرجع. الحساب من الإجمالي والمرتجعات لوحده كان بيخصم الكاش مرتين:
  // مرة جوه الصافي ومرة تانية لما مالقاهوش. رقم واحد للعميل في كل الشاشات.
  const net = (inv && inv.net != null) ? num(inv.net) : Math.max(0, total - returned);
  return r2(Math.max(0, net - paid));
}

/** كل فاتورة مع عمرها وباقيها. */
export function invoiceAging(invoices = [], asOf, returns = []) {
  const today = asOf || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return invoices.map((inv) => {
    const remaining = invoiceRemaining(inv, returns);
    const days = daysBetween(inv.date, today);
    return {
      id: inv.id, date: inv.date, customerId: inv.customerId || null,
      customerName: (inv.customer && inv.customer.name) || inv.customerName || '',
      total: r2(num(inv.total)), paid: r2(num(inv.paid)), returned: returnedOfInvoice(returns, inv.id), remaining,
      // عملة المستند: الفواتير ممكن تكون بأكتر من عملة، وممنوع جمعهم في رقم واحد
      currency: String(inv.currency || '').toUpperCase() || null,
      days, bucket: remaining > 0 ? bucketOf(days) : null
    };
  });
}

/** أعمار الديون لكل عميل + الإجماليات. */
export function agingReport(invoices = [], payments = [], asOf, returns = [], baseCurrency = '') {
  // الملغاة مش دين على حد.
  const rows = invoiceAging(liveInvoices(invoices), asOf, returns);
  const codeOf = (r) => String(r.currency || baseCurrency || '').toUpperCase() || 'BASE';
  // إجماليات لكل عملة — مفيش رقم واحد بيجمع عملتين
  const byCurrency = {};
  for (const r of rows) {
    if (!(r.remaining > 0)) continue;
    const k = codeOf(r);
    byCurrency[k] = byCurrency[k] || { d0: 0, d31: 0, d61: 0, d90: 0, total: 0 };
    byCurrency[k][r.bucket] = r2(byCurrency[k][r.bucket] + r.remaining);
    byCurrency[k].total = r2(byCurrency[k].total + r.remaining);
  }
  const byCustomer = new Map();
  for (const r of rows) {
    if (!(r.remaining > 0)) continue;
    const code = codeOf(r);
    const key = (r.customerId || r.customerName || '—') + '|' + code;
    const cur = byCustomer.get(key) || {
      customerId: r.customerId, customerName: r.customerName, currency: code === 'BASE' ? null : code,
      d0: 0, d31: 0, d61: 0, d90: 0, total: 0, invoices: 0, oldestDays: 0
    };
    cur[r.bucket] = r2(cur[r.bucket] + r.remaining);
    cur.total = r2(cur.total + r.remaining);
    cur.invoices += 1;
    cur.oldestDays = Math.max(cur.oldestDays, num(r.days));
    byCustomer.set(key, cur);
  }
  const customers = [...byCustomer.values()].sort((a, b) => b.total - a.total);
  const totals = { d0: 0, d31: 0, d61: 0, d90: 0, total: 0 };
  for (const c of customers) {
    for (const k of ['d0', 'd31', 'd61', 'd90', 'total']) totals[k] = r2(totals[k] + c[k]);
  }
  // دفعات مش مربوطة بفاتورة: دي فلوس دخلت ومش عارفين على أي فاتورة
  const invoiceIds = new Set(invoices.map((i) => i.id));
  const unlinked = (payments || []).filter((p) => !p.invoiceId || !invoiceIds.has(p.invoiceId))
    .map((p) => ({ id: p.id, date: p.date, amount: r2(num(p.amount)), method: p.method || '', customerId: p.customerId || null, note: p.note || '', currency: String(p.currency || '').toUpperCase() || null }));
  const currencies = Object.keys(byCurrency);
  const mixed = currencies.length > 1;
  return {
    asOf: asOf || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    rows, customers,
    // عملة واحدة؟ نفس الأرقام القديمة. أكتر؟ الإجمالي بيبقى null والتفصيل في byCurrency.
    totals: mixed ? { d0: null, d31: null, d61: null, d90: null, total: null } : totals,
    byCurrency, currencies, mixed,
    unlinked,
    unlinkedTotal: r2(unlinked.reduce((a, p) => a + p.amount, 0))
  };
}

/** دفعات فاتورة واحدة — للعرض في شاشة الفاتورة. */
export function paymentsOf(invoiceId, payments = []) {
  return payments.filter((p) => p.invoiceId === invoiceId)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

/** الفواتير اللي ليها باقي — عشان شاشة التحصيل تعرضها. */
export function openInvoices(invoices = [], asOf, returns = []) {
  return invoiceAging(liveInvoices(invoices), asOf, returns).filter((r) => r.remaining > 0)
    .sort((a, b) => num(b.days) - num(a.days));
}
