// فاتورة الشراء: مستند للمورد مرتبط بالمخزون.
// الفاتورة = سطور (قطاع/جزء/لون/عدد أعواد/طول/وزن/سعر)، وكل سطر بيعمل توريد في المخزون،
// والفاتورة بتتسجل على المورد كحركة «مشتريات» (آجل) أو «مشتريات + دفع» (نقدي).
// أمر الشراء (ورقة الطلب) مستند تاني: ده اللي بيتشرى فعلًا وبيدخل المخزون.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function purchaseLine({ profileSystem, role, color, bars, barLengthMm, totalKg, pricePerKg, pricePerBar } = {}) {
  const b = Number(bars) || 0;
  const kg = totalKg === '' || totalKg == null ? null : Number(totalKg);
  const perKg = pricePerKg === '' || pricePerKg == null ? null : Number(pricePerKg);
  const perBar = pricePerBar === '' || pricePerBar == null ? null : Number(pricePerBar);
  let amount = null;
  if (perBar != null && b > 0) amount = r2(perBar * b);
  else if (perKg != null && kg != null) amount = r2(perKg * kg);
  return {
    profileSystem, role: role || 'frame', color: color || '',
    bars: b, barLengthMm: Number(barLengthMm) || 6000,
    totalKg: kg, pricePerKg: perKg, pricePerBar: perBar, amount
  };
}

/**
 * فاتورة شراء كاملة. السطور الفاضية بتتشال، والمبلغ بيبقى null لو فيه سطر سعره مش متسجل
 * (عشان الفاتورة ما تقولش رقم مش حقيقي).
 */
export function purchaseInvoiceRecord({ supplierId, number, supplierInvoiceNo, date, lines, terms, note } = {}) {
  const rows = (lines || []).map(purchaseLine).filter((l) => l.bars > 0);
  const known = rows.every((l) => l.amount != null);
  return {
    id: uid('pinv'),
    supplierId: supplierId || null,
    number: number || null,
    supplierInvoiceNo: supplierInvoiceNo || '',
    date: date || new Date().toISOString().slice(0, 10),
    lines: rows,
    bars: rows.reduce((a, l) => a + l.bars, 0),
    kg: r2(rows.reduce((a, l) => a + (l.totalKg || 0), 0)),
    amount: known ? r2(rows.reduce((a, l) => a + l.amount, 0)) : null,
    missingPrices: rows.filter((l) => l.amount == null).length,
    terms: terms || 'credit',
    note: note || '',
    savedAt: new Date().toISOString()
  };
}

/** السطور اللي بتتحول لتوريدات في المخزون (كل سطر = توريد). */
export function deliveriesOfPurchase(inv, { makeDelivery } = {}) {
  if (!inv) return [];
  return (inv.lines || []).map((l) => {
    const base = {
      supplierId: inv.supplierId, date: inv.date, profileSystem: l.profileSystem, role: l.role,
      color: l.color, bars: l.bars, barLengthMm: l.barLengthMm, totalKg: l.totalKg,
      pricePerKg: l.pricePerKg, pricePerBar: l.pricePerBar, terms: inv.terms,
      invoiceNo: inv.supplierInvoiceNo, note: `فاتورة شراء ${inv.number || ''}`.trim()
    };
    return makeDelivery ? makeDelivery(base) : { ...base, id: uid('dlv'), kind: 'delivery' };
  });
}

/** ملخص فواتير الشراء: للتقارير وللترقيم. */
export function purchasesSummary(invoices = []) {
  const sorted = [...invoices].sort((a, b) => String(b.date).localeCompare(String(a.date)) || (b.number || 0) - (a.number || 0));
  const known = sorted.filter((i) => i.amount != null);
  return {
    count: sorted.length,
    total: known.length === sorted.length ? r2(sorted.reduce((a, i) => a + i.amount, 0)) : null,
    bars: sorted.reduce((a, i) => a + (i.bars || 0), 0),
    invoices: sorted
  };
}

/** رقم الفاتورة الجاي. */
export function nextPurchaseNumber(invoices = []) {
  const max = invoices.reduce((m, i) => Math.max(m, Number(i.number) || 0), 0);
  return max + 1;
}
