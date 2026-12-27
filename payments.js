import { isPurchaseReturn } from './returns.js';
import { purchaseTotalOf } from './purchases.js';
import { todayISO, moneyLang } from './model.js';

// طرق الدفع والحسابات: نفس أسامي وأسلوب المندوب، عشان البرنامجين يبقوا عيلة واحدة.
// الطريقة بيانات في الإعدادات (paymentMethods)، والافتراضي نقدي، ومش إجبارية.

export const DEFAULT_METHODS = [
  { key: 'cash', name: 'نقدي', nameEn: 'Cash' },
  { key: 'instapay', name: 'انستا باي', nameEn: 'InstaPay' },
  { key: 'wallet', name: 'محفظة إلكترونية', nameEn: 'Wallet' },
  { key: 'bank', name: 'تحويل بنكي', nameEn: 'Bank transfer' },
  { key: 'cheque', name: 'شيك', nameEn: 'Cheque' }
];

/** اسم طريقة الدفع بلغة البرنامج (الأسامي اللي المستخدم كتبها بتفضل زي ما هي). */
const methodLabel = (m) => (moneyLang() === 'en' && m && m.nameEn ? m.nameEn : (m && m.name) || '');

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * أرقام المستندات: كل دفعة وكل مرتجع لازم يبقى له رقم على الورق يتطابق مع التصدير.
 * المستندات القديمة كانت بتتصدّر بالمعرّف الداخلي (abc123) — مفيش رقم مستند.
 * الدالة دي بترقّم اللي مالوش رقم بالترتيب الزمني مرة واحدة، وبعد كده الرقم ثابت.
 * بترجع المستندات اللي اتغيّرت بس (عشان اللي بينادي يحفظهم).
 */
export function assignDocNumbers(records = []) {
  const list = (records || []).filter(Boolean);
  const missing = list.filter((r) => r.number == null || String(r.number).trim() === '');
  if (!missing.length) return [];
  let n = list.reduce((m, r) => Math.max(m, Number(r.number) || 0), 0);
  const ordered = [...missing].sort((a, b) =>
    String(a.date || a.createdAt || '').localeCompare(String(b.date || b.createdAt || '')) ||
    String(a.id || '').localeCompare(String(b.id || '')));
  const changed = [];
  for (const r of ordered) { n += 1; r.number = n; changed.push(r); }
  return changed;
}

/** رقم المستند الجاي في سلسلة (دفعات أو مرتجعات). */
export function nextDocNumber(records = []) {
  return (records || []).reduce((m, r) => Math.max(m, Number(r && r.number) || 0), 0) + 1;
}

export function methods(settings = {}) {
  const list = (settings.paymentMethods || []).filter((m) => m && m.key);
  const src = list.length ? list : DEFAULT_METHODS;
  // في الإنجليزي: الاسم الإنجليزي للطرق الافتراضية — ولو الورشة غيّرت الاسم بنحترمه.
  // (القايمة اللي الورشة مسجلتها مالهاش nameEn، فالاسم العربي كان بيفضل في الإنجليزي.)
  return src.map((m) => {
    if (moneyLang() !== 'en') return { ...m, name: m.name || m.key };
    const def = DEFAULT_METHODS.find((d) => d.key === m.key);
    const renamed = m.name && def && m.name !== def.name;
    return { ...m, name: renamed ? m.name : ((m.nameEn || (def && def.nameEn)) || m.name || m.key) };
  });
}

export function defaultMethod(settings = {}) {
  const list = methods(settings);
  return (list.find((m) => m.key === (settings.defaultPaymentMethod || 'cash')) || list[0]).key;
}

export function methodName(settings = {}, key) {
  const list = methods(settings);
  return (list.find((m) => m.key === key) || {}).name || (key || 'نقدي');
}
export { methodLabel };

/** إجمالي التحصيل لكل طريقة، والفلتر بيرجع الطريقة المختارة بس. */
export function collectionsByMethod(payments = [], settings = {}, filter = 'all') {
  const rows = methods(settings).map((m) => ({ key: m.key, name: m.name, count: 0, total: 0 }));
  const byKey = new Map(rows.map((r) => [r.key, r]));
  let total = 0;
  let pendingCheques = 0;
  for (const p of payments) {
    // شيك مرتجع أو معلّق = مش تحصيل. المعلّق بيتجمع لوحده عشان يبان في الشاشة.
    const st = p && String(p.method || '') === 'cheque' ? String(p.chequeStatus || '') : '';
    if (st === 'bounced') continue;
    if (st === 'pending') { pendingCheques = r2(pendingCheques + (Number(p.amount) || 0)); continue; }
    const key = p.method || defaultMethod(settings);
    const row = byKey.get(key) || (byKey.set(key, { key, name: key, count: 0, total: 0 }).get(key));
    row.count += 1;
    row.total = r2(row.total + (Number(p.amount) || 0));
    total = r2(total + (Number(p.amount) || 0));
  }
  const list = [...byKey.values()];
  const shown = filter === 'all' ? list : list.filter((r) => r.key === filter);
  return {
    rows: list,
    used: list.filter((r) => r.count > 0),
    total,
    pendingCheques,
    filtered: shown,
    filteredTotal: r2(shown.reduce((a, r) => a + r.total, 0)),
    filter
  };
}

/** سند التحصيل: مبلغ + طريقة + تاريخ، وبيتجمّع على الفاتورة. */
export function collectionRecord({ amount, method, date, invoiceId, customerId, orderId, note, workshopId, accountId }) {
  return {
    id: `pay-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    date: date || todayISO(),
    amount: r2(amount), method: method || 'cash',
    invoiceId: invoiceId || null, customerId: customerId || null, orderId: orderId || null,
    note: note || '', workshopId: workshopId || null,
    // الحساب اللي الفلوس دخلته — من غيره الخزنة والبنك بيتلخبطوا
    accountId: accountId || null
  };
}

/**
 * سند عكسي لدفعة: بند ١٤ — الدفعة الغلط **مش بتتمسح** (المسح الصامت بيموّت أثر الفلوس)،
 * بيتعمل مستند عكسي بمبلغ سالب مربوط بالأصلي. المجاميع (الفاتورة، كشف الحساب، الخزنة)
 * بتتحسب بالجمع، فالسالب بيرجّع الرقم لوحده من غير أي كتابة بإيد.
 */
export function reversalRecord(original = {}, { reason = '', date, workshopId = null } = {}) {
  const amt = r2(original.amount);
  return {
    id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    date: date || todayISO(),
    amount: -Math.abs(amt),
    method: original.method || 'cash',
    invoiceId: original.invoiceId || null,
    customerId: original.customerId || null,
    orderId: original.orderId || null,
    accountId: original.accountId || null,
    kind: 'reversal',
    reverses: original.id || null,
    // السند العكسي بياخد مندوب الدفعة الأصلية — من غيره العمولة بتتحسب على فلوس اترجعت
    repId: original.repId || null,
    note: reason || '',
    workshopId: workshopId || original.workshopId || null
  };
}

/** الدفعة دي اتعملها عكس ولا لسه؟ (العكس نفسه مش بيتعكس) */
export function reversalOf(payments = [], paymentId) {
  return (payments || []).find((p) => p && p.kind === 'reversal' && p.reverses === paymentId) || null;
}

/**
 * مستند دفعة للعربون اللي بيتكتب على الفاتورة وقت إنشائها.
 * من غيره الفلوس بتتحسب في كشف الحساب وتغيب عن الخزنة — وده اللي كان بيحصل.
 */
export function depositRecord(invoice = {}, { accountId = null, workshopId = null, amount = null } = {}) {
  // المبلغ بيتحدد صريح (عربون الأمر). القراءة من invoice.paid بقت للحالات القديمة بس.
  const amt = r2(Number(amount != null ? amount : invoice.paid) || 0);
  if (!(amt > 0)) return null;
  const rec = collectionRecord({
    amount: amt,
    method: invoice.paymentMethod || 'cash',
    date: invoice.date,
    invoiceId: invoice.id || null,
    customerId: invoice.customerId || null,
    orderId: invoice.orderId || null,
    note: 'عربون مسجل على الفاتورة',
    workshopId
  });
  if (accountId) rec.accountId = accountId;
  return rec;
}

/**
 * مشتريات آجلة اتسجلت من غير مورد: الفلوس علينا بس مفيش مورد يشيلها، فمش بتظهر في
 * أي كشف. بند «مشتريات آجلة من غير مورد» في الموردين ولوحة القيادة بيقرا من هنا.
 */
export function unassignedCredit(moves = []) {
  let purchases = 0;
  let paid = 0;
  for (const m of moves || []) {
    if (m && m.supplierId) continue;
    if (m.kind === 'purchase') purchases = r2(purchases + (Number(m.amount) || 0));
    else paid = r2(paid + (Number(m.amount) || 0));
  }
  return { purchases, paid, balance: r2(purchases - paid) };
}

/** رصيد المورد: مشتريات − مدفوعات + رصيد افتتاحي. */
export function supplierTotals(supplier = {}, moves = []) {
  let purchases = 0;
  let painting = 0;
  let paid = 0;
  for (const m of moves) {
    if (m.kind === 'purchase') purchases = r2(purchases + (Number(m.amount) || 0));
    else if (m.kind === 'painting') painting = r2(painting + (Number(m.amount) || 0));
    else paid = r2(paid + (Number(m.amount) || 0));
  }
  const opening = r2(supplier.openingBalance);
  return { opening, purchases, painting, paid, balance: r2(opening + purchases + painting - paid) };
}

/**
 * كشف حساب المورد: كل مستند بيأثر على الرصيد بيظهر كسطر — فواتير الشراء والدفعات
 * **ومرتجعات الشراء الآجلة** (بقيمتها + ضريبتها). الرصيد الجاري في آخر سطر لازم
 * يساوي الرصيد اللي فوق في الهيدر.
 */
/**
 * حركة شراء اتربطت بفاتورة شراء **والفاتورة ليها حركة خاصة بيها** = تسجيل مزدوج.
 * السطر بيفضل في الكشف (السجل ما بيتشالش)، بس مايدخلش في الرصيد — الفاتورة بقت المستند.
 * الحركة اللي الفاتورة عملتها بنفسها عندها sourcePurchaseId، فبنفرّق بينها وبين الربط اليدوي.
 */
export function isDuplicatePurchaseMove(m = {}, moves = []) {
  if (!m || m.kind !== 'purchase' || !m.purchaseId || m.sourcePurchaseId) return false;
  return (moves || []).some((x) => x && String(x.sourcePurchaseId || '') === String(m.purchaseId));
}

export function supplierStatement(supplier = {}, moves = [], opts = {}) {
  const returns = opts.returns || [];
  const supplierId = opts.supplierId != null ? opts.supplierId : supplier.id;
  const retRows = returns
    .filter((r) => isPurchaseReturn(r) && r.supplierId === supplierId && (r.terms || 'credit') === 'credit')
    .map((r) => ({
      id: r.id, date: r.date, kind: 'purchaseReturn',
      amount: r2(purchaseTotalOf(r) || 0), taxAmount: r2(Number(r.taxAmount) || 0),
      note: r.reason || '', returnId: r.id
    }));
  // دهان: دفعة الدهان بتعمل مستحق على المورد بقيمة تكلفتها — سطر في كشفه.
  const paintRows = (opts.paintingRows || []).map((r) => ({
    id: r.id, date: r.date, kind: 'painting', amount: r2(Number(r.amount) || 0), note: r.note || ''
  })).filter((r) => r.amount > 0);
  const sorted = [...moves, ...retRows, ...paintRows].sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)));
  let running = r2(supplier.openingBalance);
  const rows = sorted.map((m) => {
    const amount = r2(m.amount);
    const duplicate = isDuplicatePurchaseMove(m, moves);
    if (!duplicate) running = m.kind === 'payment' ? r2(running - amount) : r2(running + (m.kind === 'purchaseReturn' ? -amount : amount));
    return { ...m, amount, balance: running, linkedTo: duplicate ? String(m.purchaseId) : (m.purchaseId ? String(m.purchaseId) : null), outOfBalance: duplicate };
  });
  const totals = supplierTotals(supplier, sorted.filter((m) => m.kind !== 'purchaseReturn' && !isDuplicatePurchaseMove(m, moves)));
  const creditReturns = r2(retRows.reduce((a, r) => a + r.amount, 0));
  return { rows, ...totals, creditReturns, balance: running };
}
