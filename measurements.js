// مقاسات العميل: آخر مقاسات وفتحات كل عميل بتتحفظ وتتعرض جاهزة لما تيجي تعمل أمر جديد.
//
// المشكلة: نفس العميل بيعمل شبابيك في نفس الشقة بعد سنة، والصنايعي بيرجع يقيس من الأول.
// البرنامج بيحفظ مقاسات كل أمر (اسم الوحدة، العرض، الارتفاع، العدد، النوع، ملاحظة)، ولما
// تفتح أمر جديد لنفس العميل بتلاقي آخر مقاساته في الكارت، وتقدر تنسخها بضغطة.
//
// الحفظ بيحصل مع حفظ الأمر — المقاسات جزء من الأمر، مش خانة على العميل، عشان تفضل مرتبطة
// بالتاريخ والأمر اللي اتقالت فيه.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

/** مقاسات أمر واحد جاهزة للحفظ. */
export function measurementsFromOrder(order = {}) {
  // الأمر المحفوظ فيه units مش items — الخانة الغلط كانت بتخلي المقاسات تتحفظ فاضية دايمًا
  const items = Array.isArray(order.units) && order.units.length
    ? order.units
    : (Array.isArray(order.items) ? order.items : []);
  const openings = items.map((it, i) => ({
    name: it.name || it.systemName || `وحدة ${i + 1}`,
    wCm: it.widthCm != null ? num(it.widthCm) : (it.wCm != null ? num(it.wCm) : null),
    hCm: it.heightCm != null ? num(it.heightCm) : (it.hCm != null ? num(it.hCm) : null),
    qty: Math.max(1, num(it.qty, 1)),
    colour: it.color || it.colour || '',
    note: it.note || ''
  })).filter((o) => o.wCm || o.hCm);
  return {
    id: `msr-${String(order.id || Date.now().toString(36))}`,
    kind: 'measurements',
    customerId: order.customerId || null,
    orderId: order.id || null,
    date: order.date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    openings
  };
}

/** كل مقاسات عميل، الأحدث الأول. */
export function measurementsOf(customerId, list = []) {
  return list.filter((m) => m.customerId === customerId)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}

/** آخر مقاسات العميل. */
export function lastMeasurements(customerId, list = []) {
  return measurementsOf(customerId, list)[0] || null;
}

/**
 * اقتراح لأمر جديد: بنود آخر مقاسات العميل، مع تعليم المتكرر (الوحدة اللي اتقالت أكتر من مرة).
 * بترجع بنود جاهزة للنسخ على الأمر، مش بتتكتب لوحدها.
 */
export function suggestOpenings(customerId, list = []) {
  const last = lastMeasurements(customerId, list);
  if (!last) return { openings: [], from: null, note: 'مفيش مقاسات محفوظة للعميل ده' };
  const seen = new Map();
  for (const m of measurementsOf(customerId, list)) {
    for (const o of m.openings || []) {
      const k = `${o.name}|${o.wCm}x${o.hCm}`;
      seen.set(k, (seen.get(k) || 0) + 1);
    }
  }
  return {
    from: { date: last.date, orderId: last.orderId },
    openings: (last.openings || []).map((o) => ({
      ...o,
      timesUsed: seen.get(`${o.name}|${o.wCm}x${o.hCm}`) || 1
    })),
    note: `آخر مقاسات محفوظة من ${last.date}`
  };
}

/** ملخّص المقاسات لنص قصير على الشاشة. */
export function measurementsSummary(ms = {}) {
  const ops = ms.openings || [];
  if (!ops.length) return 'مفيش مقاسات';
  const area = ops.reduce((a, o) => a + (num(o.wCm) / 100) * (num(o.hCm) / 100) * num(o.qty, 1), 0);
  return `${ops.length} فتحة · ${r2(area)} م²`;
}

/** هل الأمر ده اتغير عن آخر مقاسات العميل؟ (عشان نعرف إن العميل زوّد أو غيّر) */
export function changedFromLast(customerId, order = {}, list = []) {
  const last = lastMeasurements(customerId, list);
  if (!last) return { changed: false, added: [], removed: [] };
  const cur = measurementsFromOrder(order).openings;
  const key = (o) => `${o.name}|${num(o.wCm)}x${num(o.hCm)}`;
  const curKeys = new Set(cur.map(key));
  const lastKeys = new Set((last.openings || []).map(key));
  return {
    changed: cur.some((o) => !lastKeys.has(key(o))) || (last.openings || []).some((o) => !curKeys.has(key(o))),
    added: cur.filter((o) => !lastKeys.has(key(o))),
    removed: (last.openings || []).filter((o) => !curKeys.has(key(o)))
  };
}
