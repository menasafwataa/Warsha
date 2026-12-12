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

/** بنود زجاج أمر واحد من تقرير الحصر. */
export function glassOfOrder(order = {}, report = {}, settings = {}) {
  const groups = (report && report.groups) || [];
  const rows = [];
  for (const g of groups) {
    for (const p of g.pieces || []) {
      const glassKey = p.glassKey || g.glassKey;
      if (!glassKey) continue;
      const def = (settings.glass || {})[glassKey] || {};
      const count = num(p.count, 1);
      const w = num(p.glassWCm != null ? p.glassWCm : p.netMm != null ? num(p.netMm) / 10 : p.cutMm != null ? num(p.cutMm) / 10 : 0);
      const h = num(p.glassHCm != null ? p.glassHCm : 0);
      rows.push({
        orderId: order.id || null,
        orderLabel: order.label || order.id || '',
        customer: (order.customer && order.customer.name) || '',
        glassKey,
        glassName: def.name || glassKey,
        wCm: w, hCm: h, qty: count,
        areaM2: r2(cm2m(w) * cm2m(h) * count),
        pricePerM2: def.pricePerM2 != null && num(def.pricePerM2) > 0 ? r2(num(def.pricePerM2)) : null
      });
    }
  }
  return rows;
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
  const rows = (agg.totals ? agg.totals.byType : []).map((t) => ({
    ...t,
    buyM2: r2(t.areaM2 * (1 + wastePct / 100)),
    wastePct,
    amount: t.pricePerM2 != null ? r2(t.areaM2 * (1 + wastePct / 100) * t.pricePerM2) : null
  }));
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
