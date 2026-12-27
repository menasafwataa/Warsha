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
export function purchaseInvoiceRecord({ supplierId, number, supplierInvoiceNo, date, lines, terms, note, taxRate, taxAmount } = {}) {
  const rows = (lines || []).map(purchaseLine).filter((l) => l.bars > 0);
  const known = rows.every((l) => l.amount != null);
  return {
    id: uid('pinv'),
    supplierId: supplierId || null,
    number: number || null,
    supplierInvoiceNo: supplierInvoiceNo || '',
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    lines: rows,
    bars: rows.reduce((a, l) => a + l.bars, 0),
    kg: r2(rows.reduce((a, l) => a + (l.totalKg || 0), 0)),
    amount: known ? r2(rows.reduce((a, l) => a + l.amount, 0)) : null,
    missingPrices: rows.filter((l) => l.amount == null).length,
    terms: terms || 'credit',
    note: note || '',
    // ضريبة المدخلات: اختيارية، افتراضي صفر. صفر معناها «مش مسجلة» — والتقرير
    // بيقدّرها ويقول إنها تقديرية، مش بيخترع رقم على إنه حقيقي.
    taxRate: Number(taxRate) > 0 ? Number(taxRate) : 0,
    taxAmount: Math.abs(Number(taxAmount) || 0) > 0 ? r2(Number(taxAmount)) : 0,
    savedAt: new Date().toISOString()
  };
}

/**
 * فاتورة شراء زجاج: بنود زجاج بالمساحة وسعر المتر المربع.
 * مش بتلمس مخزون القطاعات — الزجاج بيتشرى بالمتر وبيدخل الشغل مباشرة،
 * فمفيش توريد أعواد هنا. اللي بيتأثر: رصيد المورد، والخزنة لو نقدي.
 */
export function glassPurchaseRecord({ supplierId, number, supplierInvoiceNo, date, glassLines, terms, note, taxRate, taxAmount } = {}) {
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
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    // مفيش بنود قطاعات: الزجاج مش بيتحول لتوريد أعواد
    lines: [],
    glassLines: rows,
    bars: 0,
    kg: 0,
    amount: known ? r2(rows.reduce((a, l) => a + l.amount, 0)) : null,
    missingPrices: rows.filter((l) => l.amount == null).length,
    terms: terms || 'credit',
    note: note || '',
    taxRate: Number(taxRate) > 0 ? Number(taxRate) : 0,
    taxAmount: Math.abs(Number(taxAmount) || 0) > 0 ? r2(Number(taxAmount)) : 0,
    savedAt: new Date().toISOString()
  };
}

/** إجمالي فاتورة الشراء اللي بيتحرك على المورد والخزنة = قيمة البضاعة + ضريبتها. */
export function purchaseTotalOf(inv = {}) {
  const goods = Number(inv.amount);
  const tax = Number(inv.taxAmount) || 0;
  if (!Number.isFinite(goods)) return null;
  return r2(goods + tax);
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

/**
 * توريدات فاتورة الشراء للمخزون: اللي الطلبية استلمته قبل كده **مايتورّدش تاني**.
 * العيب: فاتورة مربوطة بطلبية كانت بتعمل توريد كامل فوق استلام الطلبية، فالكمية
 * وقيمة المخزون بيتضاعفوا (مقاس على v1113: 10 أعواد من الطلبية + 10 من الفاتورة).
 * المتبقي بس (لو الفاتورة أكتر من المستلم) هو اللي بيتورّد.
 */
export function invoiceDeliveries(inv, { po = null, deliveries = [], makeDelivery } = {}) {
  const list = deliveriesOfPurchase(inv, { makeDelivery });
  if (!po) return list;
  const rec = new Map();
  for (const d of deliveries || []) {
    if (!d || String(d.poId || '') !== String(po.id || '')) continue;
    const k = String(d.poLineKey || `${d.profileSystem || ''}|${d.role || 'frame'}|${String(d.color || '').trim()}`);
    rec.set(k, Math.round(((rec.get(k) || 0) + (Number(d.bars) || 0)) * 100) / 100);
  }
  if (!rec.size) return list;
  const out = [];
  for (const d of list) {
    const k = String(d.poLineKey || `${d.profileSystem || ''}|${d.role || 'frame'}|${String(d.color || '').trim()}`);
    const already = rec.get(k) || 0;
    if (!(already > 0)) { out.push(d); continue; }
    const bars = Math.round(Math.max(0, (Number(d.bars) || 0) - already) * 100) / 100;
    rec.set(k, Math.round(Math.max(0, already - (Number(d.bars) || 0)) * 100) / 100);
    if (bars > 0) out.push({ ...d, bars });
  }
  return out;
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

/**
 * المشتريات من نفس مصدر شاشة المورد: فواتير الشراء + حركات المورد اللي ملهاش فاتورة.
 * قبل كده الشاشة كانت بتعد الفواتير بس، فمورد اتعامل معاه بـ٢,٥٠٠ ودفع ١,٠٠٠ كان
 * بيطلع «مشتريات ٠» في شاشة المشتريات و«٢,٥٠٠» في كشفه — رقمين لنفس الحقيقة.
 * الحركة اللي ملهاش فاتورة بتتحسب، وبتتقال صريح (orphanCount) بدل ما تختفي.
 */
export function purchaseLedger(invoices = [], moves = [], { fallbackCode = 'EGP' } = {}) {
  const summary = purchasesSummary(invoices, { fallbackCode });
  const ids = new Set((invoices || []).map((i) => i && i.id).filter(Boolean));
  // الحركة المربوطة بأي شكل (purchaseId / invoiceId / sourcePurchaseId) مش «بدون فاتورة»
  const linked = (m) => [m.purchaseId, m.invoiceId, m.sourcePurchaseId].some((x) => x && ids.has(String(x)));
  const orphan = (moves || []).filter((m) => m && m.kind === 'purchase' && !linked(m));
  const byCode = new Map(summary.byCurrency.map((c) => [c.code, { ...c }]));
  // القاعدة (٢٥ ديسمبر): الإجمالي = فواتير الشراء الحقيقية بس.
  // الحركة اللي مالهاش فاتورة بتتعرض في سطر تحذير لوحدها (orphanTotal)، ومش بتتضاف —
  // أي ربط بالتشابه ممكن يربط غلط، والرقم الغلط مش باين.
  let orphanTotal = 0;
  for (const m of orphan) {
    const code = String(m.currency || fallbackCode);
    if (code === fallbackCode || !m.currency) orphanTotal = r2(orphanTotal + (Number(m.amount) || 0));
  }
  const list = [...byCode.values()].sort((a, b) => b.total - a.total);
  const single = list.length <= 1;
  return {
    ...summary,
    byCurrency: list,
    total: single ? (list[0] ? list[0].total : 0) : null,
    orphanCount: orphan.length,
    orphanTotal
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
    // فاتورة قديمة اتعملت بالإيد (من غير deliveryId) لنفس المورد واليوم والمبلغ:
    // المستند موجود أصلًا، فمفيش داعي لفاتورة تانية.
    if (Number(d.amount) > 0 && (purchases || []).some((p) => p
      && sameText(p.supplierId, d.supplierId)
      && sameDay(p.date, d.date)
      && sameMoney(p.amount, d.amount)
      && sameCur(p.currency, d.currency))) return false;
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
const sameMoney = (a, b) => Math.abs((Number(a) || 0) - (Number(b) || 0)) < 0.01;
const sameText = (a, b) => String(a == null ? '' : a) === String(b == null ? '' : b);
/** نفس اليوم: بعض المستندات بتخزّن التاريخ مع الوقت («2026-11-05T00:00:00.000Z») وبعضها يوم بس. */
const sameDay = (a, b) => String(a == null ? '' : a).slice(0, 10) === String(b == null ? '' : b).slice(0, 10);
/** نفس العملة: الفاتورة اللي اتكتبت قبل وجود حقل العملة مالهاش `currency` خالص،
 *  والحركة اللي جاية من شاشة الموردين مكتوب عليها «EGP». المقارنة الحرفية كانت بتقول
 *  «مش نفس المستند» فالترحيل يعمل فاتورة تانية — ده سبب مضاعفة المشتريات
 *  (١٢ فاتورة ← ٢٣، والإجمالي ١٠٨٫٨٠٠ ← ٢١٩٫٦٠٠). الفراغ = العملة الأساسية. */
const sameCur = (a, b) => {
  const x = String(a == null ? '' : a).trim();
  const y = String(b == null ? '' : b).trim();
  return !x || !y || x === y;
};

/** هل الحركة دي ليها فاتورة شراء أصلًا؟ الربط المباشر مش دايماً موجود:
 *  الفواتير اللي جاية من التوريد (`source: 'delivery'`) مربوطة بـ deliveryId،
 *  والحركة اللي جاية منها مالهاش purchaseId — فالمطابقة كانت بتفشل والترحيل
 *  بيعمل فاتورة تانية لنفس الحركة. النتيجة: المشتريات اتضاعفت (١٠٨٫٨٠٠ ← ٢١٩٫٦٠٠)
 *  والزر مكتوب عليه إنه «بيصلّح». المطابقة دلوقتي بالربط المباشر أو بالمحتوى:
 *  نفس المورد + نفس التاريخ + نفس المبلغ + نفس العملة. */
export function moveCoveredByPurchase(m = {}, purchases = []) {
  return (purchases || []).some((p) => {
    if (!p) return false;
    if (m.purchaseId && p.id === m.purchaseId) return true;
    if (p.moveId && p.moveId === m.id) return true;
    if (p.sourcePurchaseId && p.sourcePurchaseId === m.id) return true;
    if (!sameText(p.supplierId, m.supplierId)) return false;
    if (!sameDay(p.date, m.date)) return false;
    if (!sameMoney(p.amount, m.amount)) return false;
    if (!sameCur(p.currency, m.currency)) return false;
    // نفس المبلغ والتاريخ والمورد مرتين = حركتين مختلفين فعلًا؛ من غير رقم فاتورة
    // بنعتبرهم واحد إلا لو الفاتورة بتقول رقم مورد مختلف وموجود في الحركة.
    const a = String(p.supplierInvoiceNo || '').trim();
    const b = String(m.invoiceNo || '').trim();
    if (a && b && a !== b) return false;
    return true;
  });
}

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
    // فيه فاتورة بنفس المورد والمبلغ والتاريخ (توريد أو ترحيل سابق): متعملش نسخة تانية
    if (moveCoveredByPurchase(m, purchases)) return false;
    return true;
  });
}

/** خروج الخزنة الناقص في المستندات القديمة: فاتورة شراء نقدية اتعملت قبل إصلاح v593،
 *  فمفيش حركة دفع مربوطة بيها. الإصلاح بيمنع الغلط في الجديد بس، فالقديم محتاج تصحيح
 *  صريح بأرقامه قبل/بعد — مش تعديل صامت على أرشيف المستخدم. */
export function orphanCashPurchaseMoves({ purchases = [], supplierMoves = [] } = {}) {
  const covered = (p) => (supplierMoves || []).some((m) => {
    if (!m || m.kind !== 'payment') return false;
    if (m.sourcePurchaseId && m.sourcePurchaseId === p.id) return true;
    return sameText(m.supplierId, p.supplierId || '')
      && sameDay(m.date, p.date)
      && sameMoney(m.amount, p.amountIn != null ? p.amountIn : p.amount)
      && sameCur(m.currency, p.currency || '');
  });
  return (purchases || []).filter((p) => p && p.terms === 'cash' && Number(p.amount) > 0 && !covered(p));
}

export function planCashMoveRepair(docs = {}) {
  const rows = orphanCashPurchaseMoves(docs);
  return {
    count: rows.length,
    total: r2(rows.reduce((a, p) => a + (Number(p.amount) || 0), 0)),
    rows
  };
}

export function applyCashMoveRepair(docs = {}, { workshopId = '' } = {}) {
  const plan = planCashMoveRepair(docs);
  const created = plan.rows.map((p, i) => ({
    id: `mv-${Date.now().toString(36)}c${i}`,
    kind: 'payment',
    supplierId: p.supplierId || '',
    date: p.date,
    amount: p.amountIn != null ? p.amountIn : p.amount,
    currency: p.currency || '',
    note: `فاتورة شراء ${p.number || ''}`,
    workshopId,
    sourcePurchaseId: p.id,
    repaired: true
  }));
  return { created, count: created.length, total: plan.total };
}

/** الفواتير اللي اتضاعفت فعلًا على جهاز استخدم زر «اعمل الفواتير» قبل إصلاح v593:
 *  الترحيل عمل فاتورة لحركة كان ليها فاتورة شراء أصلًا. بنشيل **نسخة الترحيل** بس
 *  (`source: 'supplier-move'`)، وما بنلمسش الفاتورة الأصلية ولا المخزون: فاتورة
 *  الترحيل سطورها فاضية وأعوادها صفر، فمسحها مش بيحرّك عود واحد. */
export function duplicatePurchaseRepairPlan({ purchases = [] } = {}) {
  const list = (purchases || []).filter(Boolean);
  const rows = [];
  const taken = new Set();
  for (const p of list) {
    if (p.source !== 'supplier-move') continue;
    const twin = list.find((o) => o.id !== p.id
      && o.source !== 'supplier-move'
      && !taken.has(o.id)
      && sameText(o.supplierId, p.supplierId)
      && sameDay(o.date, p.date)
      && sameMoney(o.amount, p.amount)
      && sameCur(o.currency, p.currency));
    if (twin) { rows.push({ remove: p, keep: twin }); taken.add(twin.id); }
  }
  return {
    rows,
    count: rows.length,
    total: r2(rows.reduce((a, r) => a + (Number(r.remove.amount) || 0), 0)),
    keepTotal: r2(rows.reduce((a, r) => a + (Number(r.keep.amount) || 0), 0))
  };
}

/** بيرجّع الفواتير اللي تتشال، والقايمة اللي تفضل — التنفيذ (db.del) عند الشاشة. */
export function applyDuplicatePurchaseRepair(plan = { rows: [] }, purchases = []) {
  const removeIds = new Set((plan.rows || []).map((r) => r.remove && r.remove.id).filter(Boolean));
  return {
    removed: (purchases || []).filter((p) => p && removeIds.has(p.id)),
    kept: (purchases || []).filter((p) => p && !removeIds.has(p.id)),
    count: removeIds.size,
    total: r2((plan.rows || []).reduce((a, r) => a + (Number(r.remove && r.remove.amount) || 0), 0))
  };
}

export function planSupplierMoveMigration({ supplierMoves = [], purchases = [] } = {}) {
  const moves = orphanSupplierPurchases({ supplierMoves, purchases });
  const all = (supplierMoves || []).filter((m) => m && m.kind === 'purchase' && Number(m.amount) > 0);
  return {
    count: moves.length,
    total: r2(moves.reduce((a, m) => a + (Number(m.amount) || 0), 0)),
    // عدد الحركات كلها واللي عندها فاتورة أصلًا — الرسالة لازم تقول الحقيقة
    // بدل «هيتعمل ١١ فاتورة» وهي أصلًا موجودة.
    totalMoves: all.length,
    covered: all.length - moves.length,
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
      date: m.date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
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
