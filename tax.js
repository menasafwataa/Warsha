// الضريبة (القيمة المضافة): على مستوى العميل، مش مفتاح عام.
//
// قواعد:
// ١) العميل له مفتاح «مسجل في القيمة المضافة» (افتراضي مقفول) وخانة رقم ضريبي اختيارية.
// ٢) لو رقم الورشة الضريبي مش متسجل، الفاتورة تطلع من غير سطر ضريبة حتى لو العميل مسجل،
//    ومعاها تنبيه إن الإعداد ناقص.
// ٣) الأسعار غير شاملة: الضريبة بتتضاف فوق الإجمالي، والإجمالي اللي بيدخل الحسابات = الأساس + الضريبة،
//    والضريبة سطر منفصل في التقارير (مش دخل).
// ٤) المرتجع بيرجع القيمة قبل الضريبة، والضريبة بتتعدّل بالنسبة — ولو الفاتورة الأصلية
//    مفيهاش ضريبة، مفيش ضريبة على المرتجع.

export const DEFAULT_TAX_RATE = 14;

export function taxRate(settings = {}) {
  const r = Number(((settings || {}).tax || {}).rate);
  return Number.isFinite(r) && r >= 0 ? r : DEFAULT_TAX_RATE;
}

export function workshopTaxNumber(settings = {}) {
  return String(((settings || {}).tax || {}).number || '').trim();
}

export function customerTaxNumber(customer = {}) {
  return String((customer || {}).taxNumber || (customer || {}).taxId || '').trim();
}

export function isTaxRegistered(customer = {}) {
  const v = (customer || {}).taxRegistered;
  return v === true || v === 1 || v === '1' || v === 'true' || v === 'on';
}

/**
 * هل الضريبة بتنطبق؟ بيرجّع { applies, reason }
 * reason: 'customer-not-registered' | 'no-workshop-number' | 'zero-rate' | ''
 */
export function taxApplies(opts = {}) {
  const customer = opts.customer || {};
  const settings = opts.settings || {};
  if (!isTaxRegistered(customer)) return { applies: false, reason: 'customer-not-registered' };
  if (!workshopTaxNumber(settings)) return { applies: false, reason: 'no-workshop-number' };
  if (!(taxRate(settings) > 0)) return { applies: false, reason: 'zero-rate' };
  return { applies: true, reason: '' };
}

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * حساب الضريبة على مبلغ قبل الضريبة.
 * بيرجّع { base, rate, amount, total, applies, reason, customerTaxNumber }
 */
export function computeTax(opts = {}) {
  const base = r2(opts.base);
  const customer = opts.customer || {};
  const settings = opts.settings || {};
  const check = taxApplies({ customer, settings });
  const rate = check.applies ? taxRate(settings) : 0;
  const amount = rate > 0 ? r2(base * rate / 100) : 0;
  return {
    base,
    rate,
    amount,
    total: r2(base + amount),
    applies: check.applies,
    reason: check.reason,
    customerTaxNumber: customerTaxNumber(customer),
    workshopTaxNumber: workshopTaxNumber(settings)
  };
}

/** ضريبة الفاتورة محفوظة على الفاتورة نفسها (لو اتحسبت وقت الإصدار). */
export function invoiceTax(invoice = {}) {
  const amount = Number(invoice.taxAmount);
  if (!Number.isFinite(amount) || amount <= 0) return { amount: 0, rate: 0, applied: false };
  return { amount: r2(amount), rate: Number(invoice.taxRate) || 0, applied: true };
}

/**
 * ضريبة المرتجع: بنسبة المرتجع من الفاتورة، وفقط لو الفاتورة الأصلية عليها ضريبة.
 * returnedBase = قيمة البضاعة الراجعة قبل الضريبة.
 */
export function returnTax(invoice = {}, returnedBase = 0, opts = {}) {
  const inv = invoiceTax(invoice);
  // الوعاء اللي بنحسب عليه النسبة هو القيمة قبل الضريبة: إجمالي الفاتورة ناقص ضريبتها
  const gross = Number(invoice.total) > 0 ? Number(invoice.total) : 0;
  const base = gross > 0 ? gross - inv.amount : Number(invoice.base) || 0;
  if (!inv.applied || !(base > 0)) return { amount: 0, rate: inv.rate, applied: false };
  const ratio = Math.min(1, Math.max(0, (Number(returnedBase) || 0) / base));
  return { amount: r2(inv.amount * ratio), rate: inv.rate, applied: true };
}

/** تقرير الضريبة: بيجمع الضريبة لوحدها (مش دخل) + الوعاء الخاضع. */
export function taxReport(invoices = []) {
  let taxTotal = 0;
  let taxableBase = 0;
  let count = 0;
  for (const inv of invoices || []) {
    const tax = invoiceTax(inv);
    if (!tax.applied) continue;
    taxTotal += tax.amount;
    taxableBase += (Number(inv.total) || 0) - tax.amount;
    count += 1;
  }
  return { taxTotal: r2(taxTotal), taxableBase: r2(taxableBase), count };
}

/** A sales return records the gross credit. Allocate the original invoice VAT in cents. */
export function grossReturnTax(invoice = {}, value, earlier = []) {
  const pennies = n => Math.round(Number(n) * 100);
  const gross = pennies(invoice.total), amount = pennies(value);
  const tax = invoiceTax(invoice);
  const taxCents = pennies(tax.amount);
  const mine = earlier.filter(r => r.kind === 'sale' && r.invoiceId === invoice.id);
  const returned = mine.reduce((n,r)=>n+(pennies(r.amount)||0),0);
  const alreadyTax = mine.reduce((n,r)=>n+(pennies(r.taxAmount)||0),0);
  if (!Number.isSafeInteger(gross) || !Number.isSafeInteger(amount) || amount<=0 || amount>gross-returned) return null;
  const proportional = (n) => Number((BigInt(n)*BigInt(taxCents)+BigInt(Math.floor(gross/2)))/BigInt(gross));
  const expected = tax.applied ? proportional(returned) : 0;
  // Old records may carry the wrong VAT. Do not quietly rewrite them or offset a bad tax credit.
  if (alreadyTax!==expected || taxCents>gross) return { legacyMismatch:true };
  const due = tax.applied ? Math.min(amount,Math.max(0,proportional(returned+amount)-alreadyTax)) : 0;
  return { gross:amount/100, base:(amount-due)/100, amount:due/100, rate:tax.rate, applied:tax.applied };
}
