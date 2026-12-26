import { purchaseTotalOf } from './purchases.js';
/** سبب المرتجع للعرض: القيمة المخزَّنة ممكن تكون من نسخة قديمة بالإنجليزي.
 *  لو مطابقة للّيبل المولّد بنعرضها عربي — المستخدم مش مسؤول عن بيانات قديمة. */
export function reasonShown(reason) {
  const s = String(reason == null ? '' : reason).trim();
  if (!s) return '';
  if (/^bars back to stock/i.test(s)) return 'رجع للمخزون';
  return s;
}

// المرتجعات: مستند كامل بيأثر على فلوس العميل/المورد وعلى المخزون — مش حركة على الورق بس.
//
//   مرتجع بيع  : بيرجّع جزء أو كل فاتورة بيع. بيقلّل اللي على العميل، ولو الوحدة اترجعت
//                واتفكّت في الورشة، بيتسجل معاه الأعواد اللي رجعت للمخزون.
//   مرتجع شراء : بيرجّع أعواد لمورد. بيطلّعها من المخزون، وبيقلّل اللي علينا للمورد.
//
// الأرقام كلها من المستند: مفيش رصيد مخزّن بيتعدّل في مكانه، والرصيد بيتحسب من المستندات.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const RETURN_KINDS = [
  { key: 'sale', name: 'مرتجع بيع' },
  { key: 'purchase', name: 'مرتجع شراء' }
];
export const kindName = (k) => (RETURN_KINDS.find((x) => x.key === k) || RETURN_KINDS[0]).name;

/** سطر في مرتجع بيع: بند من بنود الفاتورة بمبلغه. */
export function saleLine({ name, qty, amount }) {
  return { name: String(name || '').trim(), qty: Number(qty) || 0, amount: r2(amount) };
}

/** سطر في مرتجع شراء: أعواد بترجع للمورد. */
export function purchaseLine({ profileSystem, role, color, bars, barLengthMm, pricePerBar }) {
  const b = Number(bars) || 0;
  const price = pricePerBar == null || pricePerBar === '' ? null : Number(pricePerBar);
  return {
    profileSystem, role: role || 'frame', color: color || '',
    bars: b, barLengthMm: Number(barLengthMm) || 6000,
    pricePerBar: price, amount: price != null ? r2(price * b) : null
  };
}

/** مستند مرتجع بيع. */
export function saleReturnRecord({ invoiceId, orderId, customerId, date, lines, reason, method, restock, refund } = {}) {
  const rows = (lines || []).map(saleLine).filter((l) => l.name && l.amount > 0);
  return {
    id: uid('ret'),
    kind: 'sale',
    invoiceId: invoiceId || null,
    orderId: orderId || null,
    customerId: customerId || null,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    lines: rows,
    amount: r2(rows.reduce((a, l) => a + l.amount, 0)),
    reason: reason || '',
    method: method || 'cash',
    // إيه اللي رجع للعميل: كاش من الدرج ولا خصم من حسابه.
    // الخزنة بتتحرك في الكاش بس، والحساب بينقص في الحالتين (والكاش اللي خده بيتسجل عليه تاني).
    refund: refund === 'cash' ? 'cash' : 'account',
    // الأعواد اللي رجعت للمخزون لو الوحدة اتفكّت
    restock: (restock || []).map((r) => ({
      profileSystem: r.profileSystem, role: r.role || 'frame', color: r.color || '',
      bars: Number(r.bars) || 0, barLengthMm: Number(r.barLengthMm) || 6000
    })).filter((r) => r.bars > 0),
    savedAt: new Date().toISOString()
  };
}

/** مستند مرتجع شراء. */
export function purchaseReturnRecord({ supplierId, deliveryId, date, lines, reason, terms, taxRate, taxAmount } = {}) {
  const rows = (lines || []).map(purchaseLine).filter((l) => l.bars > 0);
  const known = rows.every((l) => l.amount != null);
  return {
    id: uid('ret'),
    kind: 'purchase',
    supplierId: supplierId || null,
    deliveryId: deliveryId || null,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    lines: rows,
    amount: known ? r2(rows.reduce((a, l) => a + l.amount, 0)) : null,
    reason: reason || '',
    // آجل = بيقلّل اللي علينا · نقدي = المورد رجّع الفلوس
    terms: terms || 'credit',
    // ضريبة المرتجع: بتنقص من ضريبة المدخلات. صفر = مش مسجلة.
    taxRate: Number(taxRate) > 0 ? Number(taxRate) : 0,
    taxAmount: Math.abs(Number(taxAmount) || 0) > 0 ? r2(Number(taxAmount)) : 0,
    savedAt: new Date().toISOString()
  };
}

/**
 * نوع المرتجع: النوع مكتوب على المستند، وأي سجل قديم/مستورد مالوش نوع بنعرفه من طرفه
 * (مورد = مرتجع شراء، عميل = مرتجع بيع). قبل كده السجل اللي من غير `kind` كان **بيختفي**
 * من كشف المورد ومن حساب العميل — مستند بيحرّك رصيد ومش ظاهر في أي كشف.
 */
export const isPurchaseReturn = (r) => !!r && (r.kind === 'purchase' || (!r.kind && !!r.supplierId && !r.customerId));
export const isSaleReturn = (r) => !!r && (r.kind === 'sale' || (!r.kind && !!r.customerId && !r.supplierId));

/** مجموع مرتجعات البيع لفاتورة معيّنة (عشان ما يترجعش أكتر من الفاتورة). */
export function returnedOfInvoice(returns = [], invoiceId) {
  return r2(returns.filter((r) => isSaleReturn(r) && r.invoiceId === invoiceId)
    .reduce((a, r) => a + (Number(r.amount) || 0), 0));
}

/** أقصى مبلغ ممكن يترجع من فاتورة: الإجمالي − اللي اترجع قبل كده. */
export function returnableOfInvoice(invoice, returns = []) {
  const total = Number(invoice && invoice.total) || 0;
  return r2(Math.max(0, total - returnedOfInvoice(returns, invoice && invoice.id)));
}

/** صافي اللي على العميل بعد المرتجعات: (فواتير − مدفوع) − مرتجعات + رصيد افتتاحي. */
/** كاش اترد للعملاء في مرتجعات البيع — ده اللي بيطلع من الخزنة. */
/** الكاش اللي طلع فعلًا من الخزنة في مرتجع بيع: cashAmount لو مسجّل (المرتجع ممكن يكون
 *  أكبر من المدفوع والباقي رصيد للعميل)، وإلا المبلغ كله لو الطريقة كاش.
 *  كل مكان بيحسب فلوس خارجة (الخزنة، الكشف، صف الحركة) لازم يقرا من هنا — مش من amount. */
export const cashRefundOf = (r) => Number((r && (r.cashAmount != null ? r.cashAmount : (r.refund === 'cash' ? r.amount : 0))) || 0);

export function saleCashRefunds(returns = []) {
  // الكاش اللي طلع من الدرج فعلًا. المرتجع ممكن يكون أكبر من المدفوع،
  // فجزء منه كاش وجزء رصيد للعميل — وcashAmount هو اللي اتحرك نقدًا.
  return r2(returns.filter((r) => isSaleReturn(r))
    .reduce((a, r) => a + cashRefundOf(r), 0));
}

/**
 * أقصى كاش ينفع يترد: المدفوع فعليًا على الفاتورة ناقص اللي اترد كاش قبل كده.
 * مرتجع أكبر من المدفوع مسموح (البضاعة رجعت)، لكن الفرق **رصيد للعميل**
 * مش فلوس بتطلع من الخزنة.
 */
export function cashRefundCap(invoice = {}, returns = []) {
  const paid = Number(invoice.paid) || 0;
  const already = saleCashRefunds(returns.filter((r) => r.invoiceId === invoice.id));
  return r2(Math.max(0, paid - already));
}

/**
 * مستحق العميل = الفواتير − المدفوع − المرتجعات + الكاش اللي اترد له.
 * الكاش اللي خده مش بيقلّل اللي عليه وخلاص: الفلوس سابت الورشة، فبترجع على حسابه.
 * كده الخزنة + مستحق العميل = صافي البضاعة اللي معاه في كل الحالات.
 */
export function netCustomerOutstanding(account, returns = [], customerId) {
  const mine = returns.filter((r) => isSaleReturn(r) && r.customerId === customerId);
  const ret = r2(mine.reduce((a, r) => a + (Number(r.amount) || 0), 0));
  const refunds = saleCashRefunds(mine);
  return { returns: ret, refunds, outstanding: r2((account.outstanding || 0) - ret + refunds) };
}

/**
 * صافي رصيد المورد بعد مرتجعات الشراء:
 * آجل → بيقلّل اللي علينا · نقدي → المورد رجّع الفلوس (مش بيرجع في الرصيد، بيتسجل في الخزنة).
 */
export function supplierReturnEffect(supplierTotals, returns = [], supplierId) {
  const mine = returns.filter((r) => isPurchaseReturn(r) && r.supplierId === supplierId);
  // المرتجع بيتخصم بقيمته + ضريبته، بنفس الدالة اللي الفاتورة بتتسجل بيها.
  // كان بياخد amount لوحده: فاتورة ١٠٠٠+١٤٠ ومرتجع كامل كان بيسيب ١٤٠ عليك للمورد
  // وهي مش موجودة — رقم في إقرار ضريبة ورقم على كشف المورد.
  const credit = r2(mine.filter((r) => (r.terms || 'credit') === 'credit').reduce((a, r) => a + (purchaseTotalOf(r) || 0), 0));
  const cash = r2(mine.filter((r) => r.terms === 'cash').reduce((a, r) => a + (purchaseTotalOf(r) || 0), 0));
  return { credit, cash, balance: r2((supplierTotals.balance || 0) - credit) };
}

/** حركات المخزون من المرتجعات: مرتجع بيع بيفكّ الوحدة بيرجّع أعواد، ومرتجع شراء بيطلّع أعواد. */
export function stockMovesOfReturns(returns = []) {
  const inRows = [];
  const outRows = [];
  for (const r of returns) {
    if (isSaleReturn(r)) {
      for (const l of r.restock || []) {
        inRows.push({ profileSystem: l.profileSystem, role: l.role, color: l.color, bars: l.bars, barLengthMm: l.barLengthMm, from: r.id });
      }
    } else if (isPurchaseReturn(r)) {
      for (const l of r.lines || []) {
        outRows.push({ profileSystem: l.profileSystem, role: l.role, color: l.color, bars: l.bars, barLengthMm: l.barLengthMm, from: r.id });
      }
    }
  }
  return { inRows, outRows };
}
