// تقييم المخزون FIFO و LIFO: كل عود بيتكلّف بسعر العود اللي دخل بيه فعلاً.
//
//   FIFO (القديم الأول): الصرف بياخد من أقدم توريد — ده الطبيعي في الورشة.
//   LIFO (الأحدث الأول): الصرف بياخد من آخر توريد.
//
// قاعدتين مهمين:
//   ١. مرتجع الشراء (بنرجّع أعواد للمورد) بياخد من آخر توريد دايمًا، لأن اللي بيرجع
//      هو اللي لسه واصل — مش بيتأثر بطريقة التقييم.
//   ٢. التوريد اللي سعره مش متسجل بيفضل «سعر مش متسجل»: مابنحسبهوش بصفر
//      ومابنخترعش سعر، وبيتعرض عدد الأعواد اللي من غير سعر لوحده.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const COST_METHODS = [
  { key: 'fifo', name: 'القديم الأول (FIFO)' },
  { key: 'lifo', name: 'الأحدث الأول (LIFO)' }
];

export const costMethodName = (key) => (COST_METHODS.find((m) => m.key === key) || COST_METHODS[0]).name;

const keyOf = (g = {}) => `${g.profileSystem || ''}|${g.role || 'frame'}|${g.color || ''}`;

/** سعر العود من مستند التوريد: بالمتر/العود لو مسجل، وإلا المبلغ ÷ العدد. */
export function pricePerBarOf(delivery = {}) {
  if (delivery.pricePerBar != null && delivery.pricePerBar !== '') return Number(delivery.pricePerBar);
  const bars = Number(delivery.bars) || 0;
  if (delivery.amount != null && bars > 0) return r2(Number(delivery.amount) / bars);
  return null;
}

/**
 * طبقات التكلفة لكل قطاع/جزء/لون، مرتّبة بالتاريخ.
 * @returns {Array<{key, profileSystem, role, color, layers: Array<{bars, pricePerBar, date, sourceId}>}>}
 */
export function costLayers({ deliveries = [], returns = [] } = {}) {
  const map = new Map();
  const rows = [...deliveries]
    .filter((d) => (!d.kind || d.kind === 'delivery') && Number(d.bars) > 0)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const push = (g, bars, price, date, id, extra) => {
    const k = keyOf(g);
    if (!map.has(k)) map.set(k, { key: k, profileSystem: g.profileSystem || '', role: g.role || 'frame', color: g.color || '', layers: [] });
    map.get(k).layers.push({ bars, pricePerBar: price, date, sourceId: id || null, ...(extra || {}) });
  };
  for (const d of rows) push(d, Number(d.bars) || 0, pricePerBarOf(d), d.date, d.id);
  // مرتجع بيع بيرجّع أعواد للعهد: بيدخل طبقة زي التوريد. سعره مش متسجل (المرتجع مش بيقول
  // تكلفة العود)، فبياخد آخر سعر معروف في نفس المجموعة — ولو مفيش، «سعر مش متسجل».
  // من غير كده الأرصدة كانت ٨ والتقييم ٦ (٦٠٠ ج مختفية من قيمة المخزون).
  for (const ret of returns) {
    if (ret.kind !== 'sale') continue;
    for (const l of ret.restock || []) {
      if (!(Number(l.bars) > 0)) continue;
      const k = keyOf(l);
      const g = map.get(k);
      const priced = g ? [...g.layers].reverse().find((x) => x.pricePerBar != null) : null;
      push(l, Number(l.bars), priced ? priced.pricePerBar : null, ret.date, ret.id, { fromSaleReturn: true });
    }
  }
  for (const g of map.values()) g.layers.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return [...map.values()];
}

/** الصرف لكل مجموعة: صرف لأوامر + مرتجع شراء + نقص جرد (الزيادة بتتحسب طبقة في costLayers). */
export function consumptionByGroup({ issues = [], returns = [], adjustments = [] } = {}) {
  const map = new Map();
  const add = (g, bars, why) => {
    const k = keyOf(g);
    if (!map.has(k)) map.set(k, { key: k, profileSystem: g.profileSystem || '', role: g.role || 'frame', color: g.color || '', bars: 0, byWhy: {} });
    const row = map.get(k);
    row.bars = r2(row.bars + bars);
    row.byWhy[why] = r2((row.byWhy[why] || 0) + bars);
  };
  for (const it of issues) for (const l of it.lines || []) add(l, Number(l.bars) || 0, 'issue');
  for (const ret of returns) {
    if (ret.kind !== 'purchase') continue;
    for (const l of ret.lines || []) add(l, Number(l.bars) || 0, 'purchaseReturn');
  }
  for (const a of adjustments) {
    const bars = Number(a.bars) || 0;
    if (bars < 0) add(a, -bars, 'adjustment');
  }
  return [...map.values()];
}

/**
 * استهلاك طبقات: بيرجّع تكلفة اللي اتصرف وقيمة اللي فاضل.
 * @param {Array} layers طبقات بالترتيب الزمني
 * @param {number} outBars عدد الأعواد اللي خرجت
 * @param {'fifo'|'lifo'} method
 */
export function consumeLayers(layers = [], outBars = 0, method = 'fifo') {
  const work = layers.map((l) => ({ ...l, left: l.left != null ? Number(l.left) : (Number(l.bars) || 0) }));
  let need = Math.max(0, Number(outBars) || 0);
  let cost = 0;
  let unknownBars = 0;
  const order = method === 'lifo' ? [...work.keys()].reverse() : [...work.keys()];
  for (const i of order) {
    if (need <= 0) break;
    const l = work[i];
    const take = Math.min(l.left, need);
    if (take <= 0) continue;
    if (l.pricePerBar == null) unknownBars += take;
    else cost = r2(cost + take * l.pricePerBar);
    l.left -= take;
    need -= take;
  }
  let remainingValue = 0;
  let remainingBars = 0;
  let remainingUnknown = 0;
  for (const l of work) {
    if (l.left <= 0) continue;
    remainingBars += l.left;
    if (l.pricePerBar == null) remainingUnknown += l.left;
    else remainingValue = r2(remainingValue + l.left * l.pricePerBar);
  }
  return { consumedCost: cost, unknownBars, remainingBars, remainingValue, remainingUnknown, short: need > 0 ? need : 0 };
}

/**
 * تقييم المخزون كله بطريقة واحدة.
 * @returns {{method, groups: Array, totals: Object}}
 */
export function stockValuation(docs = {}, method = 'fifo') {
  const layers = costLayers(docs);
  // تسوية الجرد بالزيادة بتزوّد عهدة حقيقية. قبل كده كانت بتتطنّش، فالتقييم كان
  // بيفضل على رصيد أقل من اللي السجل والملخص بيقولوه (100 عود بقيمة 95).
  // بنحطها طبقة بسعر آخر عود معروف في نفس القطاع، ولو مفيش سعر بتفضل «سعر مش متسجل».
  for (const g of layers) {
    const ups = (docs.adjustments || [])
      .filter((a) => keyOf(a) === g.key && Number(a.bars) > 0)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
    for (const a of ups) {
      const priced = [...g.layers].reverse().find((l) => l.pricePerBar != null);
      g.layers.push({
        bars: Number(a.bars), pricePerBar: priced ? priced.pricePerBar : null,
        date: a.date, sourceId: a.id || null, fromAdjustment: true
      });
    }
    if (ups.length) g.layers.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }
  // زيادة جرد لقطاع لسه ما اتورّدش خالص: لازم تبان برضه (بسعر مش متسجل) مش تختفي
  for (const a of docs.adjustments || []) {
    const bars = Number(a.bars) || 0;
    if (!(bars > 0)) continue;
    const k = keyOf(a);
    if (layers.some((g) => g.key === k)) continue;
    layers.push({
      key: k, profileSystem: a.profileSystem || '', role: a.role || 'frame', color: a.color || '',
      layers: [{ bars, pricePerBar: null, date: a.date, sourceId: a.id || null, fromAdjustment: true }]
    });
  }
  const cons = consumptionByGroup(docs);
  const consByKey = new Map(cons.map((c) => [c.key, c]));
  const groups = layers.map((g) => {
    const out = consByKey.get(g.key);
    const inBars = g.layers.reduce((a, l) => a + l.bars, 0);
    // مرتجع الشراء بياخد من آخر توريد دايمًا، وبعد كده الصرف بالطريقة المختارة
    const retBars = out ? (out.byWhy.purchaseReturn || 0) + (out.byWhy.adjustment || 0) : 0;
    const issueBars = out ? (out.byWhy.issue || 0) : 0;
    const afterReturns = consumeLayers(g.layers, retBars, 'lifo');
    const left = g.layers.map((l) => ({ ...l, left: null }));
    // نعيد بناء الطبقات بعد المرتجع: بنستهلك نفس العدد بـ lifo على نسخة، ونشيله من الطبقات
    const work = g.layers.map((l) => ({ ...l, left: Number(l.bars) || 0 }));
    let need = retBars;
    for (let i = work.length - 1; i >= 0 && need > 0; i--) {
      const take = Math.min(work[i].left, need);
      work[i].left -= take; need -= take;
    }
    const res = consumeLayers(work.map((l) => ({ ...l, bars: l.left })), issueBars, method);
    return {
      profileSystem: g.profileSystem, role: g.role, color: g.color,
      barsIn: inBars, barsOut: out ? out.bars : 0, barsLeft: res.remainingBars,
      consumedCost: r2(afterReturns.consumedCost + res.consumedCost),
      remainingValue: res.remainingValue,
      unknownConsumed: afterReturns.unknownBars + res.unknownBars,
      unknownRemaining: res.remainingUnknown,
      unknownBars: afterReturns.unknownBars + res.unknownBars + res.remainingUnknown,
      shortBars: res.short,
      byWhy: out ? out.byWhy : {}
    };
  });
  // مجموعات اتصرف منها أكتر من اللي اتورّد: بنقولها بدل ما نخترع رصيد سالب
  for (const c of cons) {
    if (layers.some((g) => g.key === c.key)) continue;
    groups.push({
      profileSystem: c.profileSystem, role: c.role, color: c.color,
      barsIn: 0, barsOut: c.bars, barsLeft: 0, consumedCost: 0, remainingValue: 0,
      unknownConsumed: 0, unknownRemaining: 0, unknownBars: 0, shortBars: c.bars, byWhy: c.byWhy
    });
  }
  const totals = groups.reduce((a, g) => ({
    remainingValue: r2(a.remainingValue + g.remainingValue),
    consumedCost: r2(a.consumedCost + g.consumedCost),
    barsLeft: a.barsLeft + g.barsLeft,
    unknownBars: a.unknownBars + g.unknownBars,
    unknownConsumed: a.unknownConsumed + g.unknownConsumed,
    unknownRemaining: a.unknownRemaining + g.unknownRemaining
  }), { remainingValue: 0, consumedCost: 0, barsLeft: 0, unknownBars: 0, unknownConsumed: 0, unknownRemaining: 0 });
  return { method: method === 'lifo' ? 'lifo' : 'fifo', groups, totals };
}
