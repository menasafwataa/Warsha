import io

inv = 'invoice.js'
s = open(inv, encoding='utf-8').read()
anchor = "/** كشف حساب العميل: أوامره وفواتيره وإجمالي اللي عليه. */"
add = '''/**
 * أرقام الفاتورة المعروضة (شاشة + ورق) من مكان واحد:
 * الإجمالي − المرتجعات = الصافي، وكاش المرتجع سطر مستقل (+) بيتحسب في الباقي.
 * الباقي من withDocumentedPaid — مش من رقم مخزّن على الفاتورة.
 */
export function invoiceMoneyLines(inv = {}, returns = [], payments = []) {
  const doc = withDocumentedPaid(inv, returns, payments) || {};
  const total = r2(Number(inv.total) || 0);
  const returned = r2(doc.returned);
  const cashBack = r2((returns || [])
    .filter((r) => r && r.kind === 'sale' && r.refund === 'cash' && r.invoiceId === inv.id)
    .reduce((a, r) => a + (Number(r.amount) || 0), 0));
  return {
    total,
    returned,
    cashBack,
    // الصافي المعروض مالوش كاش المرتجع جواه: الكاش سطر لوحده، وإلا بيتحسب مرتين
    net: r2(Math.max(0, r2(total - returned))),
    paid: r2(doc.paid),
    remaining: r2(doc.remaining)
  };
}

'''
assert anchor in s, 'anchor missing'
assert 'invoiceMoneyLines' not in s, 'already there'
s = s.replace(anchor, add + anchor, 1)
open(inv, 'w', encoding='utf-8').write(s)

p = 'app.js'
s = open(p, encoding='utf-8').read()
s = s.replace(
    "import { nextInvoiceNumber, uniqueDocNumber, invoiceFromOrder, invoiceReadiness, customerAccount, STATUS_LABEL, withDocumentedPaid, paidFromDocs, applyDocumentedPaid } from './invoice.js';",
    "import { nextInvoiceNumber, uniqueDocNumber, invoiceFromOrder, invoiceReadiness, customerAccount, STATUS_LABEL, withDocumentedPaid, paidFromDocs, applyDocumentedPaid, invoiceMoneyLines } from './invoice.js';",
    1)

old = """        const doc = invPaid(inv);
        const returned = Number(doc.returned) || 0;
        // الصافي المعروض = الإجمالي − المرتجعات. كاش المرتجع بيتحسب في withDocumentedPaid
        // جوه doc.net، وعشان يبان سطر مستقل (+١٠٠) لازم يتشال من السطر ده، وإلا بيتحسب مرتين.
        const net = Math.round(((Number(inv.total) || 0) - returned) * 100) / 100;
        const paid = Number(doc.paid) || 0;
        const cashBack = Math.round((state.returns || [])
          .filter((r) => r && r.kind === 'sale' && r.invoiceId === inv.id && r.refund === 'cash')
          .reduce((a, r) => a + (Number(r.amount) || 0), 0) * 100) / 100;
        const pendingOnInvoice"""
new = """        // دالة واحدة للشاشة والورق: invoiceMoneyLines (الإجمالي · المرتجعات · كاش اترد · الصافي · المدفوع · الباقي)
        const L = invoiceMoneyLines(inv, state.returns || [], (billingDocs().payments) || []);
        const returned = L.returned;
        const net = L.net;
        const cashBack = L.cashBack;
        const paid = L.paid;
        const pendingOnInvoice"""
assert old in s, 'viewInvoice block missing'
s = s.replace(old, new, 1)

old_due = """        const due = Number(doc.remaining != null ? doc.remaining : Math.round((net - paid) * 100) / 100);"""
assert old_due in s, 'due missing'
s = s.replace(old_due, """        const due = L.remaining;""", 1)

old2 = """  const doc = invPaid(inv);
  const returned = Number(doc.returned) || 0;
  const cashBack = Math.round((state.returns || [])
    .filter((r) => r && r.kind === 'sale' && r.refund === 'cash' && r.invoiceId === inv.id)
    .reduce((a, r) => a + (Number(r.amount) || 0), 0) * 100) / 100;"""
new2 = """  const L = invoiceMoneyLines(inv, state.returns || [], (billingDocs().payments) || []);
  const returned = L.returned;
  const cashBack = L.cashBack;"""
assert old2 in s, 'pdf block missing'
s = s.replace(old2, new2, 1)

old3 = """  if (returned > 0 || cashBack > 0) totals.push({ label: t('inv.netLine'), value: egpIn(inv, doc.net), big: true });
  if (Number(doc.paid) > 0) totals.push({ label: t('inv.paidLine'), value: egpIn(inv, doc.paid) });
  if (Number(doc.remaining) > 0) totals.push({ label: t('inv.dueLine'), value: egpIn(inv, doc.remaining) });"""
new3 = """  if (returned > 0 || cashBack > 0) totals.push({ label: t('inv.netLine'), value: egpIn(inv, L.net), big: true });
  if (Number(L.paid) > 0) totals.push({ label: t('inv.paidLine'), value: egpIn(inv, L.paid) });
  if (Number(L.remaining) > 0) totals.push({ label: t('inv.dueLine'), value: egpIn(inv, L.remaining) });"""
assert old3 in s, 'pdf totals missing'
s = s.replace(old3, new3, 1)
open(p, 'w', encoding='utf-8').write(s)
print('patched ok; doc.net left:', 'doc.net' in s)
