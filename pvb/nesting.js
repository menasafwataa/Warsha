// توزيع القطع على الأعواد: قسمة الطول الكلي على ٦ متر بتطلع عدد أعواد أقل من الحقيقة،
// لأنها بتتجاهل سماكة المنشار والبواقي اللي مش بتستحمل قطعة.
// هنا بنوزّع القطع فعليًا (الأطول الأول، وفي أقل فراغ يستحملها).

const r2 = (n) => Math.round(n * 100) / 100;

/**
 * @param {{lengthMm:number,count:number}[]} pieces
 * @param {{lengthMm:number,kerfMm:number,endTrimMm:number,minOffcutMm:number}} bar
 */
export function nest(pieces, bar) {
  const { lengthMm: L, kerfMm: kerf, endTrimMm: trim, minOffcutMm } = bar;
  if (!(L > 0)) throw new Error('طول العود غير صحيح');
  if (!(kerf >= 0) || !(trim >= 0)) throw new Error('سماكة المنشار أو قص الأطراف غير صحيحة');

  const expanded = [];
  for (const p of pieces) {
    const len = Math.round(p.lengthMm);
    if (!(len > 0)) throw new Error('طول قطعة غير صحيح');
    if (len > L - trim) throw new Error(`قطعة ${len} مم أطول من العود المتاح (${L - trim} مم بعد قص الأطراف) — محتاجة وصلة أو عود أطول`);
    for (let i = 0; i < p.count; i++) expanded.push(len);
  }
  expanded.sort((a, b) => b - a);

  const bars = [];
  for (const len of expanded) {
    let best = null;
    let bestFree = Infinity;
    for (const b of bars) {
      const cost = len + (b.items.length ? kerf : 0);
      const free = L - trim - b.used;
      if (cost <= free && free - cost < bestFree) { best = b; bestFree = free - cost; }
    }
    if (best) {
      best.used += len + (best.items.length ? kerf : 0);
      best.items.push(len);
    } else {
      bars.push({ items: [len], used: len });
    }
  }

  const cutMm = expanded.reduce((a, b) => a + b, 0);
  const usedMm = bars.length * L;
  const offcuts = bars.map((b) => L - trim - b.used);
  const reusableMm = offcuts.filter((o) => o >= minOffcutMm).reduce((a, b) => a + b, 0);
  const wasteMm = offcuts.filter((o) => o < minOffcutMm).reduce((a, b) => a + b, 0)
    + bars.length * trim;

  return {
    barCount: bars.length,
    cutMm,
    usedMm,
    // الهالك المحسوب = اللي اتحرق في القص + البواقي اللي مش بتنفع
    wastePct: usedMm ? r2(((usedMm - cutMm) / usedMm) * 100) : 0,
    scrapPct: usedMm ? r2((wasteMm / usedMm) * 100) : 0,
    reusableMm,
    offcutsMm: offcuts,
    bars: bars.map((b) => b.items)
  };
}

// يوزّع بنود المقايسة كلها: كل قطاع وكل جزء وكل لون قائمة قص لوحده.
export function nestItems(items, bar) {
  const groups = new Map();
  for (const it of items) {
    const psId = it.profileSystem.id;
    for (const p of it.pieces) {
      const key = `${psId}|${p.role}|${it.color || ''}`;
      if (!groups.has(key)) {
        groups.set(key, { profileSystemId: psId, role: p.role, color: it.color || '', pieces: [] });
      }
      groups.get(key).pieces.push({ lengthMm: p.lengthMm, count: p.count });
    }
  }
  const out = [];
  for (const g of groups.values()) {
    const res = nest(g.pieces, bar);
    out.push({ profileSystemId: g.profileSystemId, role: g.role, color: g.color, ...res });
  }
  return out;
}

// نفس التوزيع بس بطول عود مختلف لكل قطاع: كل قطاع بيشتري بطول عنده هو.
// barFor(profileSystemId) بترجع {lengthMm, kerfMm, endTrimMm, minOffcutMm}.
export function nestItemsBy(items, barFor) {
  const groups = new Map();
  for (const it of items) {
    const psId = it.profileSystem.id;
    for (const p of it.pieces) {
      const key = `${psId}|${p.role}|${it.color || ''}`;
      if (!groups.has(key)) groups.set(key, { profileSystemId: psId, role: p.role, color: it.color || '', pieces: [] });
      groups.get(key).pieces.push({ lengthMm: p.lengthMm, count: p.count });
    }
  }
  const out = [];
  for (const g of groups.values()) {
    const res = nest(g.pieces, barFor(g.profileSystemId));
    out.push({ profileSystemId: g.profileSystemId, role: g.role, color: g.color, barLengthMm: barFor(g.profileSystemId).lengthMm, ...res });
  }
  return out;
}
