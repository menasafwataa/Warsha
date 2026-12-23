// المستودعات: كل فرع ممكن يكون فيه أكتر من مستودع (الورشة، المخزن، العربية).
//
// القواعد:
//   • كل مستند مخزون (توريد/صرف/باقة/تسوية/مرتجع) بياخد warehouseId.
//   • المستندات القديمة اللي مالهاش مستودع بتتحسب على المستودع الرئيسي للفرع.
//   • التحويل بين مستودعين مستند: بيطلع من المصدر ويدخل للوجهة، ومجموع المخزون ما بيتغيرش.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/** معرّف المستودع الرئيسي لأي فرع (ثابت، فالمستندات القديمة تلاقيه). */
export const MAIN_WAREHOUSE_ID = 'wh-main';

/** مستودعات فرع واحد، ومعاها الرئيسي لو لسه ما اتسجلش. */
export function warehousesOf(list = [], workshopId = '') {
  const mine = (list || []).filter((w) => (w.workshopId || '') === (workshopId || ''));
  // الأحدث فوق: المستودعات اللي المستخدم ضافها بترتيب إضافتها، والرئيسي ثابت فوقه
  const newest = (list2) => [...list2].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  if (mine.some((w) => w.id === MAIN_WAREHOUSE_ID)) return newest(mine);
  return [{ id: MAIN_WAREHOUSE_ID, name: 'المستودع الرئيسي', workshopId, main: true }, ...newest(mine)];
}

export function warehouseName(list = [], id = '') {
  const w = (list || []).find((x) => x.id === id);
  return w ? w.name : (id === MAIN_WAREHOUSE_ID ? 'المستودع الرئيسي' : '');
}

/** مستودع جديد. */
export function warehouseRecord({ name, workshopId, note } = {}) {
  return {
    id: uid('wh'),
    name: String(name || '').trim(),
    workshopId: workshopId || '',
    note: String(note || '').trim(),
    createdAt: new Date().toISOString()
  };
}

/** مستند تحويل بين مستودعين. */
export function stockTransferRecord({ fromId, toId, date, lines = [], note } = {}) {
  const rows = (lines || [])
    .map((l) => ({
      profileSystem: l.profileSystem, role: l.role || 'frame', color: l.color || '',
      bars: Number(l.bars) || 0
    }))
    .filter((l) => l.bars > 0 && l.profileSystem);
  return {
    id: uid('wht'),
    kind: 'stockTransfer',
    fromId: fromId || '',
    toId: toId || '',
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    lines: rows,
    note: String(note || '').trim(),
    savedAt: new Date().toISOString()
  };
}

/** مشاكل التحويل (رموز، النصوص في القاموس). */
export function transferProblems(doc = {}) {
  const out = [];
  if (!doc.fromId) out.push('from');
  if (!doc.toId) out.push('to');
  if (doc.fromId && doc.toId && doc.fromId === doc.toId) out.push('same');
  if (!(doc.lines || []).length) out.push('lines');
  if ((doc.lines || []).some((l) => !(Number(l.bars) > 0))) out.push('bars');
  return out;
}

/** مفتاح بند المخزون: نفس الصنف بنفس الدور واللون = بند واحد. */
export const stockLineKey = (l = {}) => `${l.profileSystem || ''}|${l.role || 'frame'}|${l.color || ''}`;

/**
 * المطلوب من كل صنف في تحويل فيه أكتر من بند: بيجمع البنود اللي على نفس الصنف،
 * عشان المقارنة مع رصيد المصدر تبقى على المجموع مش على بند بند.
 */
export function transferNeeds(lines = []) {
  const out = {};
  for (const l of lines) {
    const k = stockLineKey(l);
    out[k] = r2((Number(out[k]) || 0) + (Number(l.bars) || 0));
  }
  return out;
}

/** إجمالي الأعواد في مستند تحويل. */
export function transferBars(doc = {}) {
  return r2((doc.lines || []).reduce((a, l) => a + (Number(l.bars) || 0), 0));
}
