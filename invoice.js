// الفاتورة: أمر الشغل بيتحوّل لفاتورة مرة واحدة، بترقيم متسلسل محفوظ على الجهاز.
// الفاتورة بتاخد صورة كاملة من الأمر (البنود والمقاسات والأمتار وسعر المتر والمصاريف والإجمالي)،
// فلو الأسعار اتغيرت بعد كده الفاتورة القديمة ما بتتحركش.

import { uid, todayISO } from './model.js';
import { sizeTextFor } from './model.js';
import { returnedOfInvoice } from './returns.js';

const r2 = (n) => Math.round(n * 100) / 100;

/** الرقم الجاي: أكبر رقم استخدم قبل كده + ١ — مايتكررش ومايرجعش لورا. */
import { computeTax, isTaxRegistered } from './tax.js';

export function nextInvoiceNumber(invoices = [], counter = 0) {
  const max = invoices.reduce((a, i) => Math.max(a, Number(i.number) || 0), 0);
  return Math.max(max, Number(counter) || 0) + 1;
}

/**
 * رقم مستند متسلسل مضمون إنه مش مأخوذ: بياخد الأعلى بين العدّاد وأرقام المستندات
 * الموجودة، ولو الرقم ده مأخوذ (تاب تاني خده في نفس اللحظة) بيزوّد لحد ما يلاقي فاضي.
 */
export function uniqueDocNumber(rows = [], counter = 0) {
  const used = new Set((rows || []).map((r) => Number(r && r.number)).filter((x) => Number.isFinite(x)));
  let n = nextInvoiceNumber(rows, counter);
  while (used.has(n)) n += 1;
  return n;
}

// بنود الفاتورة المعروضة — المصدر الوحيد اللي الشاشة والحالة بياخدوا منه.
// ورقة تصحيح قديمة (اتعملت قبل v885) مكتوب عليها adjustmentOf ومجموعها مش صفر وملهاش بنود
// مخزّنة: بندها هو الفرق نفسه. من غير القاعدة دي الليبل بيقول «بدون بنود» على ورقة فيها بند.
export function invoiceLinesOf(inv = {}) {
  const lines = Array.isArray(inv.lines) ? inv.lines : [];
  const extras = Array.isArray(inv.extras) ? inv.extras : [];
  const total = Number(inv.total) || 0;
  if (!lines.length && !extras.length && inv.adjustmentOf && Math.abs(total) > 0) {
    return [{ name: 'تصحيح فرق', total, synthesized: true }];
  }
  return [...lines, ...extras];
}

/**
 * حالة الفاتورة — من **الباقي الحالي** بعد المرتجعات، مش من حالة مخزّنة ولا من الإجمالي الأصلي.
 *   الباقي = الصافي − المدفوع · الصافي = الإجمالي − المرتجعات (+ كاش اترد للعميل)
 * صفر ⇒ مدفوعة (أو «مرتجعة بالكامل» لو الصافي صفر والمرتجع = الإجمالي) · سالب ⇒ زيادة دفع · موجب ⇒ عليها باقي.
 * الفاتورة اللي رجعت كلها كانت بتفضل «عليها باقي» لأن الحالة كانت بتتحسب من الإجمالي القديم.
 */
export function invoiceStatus(inv = {}) {
  const raw = Number(inv.total) || 0;
  const hasLines = invoiceLinesOf(inv).length > 0;
  if (!hasLines && !(Math.abs(raw) > 0)) return 'empty';
  if (raw < 0) return 'paid';
  const net = inv.net != null ? Number(inv.net) || 0 : raw;
  const paid = Number(inv.paid) || 0;
  const remaining = inv.remaining != null ? Number(inv.remaining) || 0 : r2(net - paid);
  const returned = Number(inv.returned) || 0;
  if (!(raw > 0) && !(net > 0)) return 'paid';
  if (remaining < -0.01) return 'overpaid';
  if (remaining <= 0.01) {
    if (returned > 0 && net <= 0.01 && returned >= raw - 0.01) return 'returned';
    return 'paid';
  }
  return paid > 0 ? 'partial' : 'unpaid';
}

export const STATUS_LABEL = {
  paid: 'مدفوعة', partial: 'مدفوعة جزئياً', unpaid: 'عليها باقي', empty: 'فاتورة بدون بنود',
  returned: 'مرتجعة بالكامل', overpaid: 'زيادة دفع'
};

/**
 * هل الأمر جاهز يتحوّل لفاتورة؟ بيرجع سبب واضح + مكان الحل.
 * الزرار في الشاشة بيقرأ من هنا، فمفيش زرار صامت: يا بيشتغل، يا بيقول إيه الناقص وفين يتظبط.
 */
export function invoiceReadiness(order = {}) {
  if (!order || !order.id) return { ok: false, why: 'no-order', fix: '#/orders' };
  if (order.invoiceId) return { ok: false, why: 'has-invoice', fix: `#/invoice/${order.invoiceId}` };
  if (!(Number(order.total) > 0)) {
    const priced = Number((((order.pricing || {}))).salePerM2 || 0) > 0 || order.priceLocked === false;
    return { ok: false, why: 'no-total', fix: priced ? '#/order/' + order.id + '/edit' : '#/settings', priced };
  }
  return { ok: true };
}

/** أمر الشغل → فاتورة. بترفض لو الأمر اتحوّل قبل كده. */
export function invoiceFromOrder(order, number, opts = {}) {
  if (!order) throw new Error('مفيش أمر شغل');
  if (order.invoiceId) throw new Error('الأمر ده اتحوّل لفاتورة قبل كده');
  if (!(Number(order.total) > 0)) throw new Error('الأمر من غير إجمالي — احسبه الأول');
  const total = r2(Number(order.total) || 0);
  // مفيش حقل «مدفوع» على الفاتورة خالص (قرار ١٩ ديسمبر): المصدر الوحيد هو مستندات الدفعات،
  // والحساب بيتم في withDocumentedPaid. الحقل المخزّن كان بيفضل صفر والتقارير تقرا رقم غلط.
  const inv = {
    id: uid('inv'),
    number: Number(number),
    orderId: order.id,
    // تاريخ الفاتورة = تاريخ الأمر (مش تاريخ اللحظة): شغل نوفمبر ما يتسجلش في ديسمبر
    date: opts.date || order.date || todayISO(),
    customerId: order.customerId || null,
    customer: { ...(order.customer || {}) },
    // وسم السعر التقديري بيتنقل للفاتورة نفسها — الفاتورة بتفضل تقول إن رقمها تقديري للأبد
    priceEstimate: order.priceEstimate || null,
    // وهل اتعتمد ولا لأ — من غير العلم ده الفاتورة مش قادرة تقول إن سعرها مقترح
    // ولسه ما اعتمدوش. عرض بس: مفيش أي رقم بيتغيّر.
    priceApproved: order.priceApproved === true,
    areaM2: order.areaM2,
    // المقاس من الوحدة نفسها: سطر الأمر ممكن يكون محفوظ بنص مقاس قديم مقلوب
    lines: (order.lines || []).map((l) => ({
      ...l,
      size: sizeTextFor(l.size, (order.units || []).find((u) => u && u.id === l.unitId))
    })),
    extras: (order.extraLines || []).map((e) => ({ ...e })),
    itemsTotal: r2(order.itemsTotal || 0),
    extrasTotal: r2(order.extrasTotal || 0),
    // الخصم بيتنقل للفاتورة زي ما اتحفظ على الأمر
    discount: order.discount || null,
    discountAmount: r2(order.discountAmount || 0),
    total,
    note: opts.note || order.note || '',
    createdAt: new Date().toISOString()
  };
  // الضريبة: على مستوى العميل، وبس لو رقم الورشة الضريبي متسجل.
  // أسعار الورشة **غير شاملة** ض.ق.م: الضريبة بتتضاف فوق الإجمالي،
  // فـ inv.total = taxBase + taxAmount. (taxBase هو اللي قبل الضريبة، مش شاملها.)
  const tax = computeTax({ base: total, customer: opts.customer || order.customer || {}, settings: opts.settings || {} });
  inv.taxBase = tax.base;
  inv.taxApplies = tax.applies;
  inv.taxReason = tax.reason;
  // حالة العميل الضريبية بتتخزن مع الفاتورة عشان النص المطبوع يوصف العميل
  // من بياناته، مش من نص ثابت. عميل مسجل من غير رقم ≠ عميل مش مسجل.
  inv.taxCustomerRegistered = isTaxRegistered(opts.customer || order.customer || {});
  if (tax.applies && tax.amount > 0) {
    inv.taxRate = tax.rate;
    inv.taxAmount = tax.amount;
    inv.taxWorkshopNumber = tax.workshopTaxNumber;
    inv.taxCustomerNumber = tax.customerTaxNumber;
    inv.total = tax.total;
  }
  inv.status = invoiceStatus(inv);
  return inv;
}

/** تسجيل دفعة: بيتسجل مستند دفعة، والمدفوع بيتحسب منه — مفيش رقم مخزّن يتعدّل.
 *  الدالة القديمة addPayment كانت بتكتب paid على الفاتورة، وده اللي خلّى القاعدة
 *  تقول 0 والشاشة تقول 5,000. اتشالت خالص (١٩ ديسمبر). */
/**
 * المدفوع على فاتورة = مجموع مستندات الدفعات المربوطة بيها.
 * مفيش رقم «مدفوع» مخزّن بيتعدّل بإيد: الفاتورة بتعرض اللي المستندات بتقوله.
 */
/** الشيك المرتجع مش فلوس: ما يتحسبش مدفوع ولا ينقص الباقي. */
export const isBouncedPayment = (p) => !!p && String(p.method || '') === 'cheque'
  && String(p.chequeStatus || '') === 'bounced';

/**
 * الشيك اللي لسه ما اتحصّلش (معلّق) مش فلوس في أي شاشة: لا مدفوع على الفاتورة،
 * ولا في إجمالي التحصيل، ولا في التقارير. بيدخل لما يتحصّل بس.
 * الشيك القديم اللي مالهوش حالة بيتعامل «محصّل» (كان داخل البنك فعلًا).
 */
export const isPendingCheque = (p) => !!p && String(p.method || '') === 'cheque'
  && String(p.chequeStatus || '') === 'pending';
/** مش فلوس لسه: معلّق أو مرتجع. */
export const chequeNotCash = (p) => isBouncedPayment(p) || isPendingCheque(p);

export function paidFromDocs(invoiceId, payments = []) {
  if (!invoiceId) return 0;
  return r2(payments
    .filter((p) => p && p.invoiceId === invoiceId && !chequeNotCash(p))
    .reduce((a, p) => a + (Number(p.amount) || 0), 0));
}

/**
 * نسخة من الفاتورة بأرقامها محسوبة من المستندات (paid / returned / net / remaining / status).
 * القاعدة الوحيدة: الباقي = الصافي − المدفوع، والصافي = الإجمالي − المرتجعات.
 * «الإجمالي» بيفضل رقم المستند الأصلي — المرتجع مستند تاني مش تصحيح للفاتورة.
 */
export function withDocumentedPaid(inv = {}, payments = [], returns = []) {
  const paid = paidFromDocs(inv.id, payments);
  const returned = returnedOfInvoice(returns, inv.id);
  const gross = Number(inv.total) || 0;
  // الكاش اللي رجع للعميل من مرتجع بيع: البضاعة رجعت (فالفاتورة بتقل)، بس الفلوس
  // اللي ادّيناهوله بقت عليه تاني. قبل كده الفاتورة كانت بتنقص بالمرتجع كله من غير
  // ما الـ٤٠٠ ترجع تتسجل عليه، فيبقى الباقي ١,٠٠٠ في الفاتورة و١,٤٠٠ في كشف الحساب.
  const cashBack = r2((returns || [])
    .filter((r) => r && r.kind === 'sale' && r.refund === 'cash' && r.invoiceId === inv.id)
    .reduce((a, r) => a + (Number(r.amount) || 0), 0));
  const net = r2(Math.max(0, r2(gross - returned)) + cashBack);
  // الزيادة عن الصافي بتفضل سالبة (رصيد للعميل) — مش بتتصفّر، عشان الفرق ما يختفيش
  const next = { ...inv, paid, returned, net, remaining: r2(net - paid) };
  // فاتورة رجعت كلها (الصافي صفر وفيها إجمالي أصلي) = متسوّية، مش «عليها باقي».
  // وفاتورة من غير بنود أصلاً (إجمالي 0) = مش مدفوعة، لأن مفيش حاجة اتدفعت.
  next.status = invoiceStatus(next);
  return next;
}

/**
 * أرقام الفاتورة المعروضة (شاشة + ورق) من مكان واحد:
 * الإجمالي − المرتجعات = الصافي، وكاش المرتجع سطر مستقل (+) بيتحسب في الباقي.
 * الباقي من withDocumentedPaid — مش من رقم مخزّن على الفاتورة.
 */
export function invoiceMoneyLines(inv = {}, returns = [], payments = []) {
  const doc = withDocumentedPaid(inv, payments, returns) || {};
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
    // المدفوع اللي بيتعرض في عمود الجمع: بعد ما كاش المرتجع رجع للعميل.
    // الكاش نفسه بيبان سطر كلام تحته، مش سطر في العمود — وإلا العمود يتجمع مرتين.
    paidNet: r2(r2(doc.paid) - cashBack),
    remaining: r2(doc.remaining)
  };
}

/** كشف حساب العميل: أوامره وفواتيره وإجمالي اللي عليه. */
/**
 * المرآة الوحيدة المسموح بيها لـ invoice.paid: مجموع مستندات الدفع المرتبطة بالفاتورة.
 * أي كتابة على «مدفوع» لازم تعدي من هنا، عشان الرقم ما يختلفش عن كشف الحساب والخزنة.
 */
export function applyDocumentedPaid(inv = {}, payments = [], returns = []) {
  return withDocumentedPaid(inv, payments, returns);
}

/** حساب العميل: المدفوع بيتحسب من مستندات الدفعات، مش من رقم مخزّن على الفاتورة. */
export function customerAccount(customerId, orders = [], invoices = [], customerOpening = 0, payments = []) {
  const myOrders = orders.filter((o) => o.customerId === customerId);
  const myInvoices = liveInvoices(invoices)
    .filter((i) => i.customerId === customerId)
    .map((i) => withDocumentedPaid(i, payments))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || a.number - b.number);
  const billed = r2(myInvoices.reduce((a, i) => a + (Number(i.total) || 0), 0));
  const paid = r2(myInvoices.reduce((a, i) => a + (Number(i.paid) || 0), 0));
  const opening = r2(Number(customerOpening || 0) || 0);
  return {
    orders: myOrders.sort((a, b) => String(b.date).localeCompare(String(a.date))),
    invoices: myInvoices,
    billed, paid, opening,
    outstanding: r2(billed - paid + opening),
    uninvoiced: myOrders.filter((o) => !o.invoiceId)
  };
}

/** الفاتورة الملغاة بتفضل في السجل برقمها، بس مالهاش وجود في أي رقم أو تقرير. */
export const isLiveInvoice = (inv) => !!inv && inv.voided !== true;

/** فلتر واحد لكل مكان بيجمع فواتير: الملغاة بتخرج، واللي فاضل هو اللي بيتحسب. */
export const liveInvoices = (list = []) => (Array.isArray(list) ? list.filter(isLiveInvoice) : []);

/** ملخص كل الفواتير: للتقارير وللترقيم. */
export function invoicesSummary(invoices = []) {
  // الملغاة مش جزء من الملخص: لا عدد ولا مبالغ.
  const sorted = [...liveInvoices(invoices)].sort((a, b) => b.number - a.number);
  return {
    count: sorted.length,
    billed: r2(sorted.reduce((a, i) => a + (Number(i.total) || 0), 0)),
    paid: r2(sorted.reduce((a, i) => a + (Number(i.paid) || 0), 0)),
    outstanding: r2(sorted.reduce((a, i) => a + (Number(i.remaining) || 0), 0)),
    invoices: sorted
  };
}

/**
 * هل ينفع تلغي الفاتورة؟ الشرط واحد ومكتوب في مكان واحد، عشان الزر مايبقاش شغال
 * والنقر يضيع في صمت.
 * الفلوس اتحركت فعلًا لو عليها دفعة (حتى شيك لسه ما اتحصّلش) أو عليها مرتجع بيع.
 * بيرجّع { blocked, kind, paid, paidCash, pendingCheques, returned } ورسالة الحالة
 * بتتكتب من الشاشة بنفس الأرقام اللي قدام المستخدم.
 */
export function voidBlockOf(inv = {}, payments = [], returns = []) {
  const id = inv.id;
  const pays = (payments || []).filter((p) => p && p.invoiceId === id);
  const paid = r2(pays.reduce((a, p) => a + (Number(p.amount) || 0), 0));
  const isPendingCheque = (p) => String(p.method || '') === 'cheque' && String(p.chequeStatus || '') === 'pending';
  const pendingCheques = r2(pays.filter(isPendingCheque).reduce((a, p) => a + (Number(p.amount) || 0), 0));
  const paidCash = r2(paid - pendingCheques);
  const rets = (returns || []).filter((r) => r && r.kind === 'sale' && r.invoiceId === id);
  const returned = r2(rets.reduce((a, r) => a + (Number(r.amount) || 0), 0));
  let kind = '';
  if (paid > 0) kind = pendingCheques > 0 && paidCash > 0 ? 'paidAndCheque' : (pendingCheques > 0 ? 'cheque' : 'paid');
  else if (returned > 0) kind = 'return';
  return { blocked: kind !== '', kind, paid, paidCash, pendingCheques, returned };
}
