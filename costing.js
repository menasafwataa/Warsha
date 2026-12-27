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

// v725: نفس مفتاح المخزون بالحرف — التقييم كان بيفصل «أبيض» عن «White»
// فالصرف ما كانش بيتخصم من طبقات التوريد، والتقييم يقول ٦ عود والجدول يقول ٣.
import { stockColourKey } from './stock.js';
const keyOf = (g = {}) => `${g.profileSystem || ''}|${g.role || 'frame'}|${stockColourKey(g.color)}`;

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
 * قيمة العجز: الأعواد الناقصة من تسوية الجرد بسعر نفس طبقات التكلفة (FIFO/LIFO)
 * اللي البيع بيستخدمها — مش سعر مخترع ومش صفر.
 * الزيادة (bars > 0) مش عجز: بتتسجل طبقة مخزون ومالهاش أثر على الربح.
 * @returns {{value:number, unknownBars:number, count:number, upValue:number, upCount:number}}
 */
export function shrinkageValue(docs = {}, { from, to, method = 'fifo' } = {}) {
  const inRange = (d) => {
    const x = String(d || '');
    if (!x) return !from && !to;
    if (from && x < String(from)) return false;
    if (to && x > String(to)) return false;
    return true;
  };
  const adjustments = docs.adjustments || [];
  // طبقات من غير التسويات نفسها، عشان التسوية ما تقيّمش نفسها بسعرها
  const layers = costLayers({ deliveries: docs.deliveries || [], issues: docs.issues || [], returns: docs.returns || [], adjustments: [] });
  const byKey = new Map(layers.map((g) => [g.key, g]));
  // العجز والزيادة بيتحسبوا لكل قطاع لوحده وبعدين بيتقاصّوا. قبل كده الزيادة كانت
  // بتتعدّ وتتطنّش: ورشة عدّت غلط وسجّلت نقص، ولما صحّحت العدّ الخسارة كانت بتفضل
  // محجوزة للأبد في التكلفة والربح. تصحيح عدّ مايخلّفش خسارة دائمة.
  const shortByKey = new Map();
  const upByKey = new Map();
  let unknownBars = 0;
  let count = 0;
  let upCount = 0;
  const addTo = (m, k, v) => m.set(k, r2((m.get(k) || 0) + v));
  for (const a of adjustments) {
    if (!a || !inRange(a.date)) continue;
    const bars = Number(a.bars) || 0;
    const k = keyOf(a);
    if (bars > 0) {
      upCount += 1;
      const g = byKey.get(k);
      // سعر الزيادة = آخر سعر معروف في نفس القطاع لحد تاريخ التسوية (نفس منطق التقييم)
      const priced = g ? [...g.layers].reverse().find((l) => l.pricePerBar != null && (!a.date || String(l.date) <= String(a.date))) : null;
      if (!priced) { unknownBars += bars; continue; }
      addTo(upByKey, k, bars * Number(priced.pricePerBar));
      continue;
    }
    if (bars >= 0) continue;
    count += 1;
    const g = byKey.get(k);
    if (!g) { unknownBars += -bars; continue; }
    const asOf = g.layers.filter((l) => !a.date || String(l.date) <= String(a.date));
    const res = consumeLayers(asOf, -bars, method);
    addTo(shortByKey, k, res.consumedCost);
    // أعواد من غير سعر أو أكتر من المتاح = «مش معروفة»، مش صفر
    unknownBars += res.unknownBars + res.short;
  }
  let shortageValue = 0;
  let surplusValue = 0;
  let value = 0;
  for (const k of new Set([...shortByKey.keys(), ...upByKey.keys()])) {
    const sh = r2(shortByKey.get(k) || 0);
    const up = r2(upByKey.get(k) || 0);
    shortageValue = r2(shortageValue + sh);
    // التقاص جوّه القطاع: زيادة في قطاع مش بتغطي عجز قطاع تاني، وبنسجّل من الزيادة
    // القد اللي بيلغي العجز بس — الزيادة الأكتر من العجز مش ربح في التقرير، دي بضاعة
    // موجودة وقيمتها بتظهر في تقييم المخزون. كده سطر التكلفة ما يبقاش سالب.
    const credit = Math.min(up, sh);
    surplusValue = r2(surplusValue + credit);
    value = r2(value + (sh - credit));
  }
  return { value: r2(value), shortageValue, surplusValue, unknownBars: r2(unknownBars), count, upCount };
}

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
      // v1043: نفصل اللي اتصرف لأوامر عن اللي رجع للمورد — الشاشة كانت بتسمّي
      // الاتنين «تكلفة اللي اتصرف» وده كان بيتناقض مع «صرف لأوامر 0».
      issuedCost: r2(res.consumedCost),
      returnedCost: r2(afterReturns.consumedCost),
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
      barsIn: 0, barsOut: c.bars, barsLeft: 0, consumedCost: 0, issuedCost: 0, returnedCost: 0, remainingValue: 0,
      unknownConsumed: 0, unknownRemaining: 0, unknownBars: 0, shortBars: c.bars, byWhy: c.byWhy
    });
  }
  const totals = groups.reduce((a, g) => ({
    remainingValue: r2(a.remainingValue + g.remainingValue),
    consumedCost: r2(a.consumedCost + g.consumedCost),
    issuedCost: r2(a.issuedCost + g.issuedCost),
    returnedCost: r2(a.returnedCost + g.returnedCost),
    barsLeft: a.barsLeft + g.barsLeft,
    unknownBars: a.unknownBars + g.unknownBars,
    unknownConsumed: a.unknownConsumed + g.unknownConsumed,
    unknownRemaining: a.unknownRemaining + g.unknownRemaining
  }), { remainingValue: 0, consumedCost: 0, issuedCost: 0, returnedCost: 0, barsLeft: 0, unknownBars: 0, unknownConsumed: 0, unknownRemaining: 0 });
  return { method: method === 'lifo' ? 'lifo' : 'fifo', groups, totals };
}

/**
 * تكلفة أمر بالاستهلاك الفعلي (FIFO من فواتير الشراء/التوريد).
 *
 * ليه: التكلفة اللي بتتحسب وقت إنشاء الأمر بتستخدم سعر الكيلو التقديري من الإعدادات —
 * وده تخمين، مش فلوس اتدفعت. صاحب الورشة بيبني على الربح قرار شراء وتسعير، فلازم يشوف
 * اللي دفعه فعلًا في البضاعة اللي خرجت.
 *
 * القاعدة: لكل مجموعة (قطاع/جزء/لون) بناخد اللي اتصرف للأمر من مستندات الصرف،
 * ونستهلكه من طبقات الشراء بالترتيب. اللي مالهوش طبقة شراء (اتحرك من غير فاتورة)
 * بيتحسب تقديري — ممنوع يطلع صفر أو يتشال، وبيتعَلَّم إنه تقديري.
 */
export function orderConsumptionCost({
  orderId, issues = [], deliveries = [], returns = [], method = 'fifo', estimatePerBar = null
} = {}) {
  // اللي اتصرف للأمر ده تحديدًا، مجموع بالمفتاح (قطاع/جزء/لون)
  const issued = new Map();
  for (const doc of issues || []) {
    if (!doc || doc.orderId !== orderId) continue;
    for (const l of doc.lines || []) {
      const k = keyOf(l);
      issued.set(k, (issued.get(k) || 0) + (Number(l.bars) || 0));
    }
  }
  const layerGroups = costLayers({ deliveries, returns });
  const byKey = new Map(layerGroups.map((g) => [g.key, g]));
  const groups = [];
  let actualCost = 0;
  let bars = 0;
  let unknownBars = 0;
  for (const [k, outBars] of issued) {
    const out = Number(outBars) || 0;
    if (out <= 0) continue;
    bars = r2(bars + out);
    const g = byKey.get(k);
    const parts = String(k).split('|');
    const profileSystem = parts[0] || '';
    const role = parts[1] || 'frame';
    const color = parts[2] || '';
    if (!g || !g.layers.length) {
      unknownBars = r2(unknownBars + out);
      groups.push({ key: k, profileSystem, role, color, bars: out, cost: 0, unknownBars: out, reason: 'no-purchase' });
      continue;
    }
    const res = consumeLayers(g.layers, out, method);
    actualCost = r2(actualCost + res.consumedCost);
    const unknown = r2(res.unknownBars + (res.short || 0));
    if (unknown > 0) unknownBars = r2(unknownBars + unknown);
    groups.push({
      key: k, profileSystem, role, color, bars: out,
      cost: res.consumedCost, unknownBars: unknown,
      reason: res.short > 0 ? 'over-issued' : (res.unknownBars > 0 ? 'no-price' : '')
    });
  }
  const estimated = unknownBars > 0 && Number(estimatePerBar) > 0 ? r2(unknownBars * Number(estimatePerBar)) : 0;
  return {
    bars, actualCost, unknownBars, estimatedCost: estimated,
    complete: unknownBars === 0 && bars > 0,
    hasIssues: bars > 0,
    groups
  };
}
