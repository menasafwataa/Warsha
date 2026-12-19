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

/**
 * فاتورة شراء زجاج: بنود زجاج بالمساحة وسعر المتر المربع.
 * مش بتلمس مخزون القطاعات — الزجاج بيتشرى بالمتر وبيدخل الشغل مباشرة،
 * فمفيش توريد أعواد هنا. اللي بيتأثر: رصيد المورد، والخزنة لو نقدي.
 */
export function glassPurchaseRecord({ supplierId, number, supplierInvoiceNo, date, glassLines, terms, note } = {}) {
  const rows = (glassLines || []).map((l) => {
    const buyM2 = r2(Number(l.buyM2 != null ? l.buyM2 : l.areaM2) || 0);
    const price = l.pricePerM2 == null || l.pricePerM2 === '' ? null : r2(Number(l.pricePerM2));
    return {
      glassId: l.glassId || null,
      glassName: String(l.glassName || ''),
      pieces: Number(l.pieces) || 0,
      areaM2: r2(Number(l.areaM2) || 0),
      buyM2,
      pricePerM2: price,
      amount: price != null ? r2(buyM2 * price) : null
    };
  }).filter((l) => l.buyM2 > 0 || l.pieces > 0);
  const known = rows.length > 0 && rows.every((l) => l.amount != null);
  return {
    id: uid('pinv'),
    kind: 'glass',
    supplierId: supplierId || null,
    number: number || null,
    supplierInvoiceNo: supplierInvoiceNo || '',
    date: date || new Date().toISOString().slice(0, 10),
    // مفيش بنود قطاعات: الزجاج مش بيتحول لتوريد أعواد
    lines: [],
    glassLines: rows,
    bars: 0,
    kg: 0,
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
/**
 * المبلغ اللي بيتعرض على الفاتورة، ومجموع العملة — من نفس المكان.
 * القاعدة: كل فاتورة بعملتها هي، والمبلغ اللي المستخدم كتبه (amountIn) هو المعروض،
 * وسطر التحويل ما يظهرش غير لما يكون فيه تحويل حقيقي بسعر أكبر من صفر.
 * (لما الشاشة والإجمالي يقرأوا من دالتين مختلفتين، بيتعارضوا — وده اللي مينا شافه.)
 */
export function invoiceAmountView(inv = {}, fallbackCode = 'EGP') {
  const code = String((inv && inv.currency) || '').trim() || fallbackCode;
  const hasEntered = inv && inv.amountIn != null;
  const amount = hasEntered ? Number(inv.amountIn) : (inv && inv.amount != null ? Number(inv.amount) : null);
  const rate = Number(inv && inv.fx && inv.fx.rate) || 0;
  const base = inv && inv.amount != null ? Number(inv.amount) : null;
  return {
    code,
    amount: Number.isFinite(amount) ? amount : null,
    base: Number.isFinite(base) ? base : null,
    rate,
    // تحويل حقيقي = المستند بعملة تانية عن عملة العرض وفيه سعر أكبر من صفر
    converted: hasEntered && rate > 0 && code !== fallbackCode
  };
}

export function purchasesSummary(invoices = [], { fallbackCode = 'EGP' } = {}) {
  const sorted = [...invoices].sort((a, b) => String(b.date).localeCompare(String(a.date)) || (b.number || 0) - (a.number || 0));
  const known = sorted.filter((i) => i.amount != null);
  // إجماليات لكل عملة لوحدها: جمع جنيه ويورو في رقم واحد رقم غلط،
  // حتى لو المعادل محسوب. الرقم الواحد بيطلع بس لما العملة تبقى واحدة.
  const byCode = new Map();
  for (const i of known) {
    // نفس الدالة اللي الشاشة بتعرض بيها السطر — مفيش رقمين لسطر واحد
    const view = invoiceAmountView(i, fallbackCode);
    const code = view.code;
    const row = byCode.get(code) || { code, total: 0, count: 0 };
    row.total = r2(row.total + (Number(view.amount) || 0));
    row.count += 1;
    byCode.set(code, row);
  }
  const byCurrency = [...byCode.values()].sort((a, b) => b.total - a.total);
  const allKnown = known.length === sorted.length;
  const single = byCurrency.length <= 1;
  return {
    count: sorted.length,
    total: allKnown && single ? (byCurrency[0] ? byCurrency[0].total : 0) : null,
    mixed: !single,
    byCurrency,
    bars: sorted.reduce((a, i) => a + (i.bars || 0), 0),
    invoices: sorted
  };
}

/** رقم الفاتورة الجاي. */
export function nextPurchaseNumber(invoices = []) {
  const max = invoices.reduce((m, i) => Math.max(m, Number(i.number) || 0), 0);
  return max + 1;
}

/**
 * التوريد اللي اتسجل من شاشة المخزون من غير فاتورة شراء: الفلوس بتتحسب على المورد
 * (حركة مشتريات) لكن الفاتورة نفسها مش موجودة في «فواتير الشراء»، فالمشتريات أقل من
 * الحقيقة. الدالة دي بتقول إيه اللي محتاج فاتورة، وبتعملها.
 */
export function orphanDeliveries({ deliveries = [], purchases = [] } = {}) {
  const linked = new Set((purchases || []).map((p) => p && p.deliveryId).filter(Boolean));
  const byId = new Set((purchases || []).map((p) => p && p.id).filter(Boolean));
  return (deliveries || []).filter((d) => {
    if (!d || d.purchaseId && byId.has(d.purchaseId)) return false;
    if (linked.has(d.id)) return false;
    // مرتجع الدهان مالوش فلوس — مش فاتورة شراء
    if (d.source === 'painting') return false;
    if (!(Number(d.bars) > 0)) return false;
    return true;
  });
}

export function planDeliveryPurchaseMigration({ deliveries = [], purchases = [] } = {}) {
  const orphans = orphanDeliveries({ deliveries, purchases });
  const priced = orphans.filter((d) => Number(d.amount) > 0);
  return {
    count: priced.length,
    total: r2(priced.reduce((a, d) => a + (Number(d.amount) || 0), 0)),
    bars: priced.reduce((a, d) => a + (Number(d.bars) || 0), 0),
    deliveries: priced
  };
}

/** بينشئ فاتورة شراء لكل توريد مالوش فاتورة، وبيربطهم ببعض. */
export function applyDeliveryPurchaseMigration({ deliveries = [], purchases = [] } = {}, { workshopId = '', currency = '' } = {}) {
  const plan = planDeliveryPurchaseMigration({ deliveries, purchases });
  const created = [];
  const updated = [];
  let number = nextPurchaseNumber(purchases);
  for (const d of plan.deliveries) {
    const inv = purchaseInvoiceRecord({
      supplierId: d.supplierId || null,
      number,
      supplierInvoiceNo: d.invoiceNo || '',
      date: d.date,
      terms: d.terms || 'credit',
      note: 'توريد مخزون (ترحيل)',
      lines: [{
        profileSystem: d.profileSystem, role: d.role, color: d.color, bars: d.bars,
        barLengthMm: d.barLengthMm, totalKg: d.totalKg, pricePerKg: d.pricePerKg, pricePerBar: d.pricePerBar
      }]
    });
    inv.source = 'delivery';
    inv.deliveryId = d.id;
    if (workshopId) inv.workshopId = workshopId;
    if (currency) inv.currency = currency;
    created.push(inv);
    updated.push({ ...d, purchaseId: inv.id });
    number += 1;
  }
  return { created, updated, count: created.length, total: plan.total };
}

/**
 * حركات الموردين القديمة من نوع «مشتريات» اللي اتسجلت على كشف الحساب من غير فاتورة شراء.
 *
 * قبل ما التوريد يبقى بيعمل فاتورة شراء، الشاشة كانت بتسجل حركة «مشتريات» على المورد بس.
 * النتيجة: كشف الحساب بيوري ٢٦٩٠٠ مشتريات، وشاشة فواتير الشراء فاضية — يعني الفلوس ظاهرة
 * والمستند غايب. الحركة اللي اتولّدت من توريد أو من فاتورة ليها `purchaseId`، فالناقص هو اللي
 * من غير `purchaseId` ومن غير فاتورة بتشاور عليه.
 */
export function orphanSupplierPurchases({ supplierMoves = [], purchases = [] } = {}) {
  const linkedMoves = new Set((purchases || []).map((p) => p && p.moveId).filter(Boolean));
  const byId = new Set((purchases || []).map((p) => p && p.id).filter(Boolean));
  return (supplierMoves || []).filter((m) => {
    if (!m || m.kind !== 'purchase') return false;
    if (!(Number(m.amount) > 0)) return false;
    // الحركة مربوطة بفاتورة موجودة: مفيش حاجة تتعمل
    if (m.purchaseId && byId.has(m.purchaseId)) return false;
    // فاتورة بتشاور على الحركة دي (من تشغيل سابق): مفيش تكرار
    if (linkedMoves.has(m.id)) return false;
    return true;
  });
}

export function planSupplierMoveMigration({ supplierMoves = [], purchases = [] } = {}) {
  const moves = orphanSupplierPurchases({ supplierMoves, purchases });
  return {
    count: moves.length,
    total: r2(moves.reduce((a, m) => a + (Number(m.amount) || 0), 0)),
    moves
  };
}

/** بينشئ فاتورة شراء لكل حركة قديمة، وبيربط الحركة بالفاتورة. التشغيل التاني بيلاقي صفر. */
export function applySupplierMoveMigration({ supplierMoves = [], purchases = [] } = {}, { workshopId = '', currency = '' } = {}) {
  const plan = planSupplierMoveMigration({ supplierMoves, purchases });
  const created = [];
  const updated = [];
  let number = nextPurchaseNumber(purchases);
  for (const m of plan.moves) {
    const inv = {
      id: uid('pinv'),
      supplierId: m.supplierId || null,
      number,
      supplierInvoiceNo: m.invoiceNo || '',
      date: m.date || new Date().toISOString().slice(0, 10),
      // الحركة القديمة مالهاش سطور مخزون — المبلغ هو المستند، والسطور بتفضل فاضية عن قصد
      // عشان ما نخترعش أعواد ما حدش سجّلها.
      lines: [],
      bars: 0,
      kg: 0,
      amount: r2(m.amount),
      missingPrices: 0,
      terms: m.terms || 'credit',
      note: 'حركة مورد قديمة (ترحيل) — الفلوس كانت متسجلة من غير فاتورة',
      source: 'supplier-move',
      moveId: m.id,
      savedAt: new Date().toISOString()
    };
    if (workshopId) inv.workshopId = workshopId;
    if (currency || m.currency) inv.currency = m.currency || currency;
    created.push(inv);
    updated.push({ ...m, purchaseId: inv.id });
    number += 1;
  }
  return { created, updated, count: created.length, total: plan.total };
}
