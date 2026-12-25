// فرق تعديل الأمر بعد الفوترة — على أساس واحد.
// عيب مقاس ٢٥ ديسمبر: كان بيقارن إجمالي الأمر (قبل الضريبة) بإجمالي الفاتورة (شامل الضريبة)،
// فأمر ١٠٠٠ وفاتورة ١١٤٠ وخصم ١٠٠ طلّع «−٢٤٠» بدل «−١١٤».
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
// صافي أي فاتورة = إجماليها − ضريبتها (شغال على القديم والجديد، مش معتمد على حقل subtotal)
export function invoiceNet(inv) {
  if (!inv) return 0;
  return r2((Number(inv.total) || 0) - (Number(inv.taxAmount) || 0));
}
// الفرق المعروض للعميل: شامل الضريبة زي الفاتورة الأصلية — نفس الأساس على الناحيتين
export function invoiceDeltaOf(order, invoices, inv) {
  if (!order || !inv) return 0;
  const adjs = (invoices || []).filter((i) => i.adjustmentOf === inv.id && i.voided !== true);
  const rate = Number(inv.taxRate) || 0;
  // ورقة فرق قديمة (قبل الإصلاح) اتكتبت شامل من غير سطر ضريبة: رقمها شامل، فبنفكّه لصافي
  // بنفس نسبة الفاتورة الأصلية عشان المقارنة تفضل على أساس واحد.
  const adjNet = (a) => {
    const t = Number(a.taxAmount) || 0;
    const rt = Number(a.taxRate) || 0;
    if (!t && !rt && rate > 0) return r2((Number(a.total) || 0) / (1 + rate / 100));
    return invoiceNet(a);
  };
  const invoicedNet = r2(invoiceNet(inv) + adjs.reduce((s, i) => s + adjNet(i), 0));
  const orderNet = r2(Number(order.total) || 0);
  const dNet = r2(orderNet - invoicedNet);
  return r2(dNet * (1 + rate / 100));
}
// تقسيم الفرق الشامل لصافي + ضريبة، عشان ورقة الفرق تحمل سطر ضريبة زي أي فاتورة
export function splitDeltaGross(gross, rate) {
  const g = r2(gross);
  const r = Number(rate) || 0;
  const net = r2(g / (1 + r / 100));
  return { net, tax: r2(g - net), gross: g, rate: r };
}
