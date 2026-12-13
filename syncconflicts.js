// تجميع تعارضات المزامنة: صف واحد لكل مستند، ورقمه الحقيقي، والفرق بين النسختين.
// الملف ده منطق صافي (من غير شاشة ومن غير عربي مكتوب بالإيد) عشان يتختبر في node،
// والنصوص كلها بتيجي من القاموس في الشاشة.

/** الحقول اللي فيها رقم المستند اللي المستخدم يعرفه */
const NUMBER_FIELDS = ['number', 'no', 'invoiceNo', 'orderNo', 'code'];

/** الحقل اللي فيه المبلغ لكل نوع مستند فلوس */
const MONEY_FIELD = {
  invoice: 'total',
  order: 'total',
  payment: 'amount',
  return: 'total',
  purchase: 'total',
  expense: 'amount',
  delivery: 'total'
};

/** وقت التعارض: بيرجع ISO مهما كان الرقم اللي جاي (ملي ثانية) أو نص */
export function conflictAt(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number' && Number.isFinite(v)) return new Date(v).toISOString();
  return String(v);
}

export function conflictDocKey(c) {
  return `${(c || {}).kind || ''}|${(c || {}).docId || ''}`;
}

/** رقم المستند الحقيقي (رقم الفاتورة/الأمر) أو فاضي لو مش موجود */
export function conflictDocNumber(doc) {
  const d = doc || {};
  for (const f of NUMBER_FIELDS) {
    const v = d[f];
    if (v != null && String(v).trim() !== '') return String(v).trim();
  }
  return '';
}

/** المبلغ بتاع المستند، أو null لو النوع مش مستند فلوس أو المبلغ مش معروف */
export function conflictMoney(kind, doc) {
  const field = MONEY_FIELD[kind];
  if (!field) return null;
  const v = (doc || {})[field];
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * صف واحد لكل مستند: بيجمع كل التعارضات غير المحلولة على نفس المستند،
 * وبيرجّع الفرق بين نسختي المحلي والسحابة.
 * كل صف: { key, kind, docId, count, indexes, at, number, localMoney, serverMoney, sameMoney }
 */
export function conflictRows(conflicts = []) {
  const rows = [];
  const byKey = new Map();
  (conflicts || []).forEach((c, index) => {
    if (!c || c.resolved) return;
    const key = conflictDocKey(c);
    let row = byKey.get(key);
    if (!row) {
      row = {
        key,
        kind: c.kind || '',
        docId: c.docId || '',
        count: 0,
        indexes: [],
        at: conflictAt(c.at) || null,
        number: conflictDocNumber((c.local || {}).doc) || conflictDocNumber((c.server || {}).doc),
        localMoney: null,
        serverMoney: null,
        sameMoney: false
      };
      byKey.set(key, row);
      rows.push(row);
    }
    row.count += 1;
    row.indexes.push(index);
    if (!row.at && c.at) row.at = c.at;
    const lm = conflictMoney(row.kind, (c.local || {}).doc);
    const sm = conflictMoney(row.kind, (c.server || {}).doc);
    if (lm != null) row.localMoney = lm;
    if (sm != null) row.serverMoney = sm;
  });
  for (const row of rows) {
    row.sameMoney = row.localMoney != null && row.serverMoney != null && row.localMoney === row.serverMoney;
  }
  return rows;
}

/** فهرس أول تعارض غير محلول للمستند ده (للاستخدام في resolveConflict) */
export function firstConflictIndex(conflicts = [], key = '') {
  const i = (conflicts || []).findIndex((c) => c && !c.resolved && conflictDocKey(c) === key);
  return i;
}
