// الريميك: قطعة تالفة بتتعاد، وبتتحسب على الأمر اللي جت منه.
//
// المستند: أمر شغل + تاريخ + بنود (اسم الوحدة، المقاس، العدد، سبب الإعادة، تكلفة تقديرية)
// + ملاحظة. السبب من قايمة قابلة للتعديل (settings.remakeReasons) — غلط قص، غلط مقاس،
// تلف خامة، غلط تركيب، شغل عميل.
//
// التكلفة بتتحسب على البنود، ولو مفيش تكلفة مسجلة بتفضل «مش متسجل» (مش صفر)، والمجموع
// بيظهر على الأمر وعلى تقرير الريميك عشان الورشة تعرف شغل الإعادة بياكل كام من الربح.
//
// الريميك مش بيزوّد إيراد: هو تكلفة إضافية على نفس الأمر. البرنامج ما بيلمسش سعر العميل.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

export const DEFAULT_REMAKE_REASONS = ['غلط قص', 'غلط مقاس', 'تلف خامة', 'غلط تركيب', 'شغل عميل', 'غير معروف'];

export function remakeReasons(settings = {}) {
  const list = Array.isArray(settings.remakeReasons) ? settings.remakeReasons.filter(Boolean) : [];
  return list.length ? list : DEFAULT_REMAKE_REASONS;
}

/** مستند ريميك جديد. */
export function remakeRecord({ orderId, date, lines = [], note, by } = {}) {
  return {
    id: `rmk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    kind: 'remake',
    orderId: orderId || null,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    by: String(by || ''),
    note: String(note || ''),
    lines: lines.map((l) => ({
      name: String(l.name || '').trim(),
      wCm: l.wCm != null && l.wCm !== '' ? num(l.wCm) : null,
      hCm: l.hCm != null && l.hCm !== '' ? num(l.hCm) : null,
      qty: Math.max(1, num(l.qty, 1)),
      reason: String(l.reason || 'غير معروف'),
      cost: l.cost == null || l.cost === '' ? null : r2(num(l.cost))
    })).filter((l) => l.name || l.qty > 0)
  };
}

/** تكلفة مستند ريميك: مجموع البنود، ولو بند من غير تكلفة بيقول كده. */
export function remakeCost(remake = {}) {
  const lines = remake.lines || [];
  const known = lines.filter((l) => l.cost != null);
  const knownTotal = r2(known.reduce((a, l) => a + num(l.cost), 0));
  const missing = lines.length - known.length;
  return {
    // بند واحد من غير تكلفة = إجمالي المستند «مش معروف»، مش مجموع اللي معروف بس
    total: lines.length && missing === 0 ? knownTotal : null,
    knownTotal,
    missing,
    pieces: lines.reduce((a, l) => a + num(l.qty, 1), 0)
  };
}

/** كل ريميك أمر واحد. */
export function remakesOf(orderId, list = []) {
  return list.filter((r) => r.orderId === orderId)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

/** ملخّص ريميك الأمر: عدد المستندات، القطع، التكلفة، والأسباب. */
export function orderRemakeSummary(orderId, list = []) {
  const rows = remakesOf(orderId, list);
  let cost = 0;
  let missing = 0;
  let pieces = 0;
  let unknownDocs = 0;
  const reasons = {};
  for (const r of rows) {
    const c = remakeCost(r);
    if (c.total == null) { unknownDocs += 1; cost += c.knownTotal; } else cost += c.total;
    missing += c.missing;
    pieces += c.pieces;
    for (const l of r.lines || []) reasons[l.reason] = (reasons[l.reason] || 0) + num(l.qty, 1);
  }
  return {
    count: rows.length,
    pieces,
    // مستند واحد بتكلفة مش معروفة بيخلي إجمالي الأمر «مش معروف»
    cost: rows.length && unknownDocs === 0 ? r2(cost) : (rows.length ? null : 0),
    knownCost: r2(cost),
    unknownDocuments: unknownDocs,
    missing,
    reasons: Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([reason, qty]) => ({ reason, qty })),
    rows
  };
}

/** تقرير ريميك شامل بفترة: بالأمر والسبب. */
export function remakeReport(list = [], { from, to } = {}) {
  const rows = list.filter((r) => (!from || r.date >= from) && (!to || r.date <= to));
  const byOrder = new Map();
  const byReason = new Map();
  let total = 0;
  let missing = 0;
  let pieces = 0;
  let unknownDocs = 0;
  for (const r of rows) {
    const c = remakeCost(r);
    const key = r.orderId || '—';
    const cur = byOrder.get(key) || { orderId: key, documents: 0, pieces: 0, cost: 0, missing: 0, unknownDocuments: 0 };
    cur.documents += 1;
    cur.pieces += c.pieces;
    if (c.total == null) { cur.cost = null; cur.unknownDocuments += 1; } else if (cur.cost != null) cur.cost = r2(cur.cost + c.total);
    cur.missing += c.missing;
    byOrder.set(key, cur);
    if (c.total == null) { unknownDocs += 1; total += c.knownTotal; } else total += c.total;
    missing += c.missing;
    pieces += c.pieces;
    for (const l of r.lines || []) {
      // بند من غير تكلفة بيخلي «السبب بياكل كام» مش معروف بدل ما يتحسب صفر
      if (l.cost == null) byReason.set(l.reason, null);
      else if (byReason.get(l.reason) !== null) byReason.set(l.reason, r2(num(byReason.get(l.reason)) + num(l.cost)));
    }
  }
  return {
    documents: rows.length,
    totals: { cost: unknownDocs ? null : r2(total), knownCost: r2(total), unknownDocuments: unknownDocs, pieces, missing },
    byOrder: [...byOrder.values()].sort((a, b) => num(b.cost) - num(a.cost)),
    byReason: [...byReason.entries()].map(([reason, cost]) => ({ reason, cost })).sort((a, b) => num(b.cost) - num(a.cost)),
    rows
  };
}
