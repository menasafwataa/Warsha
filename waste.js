import { orderDocLabel } from './model.js';
// تقرير الهالك: كام راح هالك وفين — بالقطاع واللون والأمر، وبفترة.
//
// الهالك نوعين وبيتفصلوا:
//   بواقي صالحة  : الباقة اللي ≥ الحد الأدنى، بترجع للمخزون وتتعرض في أمر تاني
//   هالك حقيقي   : اللي مش هينفع تاني (أقل من الحد + قصاصات الأطراف)
//
// المصدر هو خريطة القص نفسها (`cutMap`) لكل أمر، مش رقم متخزن. عشان كده التقرير بيعرض
// لكل أمر: عدد الأعواد، طولها، اللي اتقص، البواقي الصالحة، والهالك — ونسبة الهالك من طول
// الأعواد المستخدمة.
//
// ملاحظة مهمة: الهالك بيتحسب على القطاعات بس. الزجاج والإكسسوار مالهمش «هالك قص» هنا.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

/** من نتيجة cutMap: الهالك والبواقي. */
export function wasteFromCut(cut = {}) {
  const bars = cut.bars || [];
  let usedMm = 0;
  let cutMm = 0;
  let reusableMm = 0;
  let scrapMm = 0;
  for (const b of bars) {
    const bar = num(b.usableMm, num(b.barLengthMm));
    const cut = num(b.cutMm);
    usedMm += bar;
    cutMm += cut;
    const usableOff = num(b.offcutUsableMm);
    if (usableOff > 0) reusableMm += usableOff;
    // الباقي اللي مش صالح = طول العود − اللي اتقص − البواقي الصالحة
    else scrapMm += Math.max(0, bar - cut);
  }
  // الهالك الحقيقي = اللي مش قابل لإعادة الاستخدام (قصاصات + باقي صغير)
  const wasteMm = Math.max(0, r2(usedMm - cutMm - reusableMm));
  return {
    bars: bars.length,
    usedMm: r2(usedMm),
    cutMm: r2(cutMm),
    reusableMm: r2(reusableMm),
    scrapMm: r2(scrapMm),
    wasteMm: r2(wasteMm),
    wastePct: usedMm > 0 ? r2((wasteMm / usedMm) * 100) : 0,
    reusablePct: usedMm > 0 ? r2((reusableMm / usedMm) * 100) : 0
  };
}

/**
 * تقرير الهالك لكل أمر، مع تجميع بالقطاع واللون.
 * rows = [{ orderId, label, date, groups: [{ profileSystem, roleName, color, ...cut }] }]
 */
export function wasteReport(rows = [], { from, to } = {}) {
  const inRange = rows.filter((r) => (!from || String(r.date) >= from) && (!to || String(r.date) <= to));
  const byOrder = [];
  const byGroup = new Map();
  const totals = { bars: 0, usedMm: 0, cutMm: 0, reusableMm: 0, wasteMm: 0, wasteCm: 0 };
  for (const r of inRange) {
    let oUsed = 0;
    let oWaste = 0;
    let oReusable = 0;
    let oBars = 0;
    // الهالك بالسنتيمتر لسطر الأمر = مجموع أسطر قطاعاته المقرّبة، بنفس طريقة تقريب
    // سطر «بالقطاع واللون». قبل كده كان السطر بيتقرّب من الملّيمتر مرة واحدة،
    // فـ٥٧ + ٢ يطلعوا ٥٩ والإجمالي في سطر الأمر يطلع ٥٨.
    let oCm = 0;
    for (const g of r.groups || []) {
      const w = wasteFromCut(g);
      oUsed += w.usedMm;
      oWaste += w.wasteMm;
      oReusable += w.reusableMm;
      oBars += w.bars;
      oCm += Math.round(w.wasteMm / 10);
      const key = `${g.profileSystem || ''}|${g.color || ''}`;
      const cur = byGroup.get(key) || {
        profileSystem: g.profileSystem || '', color: g.color || '',
        bars: 0, usedMm: 0, cutMm: 0, reusableMm: 0, wasteMm: 0, wasteCm: 0
      };
      cur.bars += w.bars;
      // التقريب بيحصل على مساهمة كل أمر في القطاع، مش على مجموع القطاع بعد الجمع —
      // كده مجموع سطور «بالقطاع واللون» = مجموع سطور «بالأمر» بالظبط.
      cur.wasteCm += Math.round(w.wasteMm / 10);
      cur.usedMm = r2(cur.usedMm + w.usedMm);
      cur.cutMm = r2(cur.cutMm + w.cutMm);
      cur.reusableMm = r2(cur.reusableMm + w.reusableMm);
      cur.wasteMm = r2(cur.wasteMm + w.wasteMm);
      byGroup.set(key, cur);
      totals.bars += w.bars;
      totals.usedMm = r2(totals.usedMm + w.usedMm);
      totals.cutMm = r2(totals.cutMm + w.cutMm);
      totals.reusableMm = r2(totals.reusableMm + w.reusableMm);
      totals.wasteMm = r2(totals.wasteMm + w.wasteMm);
      totals.wasteCm = (totals.wasteCm || 0) + Math.round(w.wasteMm / 10);
    }
    byOrder.push({
      orderId: r.orderId, label: r.label || orderDocLabel(r.orderId), date: r.date,
      bars: oBars, usedMm: r2(oUsed), wasteMm: r2(oWaste), reusableMm: r2(oReusable),
      wasteCm: oCm,
      wastePct: oUsed > 0 ? r2((oWaste / oUsed) * 100) : 0
    });
  }
  const groups = [...byGroup.values()].map((g) => ({
    ...g,
    wastePct: g.usedMm > 0 ? r2((g.wasteMm / g.usedMm) * 100) : 0
  })).sort((a, b) => b.wasteMm - a.wasteMm);
  return {
    byOrder: byOrder.sort((a, b) => b.wasteMm - a.wasteMm),
    groups,
    totals: {
      ...totals,
      wastePct: totals.usedMm > 0 ? r2((totals.wasteMm / totals.usedMm) * 100) : 0,
      orders: inRange.length
    }
  };
}
