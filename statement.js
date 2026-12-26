// كشف حساب العميل: كل حركة بالترتيب ورصيد جاري بعد كل سطر.
// المصادر: رصيد افتتاحي + فواتير − مدفوعات − مرتجعات. مفيش رقم بيتحسب من غير مستنده.

import { egp, egpIn, arDigits, arDatesInText } from './model.js';
import { t } from './i18n.js';
import { reasonShown, cashRefundOf } from './returns.js';
import { liveInvoices, paidFromDocs } from './invoice.js';

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * كشف حساب كامل لعميل.
 * @returns {{rows:Array, totals:Object, opening:number, closing:number}}
 * كل صف: {date, kind, label, debit, credit, balance}
 * debit = زوّد اللي عليه · credit = قلّل اللي عليه
 */
export function customerStatement({ customer = {}, invoices = [], payments = [], returns = [], orders = [] } = {}) {
  // فاتورة ملغاة مالهاش سطر في كشف الحساب: لا مدين ولا دفعة عليها.
  invoices = liveInvoices(invoices);
  const opening = r2(customer.openingBalance);
  const rows = [];
  if (opening) {
    rows.push({ date: '', kind: 'opening', label: t('stmt.opening'), debit: opening > 0 ? opening : 0, credit: opening < 0 ? -opening : 0 });
  }
  for (const inv of invoices) {
    rows.push({
      date: inv.date, kind: 'invoice',
      label: t('stmt.invoice', { n: inv.number }),
      debit: r2(inv.total), credit: 0, refId: inv.id
    });
    // المدفوع على الفاتورة من **مستندات الدفعات**، مش من رقم مخزّن على الفاتورة.
    const paidOnInv = paidFromDocs(inv.id, payments);
    if (paidOnInv > 0) {
      rows.push({ date: inv.date, kind: 'payment', label: t('stmt.payment', { n: inv.number }), debit: 0, credit: r2(paidOnInv), refId: inv.id });
    }
  }
  for (const p of payments) {
    // المدفوعات المستقلة (مش مربوطة بفاتورة) بتتحسب كتحصيل
    if (p.invoiceId && invoices.some((i) => i.id === p.invoiceId)) continue;
    rows.push({ date: p.date, kind: 'collection', label: p.note ? `${t('stmt.collection')} — ${p.note}` : t('stmt.collection'), debit: 0, credit: r2(p.amount), refId: p.id });
  }
  for (const r of returns) {
    if (r.kind !== 'sale') continue;
    // أسباب المرتجع المولّدة من البرنامج كانت بتطلع إنجليزي في كشف عربي —
    // reasonShown بيعرضها عربي حتى لو مخزَّنة من نسخة قديمة، وسيب اللي كتبه المستخدم.
    const shownWhy = reasonShown(r.reason);
    rows.push({ date: r.date, kind: 'return', label: shownWhy ? `${t('stmt.returnLabel')} — ${shownWhy}` : t('stmt.saleReturn'), debit: 0, credit: r2(r.amount), refId: r.id });
    // الكاش اللي رجع للعميل: ساب الورشة، فبيتسجل عليه تاني — والخزنة هي اللي اتحركت
    if (r.refund === 'cash') {
      // الكاش اللي طلع فعلًا (cashAmount) — المرتجع ممكن يكون أكبر من المدفوع والباقي رصيد
      rows.push({ date: r.date, kind: 'refund', label: t('stmt.refundCash'), debit: r2(cashRefundOf(r)), credit: 0, refId: r.id });
    }
  }
  rows.sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.kind).localeCompare(String(b.kind)));
  let balance = 0;
  for (const row of rows) {
    balance = r2(balance + row.debit - row.credit);
    row.balance = balance;
  }
  // الأمر بيتعلّم «اتحوّل لفاتورة» من الفاتورة نفسها (orderId)، مش من حقل على الأمر.
  // القراءة من الأمر لوحده كانت بتعدّ كل الأوامر «من غير فاتورة» حتى اللي ليها فاتورة.
  const invoicedOrderIds = new Set(invoices.map((i) => i && i.orderId).filter(Boolean));
  const totals = {
    invoices: r2(invoices.reduce((a, i) => a + (Number(i.total) || 0), 0)),
    // المدفوع من مستندات الدفعات — نفس مصدر سطر الدفعة ونفس مصدر الباقي
    paid: r2(invoices.reduce((a, i) => a + paidFromDocs(i.id, payments), 0)),
    collections: r2(payments.filter((p) => !(p.invoiceId && invoices.some((i) => i.id === p.invoiceId)))
      .reduce((a, p) => a + (Number(p.amount) || 0), 0)),
    returns: r2(returns.filter((r) => r.kind === 'sale').reduce((a, r) => a + (Number(r.amount) || 0), 0)),
    refundsCash: r2(returns.filter((r) => r.kind === 'sale' && r.refund === 'cash')
      .reduce((a, r) => a + cashRefundOf(r), 0)),
    orders: orders.length,
    uninvoiced: orders.filter((o) => !o.invoiceId && !invoicedOrderIds.has(o.id)).length
  };
  // الصافي = إجمالي الفواتير − المرتجعات: نفس ترتيب الفاتورة بالحرف
  totals.net = r2(totals.invoices - totals.returns);
  return { rows, totals, opening, closing: balance };
}

/**
 * الكشف مقسوم على العملات: صف لكل عملة، ومفيش جمع بين عملتين.
 * الرصيد الافتتاحي وعدد الأوامر أرقام واحدة بعملة الورشة، فبيتحسبوا في بلوك العملة الأساسية بس.
 */
export function statementCurrencies({ customer = {}, invoices = [], payments = [], returns = [], orders = [] } = {}, fallback = 'EGP') {
  invoices = liveInvoices(invoices);
  const codeOf = (d) => String((d && d.currency) || fallback);
  const codes = [...new Set([...invoices, ...payments, ...returns].map(codeOf))];
  if (!codes.length) codes.push(fallback);
  codes.sort((a, b) => (a === fallback ? -1 : b === fallback ? 1 : String(a).localeCompare(String(b))));
  return codes.map((code) => {
    const isBase = code === fallback;
    return {
      currency: code,
      statement: customerStatement({
        customer: isBase ? customer : { ...customer, openingBalance: 0 },
        invoices: invoices.filter((i) => codeOf(i) === code),
        payments: payments.filter((p) => codeOf(p) === code),
        returns: returns.filter((r) => codeOf(r) === code),
        orders: isBase ? orders : []
      })
    };
  });
}

/** نص الكشف للواتساب: مختصر وواضح، من غير تفاصيل داخلية. */
export function statementText(customer = {}, statement = {}, workshop = '', currency = '') {
  // عملة المستند: الكشف اللي بيتشير على واتساب لازم يقول نفس عملة الشاشة
  const money = currency ? (n) => egpIn({ currency }, n) : (n) => egp(n);
  const lines = [];
  lines.push(`كشف حساب — ${customer.name || ''}`.trim());
  if (workshop) lines.push(workshop);
  if (statement.opening) lines.push(`رصيد افتتاحي: ${money(statement.opening)}`);
  for (const r of statement.rows) {
    if (r.kind === 'opening') continue;
    const amount = r.debit ? money(r.debit) : money(-(r.credit || 0));
    lines.push(`${r.date || ''} · ${r.label} · ${amount} · الباقي ${money(r.balance)}`);
  }
  lines.push(`الإجمالي المستحق: ${money(statement.closing)}`);
  // النص اللي بيروح للعميل بأرقام عربية زي الشاشة والورق
  return arDigits(arDatesInText(lines.join('\n')));
}
