import { cashRefundOf } from './returns.js';
import { purchaseTotalOf } from './purchases.js';
// الخزنة والبنك: حسابات فلوس حقيقية، ورصيد كل حساب بيتحسب من المستندات.
//
// المستندات اللي بتحرّك الفلوس:
//   تحصيل من عميل (payments)      → داخل الخزنة/البنك
//   دفع لمورد (supplierMoves)     → خارج
//   مصروف (expenses)              → خارج
//   مرتجع شراء نقدي (returns)     → داخل (المورد رجّع الفلوس)
//   تحويل بين حسابين (transfers)  → خارج من / داخل في
//   جرد/تسوية (reconciliations)   → فرق بيتسجل كمستند، مش تعديل صامت على الرصيد
//
// مفيش رصيد مخزّن بيتعدّل في مكانه: الرصيد = افتتاحي + داخل − خارج.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const DEFAULT_ACCOUNTS = [
  { id: 'acc-cash', name: 'خزنة الورشة', kind: 'cash', opening: 0 },
  { id: 'acc-bank', name: 'البنك', kind: 'bank', opening: 0 }
];

export const ACCOUNT_KINDS = [
  { key: 'cash', name: 'خزنة' },
  { key: 'bank', name: 'بنك' }
];
export const kindOfAccount = (k) => (ACCOUNT_KINDS.find((x) => x.key === k) || ACCOUNT_KINDS[0]).name;

/** الحسابات: من الإعدادات، ولو مفيش بنستخدم الافتراضي. */
export function accountsOf(settings = {}) {
  const list = (settings.treasury && settings.treasury.accounts) || [];
  return list.length ? list : DEFAULT_ACCOUNTS;
}

/**
 * الشيك: مش فلوس لحد ما يتحصّل.
 * معلّق = مستني الاستحقاق · محصّل = الفلوس دخلت البنك · مرتجع = الشيك رجع.
 * الشيك القديم (قبل ما الحالة تتسجل) بيتعامل «محصّل»، لأنه كان داخل رصيد البنك فعلًا —
 * ما نغيّرش رصيد قديم في السكوت.
 */
export const CHEQUE_STATUSES = [
  { key: 'pending', name: 'معلّق' },
  { key: 'collected', name: 'محصّل' },
  { key: 'bounced', name: 'مرتجع' }
];

export function isCheque(rec = {}) {
  return String((rec && rec.method) || '') === 'cheque';
}

export function chequeStatus(rec = {}) {
  if (!isCheque(rec)) return null;
  const s = String((rec && rec.chequeStatus) || '');
  return CHEQUE_STATUSES.some((c) => c.key === s) ? s : 'collected';
}

export const chequeStatusName = (key) => (CHEQUE_STATUSES.find((c) => c.key === key) || {}).name || '';

/** بيدخل رصيد البنك؟ الشيك المعلّق والمرتجع لأ. */
export function countsInBank(rec = {}) {
  if (!isCheque(rec)) return true;
  return chequeStatus(rec) === 'collected';
}

/** الشيكات المعلّقة (والمستحقة قريب) — للوحة الخزنة. */
export function pendingCheques(payments = []) {
  return (payments || []).filter((p) => isCheque(p) && chequeStatus(p) === 'pending')
    .sort((a, b) => String(a.chequeDueDate || a.date || '').localeCompare(String(b.chequeDueDate || b.date || '')));
}

/** الشيكات المعلّقة الصادرة (سندات دفع لموردين) — بتتخصم من البنك لما تتحصّل. */
export function pendingOutCheques(supplierMoves = []) {
  return (supplierMoves || []).filter((m) => m && m.kind === 'payment' && isCheque(m) && chequeStatus(m) === 'pending')
    .sort((a, b) => String(a.chequeDueDate || a.date || '').localeCompare(String(b.chequeDueDate || b.date || '')));
}

/** الشيكات المرتجعة — بتفضل ظاهرة عشان اللي عليه فلوس ما يختفيش. */
export function bouncedCheques(payments = []) {
  return (payments || []).filter((p) => isCheque(p) && chequeStatus(p) === 'bounced')
    .sort((a, b) => String(b.chequeDueDate || b.date || '').localeCompare(String(a.chequeDueDate || a.date || '')));
}

/** الشيكات القديمة اللي مالهاش حالة — محتاجة تتسجل «محصّل» مرة واحدة. */
export function chequeMigration(payments = []) {
  return (payments || []).filter((p) => isCheque(p) && !p.chequeStatus);
}

/** الحساب الافتراضي: أول خزنة، وإلا أول حساب. */
export function defaultAccountId(settings = {}) {
  const list = accountsOf(settings);
  return (list.find((a) => a.kind === 'cash') || list[0]).id;
}


/**
 * حساب الحركة من طريقة الدفع: نقدي → أول خزنة · أي طريقة تانية (إنستاباي/تحويل/شيك/فيزا)
 * → أول حساب بنكي. قبل كده كل الحركات كانت بتقع على أول خزنة والبنك يفضل صفر،
 * فجرد الدرج بيخصم فلوس في البنك.
 */
export function accountForMethod(settings = {}, method = '') {
  const list = accountsOf(settings);
  const m = String(method || '').trim();
  const cash = /نقد|كاش|cash/i.test(m) || !m;
  if (cash) return (list.find((a) => a.kind === 'cash') || list[0]).id;
  const bank = list.find((a) => a.kind === 'bank');
  return (bank || list.find((a) => a.kind === 'cash') || list[0]).id;
}

/** حساب بنفس طريقة الدفع **وبنفس عملة المستند**. الخزنة والبنك بيتقسّموا بالعملة:
 *  دفعة ٥٠$ على فاتورة ٢٠٠$ كانت بتقع على خزنة الجنيه، فالخزنة تزيد ٥٠ جنيه
 *  وكشف العميل بالدولار يفضل صفر — نفس الدفعة بتلات أرقام. */
export function accountForMethodCurrency(settings = {}, method = '', currency = '') {
  const list = accountsOf(settings);
  const cur = String(currency || '').trim();
  if (cur) {
    const sameKind = list.filter((a) => String(a.currency || '') === cur);
    if (sameKind.length) {
      const m = String(method || '').trim();
      const cash = /نقد|كاش|cash/i.test(m) || !m;
      const pick = cash ? sameKind.find((a) => a.kind === 'cash') : sameKind.find((a) => a.kind === 'bank');
      if (pick) return pick.id;
      // الشيك/التحويل مايخصمش من الخزنة حتى لو الخزنة هي اللي بعملة المستند:
      // أي حساب بنكي أفضل من خزنة كاش — الفلوس بتتحرك في البنك مش في الدرج.
      if (!cash) {
        const anyBank = list.find((a) => a.kind === 'bank');
        if (anyBank) return anyBank.id;
      }
      return sameKind[0].id;
    }
  }
  return accountForMethod(settings, method);
}

export function accountRecord({ name, kind, opening } = {}) {
  return {
    id: uid('acc'),
    name: String(name || '').trim(),
    kind: kind === 'bank' ? 'bank' : 'cash',
    opening: Number(opening) || 0,
    createdAt: new Date().toISOString()
  };
}

export function transferRecord({ fromId, toId, date, amount, note } = {}) {
  return {
    id: uid('trf'),
    kind: 'transfer',
    fromId, toId,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    amount: r2(amount),
    note: note || '',
    savedAt: new Date().toISOString()
  };
}

/** جرد/تسوية: الرصيد المعدود مقابل الرصيد المحسوب، والفرق بيتسجل كمستند. */
export function reconcileRecord({ accountId, date, counted, computed, note } = {}) {
  const c = r2(counted);
  const k = r2(computed);
  return {
    id: uid('rec'),
    kind: 'reconcile',
    accountId,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    counted: c,
    computed: k,
    difference: r2(c - k),
    note: note || '',
    savedAt: new Date().toISOString()
  };
}

/**
 * حركة كل حساب من المستندات.
 * documents: {payments, supplierMoves, expenses, returns, transfers, reconciliations}
 */
/** عملة الورشة الأساسية — الحركة اللي مستندها مش محدد بتتحسب بيها. */
function settingsCurrency(settings = {}) {
  const c = settings.currency;
  if (c && typeof c === 'object') return c.code || 'EGP';
  return String(c || (settings.money && settings.money.code) || 'EGP').toUpperCase();
}

export function treasuryLedger(settings = {}, documents = {}) {
  const { payments = [], supplierMoves = [], expenses = [], returns = [], transfers = [], reconciliations = [], wages = [] } = documents;
  const accounts = accountsOf(settings);
  const fallback = defaultAccountId(settings);
  const rows = new Map();
  for (const a of accounts) {
    rows.set(a.id, {
      id: a.id, name: a.name, kind: a.kind,
      opening: r2(a.opening), in: 0, out: 0, balance: 0, moves: 0
    });
  }
  const row = (id) => rows.get(id) || rows.get(fallback);
  // عملة الحركة = عملة مستندها. الخزنة كانت بتعيد تسمية الجنيه دولار لمجرد تغيير
  // عملة الورشة من الإعدادات — الرصيد بيتقرا بعملة غلط وده قرار فلوس غلط.
  const curOf = (doc) => String((doc && doc.currency) || settingsCurrency(settings) || '').toUpperCase() || 'BASE';
  const add = (id, dir, amount, doc) => {
    const r = row(id);
    if (!r) return;
    const v = r2(amount);
    if (!v) return;
    // المبلغ السالب = عكس الاتجاه (سند عكسي لدفعة: دخل سالب = خروج فعلي).
    // قبل كده كان `if (!(v > 0)) return;` فالسند العكسي كان بيتشال خالص
    // والفلوس المسحوبة تفضل في رصيد الخزنة للأبد — والفاتورة تقول صفر.
    const eff = dir === 'in' ? v : -v;
    if (eff > 0) r.in = r2(r.in + eff); else r.out = r2(r.out + Math.abs(eff));
    // نفس الحركة بتتجمع كمان بعملتها — عشان كل عملة يبقى لها رصيد لوحدها
    const code = curOf(doc);
    r.byCur = r.byCur || {};
    const c = r.byCur[code] || (r.byCur[code] = { in: 0, out: 0, moves: 0 });
    if (eff > 0) c.in = r2(c.in + eff); else c.out = r2(c.out + Math.abs(eff));
    c.moves += 1;
    r.moves += 1;
  };
  // الشيك المعلّق مش فلوس في البنك لسه — ما يزوّدش الرصيد.
  // والشيك اللي بيتحصّل بيتحسب على البنك دايمًا: كان بيرجع لأول حساب (الخزنة)
  // لما يكون الحساب مش متسجل على المستند، فالخزنة تنقص والبنك يفضل صفر.
  const bankId = (accounts.find((a) => a.kind === 'bank') || {}).id || null;
  const accOf = (doc) => doc.accountId || (isCheque(doc) && bankId ? bankId : fallback);
  for (const p of payments) if (countsInBank(p)) add(accOf(p), 'in', p.amount, p);
  // الشيك الصادر المعلّق مش خارج من البنك لسه — يتخصم لما يتحصّل
  for (const m of supplierMoves) if (m.kind === 'payment' && countsInBank(m)) add(accOf(m), 'out', m.amount, m);
  for (const e of expenses) add(e.accountId || fallback, 'out', e.amount, e);
  // دفعة الأجر فلوس خرجت من الدرج: قبل كده كانت بتنقص «أجور مستحقة» وتفضل
  // الخزنة زي ما هي، فشاشة الفلوس تقول فلوس موجودة وهي مش موجودة.
  // اللي بيتدفع من بره الورشة (fromCash === false) ما بيلمسش الخزنة.
  for (const w of wages) {
    if (!w || (w.kind !== 'payment' && w.kind !== 'advance')) continue;
    if (w.fromCash === false) continue;
    add(w.accountId || fallback, 'out', w.amount, w);
  }
  for (const r of returns) if (r.kind === 'purchase' && r.terms === 'cash') add(r.accountId || fallback, 'in', purchaseTotalOf(r), r);
  // مرتجع بيع بكاش: الفلوس رجعت للعميل من الدرج. مرتجع بالحساب مابيمسّش الخزنة.
  // الكاش اللي طلع فعلًا — مش مبلغ المرتجع كله (الباقي ممكن يكون رصيد للعميل)
  for (const r of returns) if (r.kind === 'sale' && r.refund === 'cash') add(r.accountId || fallback, 'out', cashRefundOf(r), r);
  for (const t of transfers) {
    add(t.fromId, 'out', t.amount, t);
    add(t.toId, 'in', t.amount, t);
  }
  // تسوية الجرد: الفرق مستند حقيقي بيدخل أو يخرج — من غير كده الجرد كان بيُسجّل
  // ويقول «اتسجل» والرصيد ما بيتغيّرش خالص، فالعدّ ملوش أي أثر.
  for (const r of reconciliations) {
    const d = r2(r.difference);
    if (!d) continue;
    add(r.accountId || fallback, d > 0 ? 'in' : 'out', Math.abs(d), r);
  }
  const base = String(settingsCurrency(settings) || 'BASE').toUpperCase() || 'BASE';
  const list = [...rows.values()].map((r) => {
    const byCur = r.byCur || {};
    // الرصيد الافتتاحي بعملة الورشة (رقم واحد في الإعدادات) — بيتحسب على عملتها بس
    const codes = Object.keys(byCur);
    const mixed = codes.filter((c) => c !== base).length > 0 && codes.length > 1;
    const split = mixed
      ? Object.entries(byCur).map(([code, v]) => {
        const opening = code === base ? r2(r.opening) : 0;
        return { code, opening, in: v.in, out: v.out, balance: r2(opening + v.in - v.out), moves: v.moves };
      }).sort((a, b) => (a.code === base ? -1 : b.code === base ? 1 : a.code.localeCompare(b.code)))
      : [];
    // عملة الحساب لما يكون بعملة واحدة: عملة حركاته لو موجودة، وإلا عملة الورشة.
    // حساب حركاته كلها جنيه والورشة دولار لازم يتعرض بالجنيه، مش بالدولار.
    const currency = mixed ? null : (codes.length === 1 ? codes[0] : base);
    return { ...r, byCur, mixed, split, currency, balance: mixed ? null : r2(r.opening + r.in - r.out) };
  });
  const pend = pendingCheques(payments);
  return {
    accounts: list,
    cheques: {
      pendingCount: pend.length,
      pendingTotal: r2(pend.reduce((a, p) => a + (Number(p.amount) || 0), 0)),
      list: pend,
      out: pendingOutCheques(supplierMoves),
      bounced: bouncedCheques(payments)
    },
    // أي حساب فيه أكتر من عملة = مفيش إجمالي واحد (نفس قاعدة التقارير وأعمار الديون)
    mixed: list.some((r) => r.mixed),
    total: list.some((r) => r.mixed) ? null : r2(list.reduce((a, r) => a + r.balance, 0)),
    cash: list.some((r) => r.mixed) ? null : r2(list.filter((r) => r.kind === 'cash').reduce((a, r) => a + r.balance, 0)),
    bank: list.some((r) => r.mixed) ? null : r2(list.filter((r) => r.kind === 'bank').reduce((a, r) => a + r.balance, 0)),
    reconciliations: reconciliations.length
  };
}

/** آخر جرد لكل حساب: الفرق اللي اتسجل. */
/**
 * سجل حركة حساب واحد: كل حركة بسطر، والرصيد بعدها. نفس منطق سجل المخزون:
 * المصدر هو المستندات، وآخر رصيد لازم يساوي رصيد الحساب في جدول الأرصدة.
 */
export function treasuryMoves(settings = {}, documents = {}, accountId = '') {
  const { payments = [], supplierMoves = [], expenses = [], returns = [], transfers = [], reconciliations = [], wages = [] } = documents;
  const accounts = accountsOf(settings);
  const acc = accounts.find((a) => a.id === accountId) || accounts.find((a) => a.id === defaultAccountId(settings));
  if (!acc) return { rows: [], closing: 0, account: null };
  const rows = [];
  const add = (date, kind, ref, dir, amount, doc = {}) => {
    const v = r2(amount);
    if (!v) return;
    // نفس قاعدة الرصيد: السالب بيعكس الاتجاه، عشان سطر الحركة يطابق الرصيد
    const eff = dir === 'in' ? v : -v;
    // الوقت بيفرّق بين حركتين في نفس اليوم: الترتيب الحقيقي مش ترتيب النوع
    const ts = String(doc.savedAt || doc.createdAt || doc.at || '');
    rows.push({ date: date || '', ts, kind, ref: ref || '', in: eff > 0 ? eff : 0, out: eff < 0 ? Math.abs(eff) : 0 });
  };
  const mine = (x) => (x.accountId || defaultAccountId(settings)) === acc.id;
  for (const p of payments) if (mine(p) && countsInBank(p)) add(p.date, 'دفعة من عميل', p.customerName || p.ref || '', 'in', p.amount, p);
  for (const m of supplierMoves) if (m.kind === 'payment' && mine(m) && countsInBank(m)) add(m.date, 'دفعة لمورد', m.supplierName || '', 'out', m.amount, m);
  for (const e of expenses) if (mine(e)) add(e.date, 'مصروف', e.note || e.category || '', 'out', e.amount, e);
  for (const w of wages) {
    if (!w || (w.kind !== 'payment' && w.kind !== 'advance') || w.fromCash === false) continue;
    if (!mine(w)) continue;
    add(w.date, 'دفعة أجر', w.workerName || '', 'out', w.amount, w);
  }
  for (const r of returns) {
    if (!mine(r)) continue;
    if (r.kind === 'purchase' && r.terms === 'cash') add(r.date, 'مرتجع مورد نقدي', r.reason || '', 'in', purchaseTotalOf(r), r);
    if (r.kind === 'sale' && r.refund === 'cash') add(r.date, 'مرتجع عميل نقدي', r.reason || '', 'out', cashRefundOf(r), r);
  }
  for (const t of transfers) {
    const nameOf = (id) => (accounts.find((a) => a.id === id) || {}).name || '';
    if (t.fromId === acc.id) add(t.date, 'تحويل خارج', nameOf(t.toId), 'out', t.amount, t);
    if (t.toId === acc.id) add(t.date, 'تحويل داخل', nameOf(t.fromId), 'in', t.amount, t);
  }
  for (const r of reconciliations) {
    if (!mine(r)) continue;
    const d = r2(r.difference);
    if (!d) continue;
    add(r.date, 'تسوية جرد', r.note || '', d > 0 ? 'in' : 'out', Math.abs(d), r);
  }
  rows.sort((a, b) => (a.date + ' ' + a.ts).localeCompare(b.date + ' ' + b.ts));
  let bal = r2(acc.opening);
  const out = [{ date: '', kind: 'رصيد افتتاحي', ref: '', in: 0, out: 0, balance: bal, opening: true }];
  for (const r of rows) {
    bal = r2(bal + r.in - r.out);
    out.push({ ...r, balance: bal });
  }
  return { rows: out, closing: bal, account: acc };
}

export function lastReconcile(reconciliations = [], accountId) {
  const rows = reconciliations
    .filter((r) => r.accountId === accountId)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return rows[0] || null;
}

/** هل التحويل ممكن؟ (مبلغ موجب وحسابين مختلفين ومتاح في المصدر) */
export function canTransfer(ledger, fromId, toId, amount) {
  // v737: الكود والبيانات بيرجعوا للمنطق، والصياغة بلغة الشاشة في app.js
  if (!(Number(amount) > 0)) return { ok: false, code: 'amount' };
  if (!fromId || !toId || fromId === toId) return { ok: false, code: 'same' };
  const from = ledger.accounts.find((a) => a.id === fromId);
  const to = ledger.accounts.find((a) => a.id === toId);
  if (!from || !to) return { ok: false, code: 'missing' };
  if (r2(amount) > from.balance) return { ok: false, code: 'balance', account: from.name, balance: from.balance };
  return { ok: true };
}
