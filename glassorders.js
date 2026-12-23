import { orderDocLabel } from './model.js';
// تجميع طلب الزجاج لأكتر من أمر شغل.
//
// الزجاج بيتقص من ألواح، وسعر اللوح بيتقسم على مساحته. لو طلبنا لكل أمر لوحده، بندفع قصاصات
// كتير. التجميع بيمشي كده:
//
//   لكل أمر: بنود الزجاج (نوع + عرض + ارتفاع + عدد) من حصر الأمر
//   التجميع: نفس النوع ونفس المقاس في كل الأوامر بيتلموا في سطر واحد بعدد إجمالي
//   المساحة  = العرض × الارتفاع × العدد (بالمتر المربع)
//   المطلوب شراؤه = المساحة + نسبة الهالك (رقم في الإعدادات، مش مثبت في البرنامج)
//
// المقاسات اللي بتتقص من نفس اللوح بتتجمع في «لوح مقترح» — بس البرنامج ما بيقولش للمورد
// إزاي يقص، هو بيسأل عن مساحة كل نوع ومقاس.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;
const cm2m = (cm) => num(cm) / 100;

/** بنود زجاج أمر واحد من تقرير الحصر (report.glass). */
export function glassOfOrder(order = {}, report = {}, settings = {}) {
  const list = Array.isArray(report && report.glass) ? report.glass : [];
  return list.map((g) => {
    const key = g.key || g.glassKey;
    const def = (settings.glass || {})[key] || {};
    const qty = num(g.qty, 1);
    const wCm = num(g.wCm);
    const hCm = num(g.hCm);
    const area = g.areaM2 != null ? r2(num(g.areaM2)) : r2(cm2m(wCm) * cm2m(hCm) * qty);
    return {
      orderId: order.id || null,
      orderLabel: orderDocLabel(order),
      customer: (order.customer && order.customer.name) || '',
      glassKey: key || 'glass',
      glassName: g.name || def.name || key || 'زجاج',
      wCm, hCm, qty,
      areaM2: area,
      pricePerM2: def.pricePerM2 != null && num(def.pricePerM2) > 0 ? r2(num(def.pricePerM2)) : null
    };
  }).filter((r) => r.glassKey);
}

/** تجميع بنود كل الأوامر في سطور: نوع + مقاس + عدد + مساحة. */
export function aggregateGlass(rows = []) {
  const map = new Map();
  for (const r of rows) {
    const k = `${r.glassKey}|${r.wCm}x${r.hCm}`;
    const cur = map.get(k) || {
      glassKey: r.glassKey, glassName: r.glassName, wCm: r.wCm, hCm: r.hCm,
      qty: 0, areaM2: 0, pricePerM2: r.pricePerM2, orders: [], orderCount: 0
    };
    cur.qty += num(r.qty);
    cur.areaM2 = r2(cur.areaM2 + num(r.areaM2));
    if (r.pricePerM2 != null && cur.pricePerM2 == null) cur.pricePerM2 = r.pricePerM2;
    if (!cur.orders.some((o) => o.orderId === r.orderId)) {
      cur.orders.push({ orderId: r.orderId, orderLabel: r.orderLabel, customer: r.customer, qty: num(r.qty) });
      cur.orderCount += 1;
    } else {
      const o = cur.orders.find((x) => x.orderId === r.orderId);
      o.qty += num(r.qty);
    }
    map.set(k, cur);
  }
  const lines = [...map.values()].sort((a, b) => (a.glassName.localeCompare(b.glassName, 'ar')) || (b.wCm - a.wCm) || (b.hCm - a.hCm));
  return {
    lines,
    totals: {
      pieces: lines.reduce((a, l) => a + l.qty, 0),
      areaM2: r2(lines.reduce((a, l) => a + l.areaM2, 0)),
      byType: groupByType(lines)
    }
  };
}

function groupByType(lines = []) {
  const map = new Map();
  for (const l of lines) {
    const cur = map.get(l.glassKey) || { glassKey: l.glassKey, glassName: l.glassName, pieces: 0, areaM2: 0, pricePerM2: l.pricePerM2 };
    cur.pieces += l.qty;
    cur.areaM2 = r2(cur.areaM2 + l.areaM2);
    if (cur.pricePerM2 == null && l.pricePerM2 != null) cur.pricePerM2 = l.pricePerM2;
    map.set(l.glassKey, cur);
  }
  return [...map.values()].map((t) => ({
    ...t,
    amount: t.pricePerM2 != null ? r2(t.areaM2 * t.pricePerM2) : null
  }));
}

/**
 * قايمة شراء الزجاج: المساحة + الهالك.
 * wastePct رقم في الإعدادات (settings.glassWastePct)، والافتراضي ١٠٪ لو مش متسجل.
 */
export function glassPurchaseList(agg = {}, settings = {}) {
  const wastePct = num(settings.glassWastePct, 10);
  // الرقم اللي الشاشة بتقوله هو نفس الرقم اللي الفاتورة بتتسجل بيه.
  // قبل كده الشاشة كانت بتضرب المساحة الخام في السعر، والفاتورة بتضرب المساحة
  // المقرّبة (٣.٤٨٧ ضد ٣.٤٩) — فرق قرشين على نفس الطلب. التقريب بيحصل مرة واحدة
  // على الكمية اللي بتتشرى، وبعد كده الضرب.
  const rows = (agg.totals ? agg.totals.byType : []).map((t) => {
    const buyM2 = r2(num(t.areaM2) * (1 + wastePct / 100));
    return {
      ...t,
      buyM2,
      wastePct,
      amount: t.pricePerM2 != null ? r2(buyM2 * num(t.pricePerM2)) : null
    };
  });
  const totalArea = r2(rows.reduce((a, r) => a + r.areaM2, 0));
  const totalBuy = r2(rows.reduce((a, r) => a + r.buyM2, 0));
  const totalAmount = rows.some((r) => r.amount != null) ? r2(rows.reduce((a, r) => a + num(r.amount), 0)) : null;
  return {
    rows, wastePct, totalArea, totalBuy,
    totalAmount,
    missingPrice: rows.filter((r) => r.pricePerM2 == null).length
  };
}

/** تجميع الأوامر المفتوحة كلها في طلب زجاج واحد. */
export function glassOrderFor(orders = [], reportOf = () => null, settings = {}) {
  const rows = [];
  for (const o of orders) {
    const rep = reportOf(o);
    if (!rep) continue;
    rows.push(...glassOfOrder(o, rep, settings));
  }
  const agg = aggregateGlass(rows);
  return { ...agg, purchase: glassPurchaseList(agg, settings), rows, orders: orders.length };
}
