// التسليم والتركيب: كل أمر بيمشي في مراحل، والتركيب بيتجدول لفريق في يوم.
//
// المراحل بالترتيب:
//   made      قيد التصنيع
//   ready     جاهز للتسليم
//   delivered اتسلّم للعميل
//   installed اتركّب
//
// الحالة بتتخزن على الأمر نفسه (order.delivery = { stage, deliveredAt, installedAt, scheduledFor, crewId, note })
// مش في رقم مخزّن برّا — الأمر هو المستند.
//
// جدولة التركيب: فريق (من الصنايعية) + يوم. البرنامج بيحسب حمل كل فريق في اليوم عشان
// مايتحجزش نفس الفريق في نفس الوقت في مكانين، وبينبّه لو اليوم عليه شغل كتير.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

export const STAGES = [
  { key: 'made', name: 'قيد التصنيع' },
  { key: 'ready', name: 'جاهز للتسليم' },
  { key: 'delivered', name: 'اتسلّم' },
  { key: 'installed', name: 'اتركّب' }
];
export const stageName = (k) => (STAGES.find((s) => s.key === k) || STAGES[0]).name;
export const stageIndex = (k) => Math.max(0, STAGES.findIndex((s) => s.key === k));

export function deliveryOf(order = {}) {
  const d = order.delivery || {};
  return {
    stage: STAGES.some((s) => s.key === d.stage) ? d.stage : 'made',
    deliveredAt: d.deliveredAt || null,
    installedAt: d.installedAt || null,
    scheduledFor: d.scheduledFor || null,
    crewId: d.crewId || null,
    note: d.note || ''
  };
}

/** نقل الأمر لمرحلة. بيرجّع أمر جديد (مفيش تحويل على الأصل). */
export function setStage(order = {}, stage, ctx = {}) {
  const cur = deliveryOf(order);
  const next = { ...cur, stage };
  if (stage === 'delivered' && !next.deliveredAt) next.deliveredAt = ctx.date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  if (stage === 'installed' && !next.installedAt) next.installedAt = ctx.date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  if (ctx.crewId !== undefined) next.crewId = ctx.crewId || null;
  if (ctx.note !== undefined) next.note = ctx.note || '';
  return { ...order, delivery: next };
}

/** جدولة تركيب: يوم + فريق. */
export function scheduleInstall(order = {}, { date, crewId, note } = {}) {
  const cur = deliveryOf(order);
  return { ...order, delivery: { ...cur, scheduledFor: date || null, crewId: crewId || null, note: note != null ? note : cur.note } };
}

/** الحالات اللي لسه محتاجة شغل (مش مركّبة). */
export function pendingInstall(orders = []) {
  return orders.filter((o) => deliveryOf(o).stage !== 'installed');
}

/** جدول التركيب في مدى أيام: [{ date, rows: [{order, crewId}] }] مرتب باليوم. */
export function installSchedule(orders = [], { from, to } = {}) {
  const rows = orders.map((o) => ({ order: o, d: deliveryOf(o) }))
    .filter((r) => r.d.scheduledFor && r.d.stage !== 'installed')
    .filter((r) => (!from || r.d.scheduledFor >= from) && (!to || r.d.scheduledFor <= to))
    .sort((a, b) => String(a.d.scheduledFor).localeCompare(String(b.d.scheduledFor)));
  const byDate = [];
  for (const r of rows) {
    let g = byDate.find((x) => x.date === r.d.scheduledFor);
    if (!g) { g = { date: r.d.scheduledFor, rows: [] }; byDate.push(g); }
    g.rows.push({ orderId: r.order.id, label: r.order.label || r.order.id, customer: (r.order.customer && r.order.customer.name) || '', crewId: r.d.crewId, stage: r.d.stage });
  }
  return { days: byDate, total: rows.length };
}

/** حمل كل فريق: عدد التركيبات في اليوم + تنبيه لو فوق الحد. */
export function crewLoad(orders = [], crews = [], { perDayMax = 2 } = {}) {
  const byCrew = new Map();
  for (const o of orders) {
    const d = deliveryOf(o);
    if (!d.scheduledFor || d.stage === 'installed' || !d.crewId) continue;
    const k = `${d.crewId}|${d.scheduledFor}`;
    byCrew.set(k, (byCrew.get(k) || 0) + 1);
  }
  const rows = crews.map((c) => {
    const days = [];
    for (const [k, n] of byCrew) {
      const [crewId, date] = k.split('|');
      if (crewId === c.id) days.push({ date, count: n, over: n > perDayMax });
    }
    days.sort((a, b) => a.date.localeCompare(b.date));
    return {
      crewId: c.id, crewName: c.name || c.id,
      total: days.reduce((a, x) => a + x.count, 0),
      days, overDays: days.filter((x) => x.over).map((x) => x.date)
    };
  });
  const unassigned = orders.filter((o) => {
    const d = deliveryOf(o);
    return d.scheduledFor && d.stage !== 'installed' && !d.crewId;
  }).length;
  return { rows, unassigned, perDayMax };
}

/** ملخّص المراحل. */
export function stageSummary(orders = []) {
  const counts = Object.fromEntries(STAGES.map((s) => [s.key, 0]));
  for (const o of orders) counts[deliveryOf(o).stage] += 1;
  return {
    counts,
    rows: STAGES.map((s) => ({ ...s, count: counts[s.key] })),
    total: orders.length,
    installed: counts.installed
  };
}
