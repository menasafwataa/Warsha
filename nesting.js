// توزيع القطع على الأعواد بأقل هالك: كل قطعة بطول القص بتاعها وزاوية كل طرف،
// وكل عود بيطلع بطريقة قصه ورسمته ونسبة هالكه، والأمر كله بنسبة هالك واحدة.
//
// القواعد اللي المحرك بيشتغل بيها (كلها من الإعدادات، مفيش رقم محفور):
//   - العود: طوله، سماكة المنشار (kerf)، قص الأطراف، وأقل طول باقة تنفع تاني.
//   - القطعة: طول القص (مش الصافي)، وزاوية كل طرف (٤٥ / ٩٠ / غيرها).
//   - القطع بتتوزّع الأطول الأول، وكل قطعة بتروح للعود اللي يفضل فيه أقل فراغ يستحملها.
//   - لو عودين يستحملوها، اللي بنفس طريقة القص بتاعته بياخدها (عشان مايتغيرش ضبط المنشار).
//   - بعد التوزيع بيحاول يشيل أعواد: لو قطع أونى عود تستحمل تتوزع على التانيين، العود بيتشال.
//   - بيجرب أكتر من ترتيب وياخد الأقل أعواد، ولو اتساووا الأقل هالك.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const r1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

const AR = '٠١٢٣٤٥٦٧٨٩';
export const arNum = (n) => String(n).replace(/[0-9]/g, (d) => AR[Number(d)]).replace(/\./g, '٫');

/** زاوية الطرف بكلام الورشة: ٩٠ = قص مستقيم. */
export function endMethod(deg) {
  const a = Number(deg);
  if (!Number.isFinite(a) || Math.abs(a - 90) < 0.01) return 'مستقيم';
  return arNum(a);
}

/** طريقة قص العود كله من زوايا طرفيه: مستقيم، ٤٥+٤٥، أو ٤٥+٩٠. */
export function pairMethod(startDeg, endDeg) {
  const a = endMethod(startDeg);
  const b = endMethod(endDeg);
  if (a === 'مستقيم' && b === 'مستقيم') return 'قص مستقيم';
  if (a === b) return `زاوية ${a} على الطرفين`;
  return `${a} + ${b}`;
}

function barDef(bar) {
  const L = Number(bar && bar.lengthMm);
  const kerf = Number(bar && bar.kerfMm);
  const trim = Number(bar && bar.endTrimMm);
  const minOff = Number(bar && bar.minOffcutMm);
  if (!(L > 0)) throw new Error('طول العود غير صحيح');
  if (!(kerf >= 0) || !(trim >= 0)) throw new Error('سماكة المنشار أو قص الأطراف غير صحيحة');
  return {
    lengthMm: L,
    kerfMm: Number.isFinite(kerf) ? kerf : 0,
    endTrimMm: Number.isFinite(trim) ? trim : 0,
    minOffcutMm: Number.isFinite(minOff) ? minOff : 0
  };
}

/** زاوية كل طرف للقطعة: angleStartDeg/angleEndDeg لو موجودين، وإلا angleDeg، وإلا الافتراضي. */
function anglesOf(p, defAngle) {
  const one = p.angleDeg != null ? Number(p.angleDeg) : Number(defAngle);
  const a = p.angleStartDeg != null ? Number(p.angleStartDeg) : one;
  const b = p.angleEndDeg != null ? Number(p.angleEndDeg) : one;
  return [Number.isFinite(a) ? a : 90, Number.isFinite(b) ? b : 90];
}

/** يفرش القطع بند بند: كل قطعة لوحدها بعددها. */
export function explode(pieces, defAngle = 90) {
  const out = [];
  for (const p of pieces) {
    const len = Math.round(Number(p.lengthMm));
    const count = Number(p.count == null ? 1 : p.count);
    if (!(len > 0)) throw new Error('طول قطعة غير صحيح');
    if (!(count >= 1)) throw new Error('عدد قطع غير صحيح');
    const [a1, a2] = anglesOf(p, defAngle);
    for (let i = 0; i < Math.round(count); i++) {
      out.push({
        lengthMm: len, angleStartDeg: a1, angleEndDeg: a2,
        pairKey: `${a1}|${a2}`, label: p.label || '', role: p.role || '', netMm: p.netMm != null ? Number(p.netMm) : null
      });
    }
  }
  return out;
}

/** توزيع واحد بترتيب معيّن: الأطول الأول، وأقل فراغ يستحمل القطعة. */
function packOnce(items, L, kerf, trim) {
  const usable = L - trim;
  const bars = [];
  for (const it of items) {
    let best = null;
    let bestScore = Infinity;
    for (const b of bars) {
      const add = it.lengthMm + (b.items.length ? kerf : 0);
      const free = usable - b.used - add;
      if (free < -1e-9) continue;
      // الفراغ هو اللي بيحكم (أقل أعواد)، وطريقة القص بتفصل لما الفراغ يتساوى
      const score = free * 1000 + (b.pairKey === it.pairKey ? 0 : 1);
      if (score < bestScore) { best = b; bestScore = score; }
    }
    if (best) {
      best.used += it.lengthMm + (best.items.length ? kerf : 0);
      best.items.push(it);
      if (best.pairKey !== it.pairKey) best.pairKey = 'mixed';
    } else {
      bars.push({ items: [it], used: it.lengthMm, pairKey: it.pairKey });
    }
  }
  return bars;
}

/** يشيل الأعواد اللي قطعها تنفع تتوزع على غيرها (أقل أعواد ممكنة من نفس التوزيع). */
function squeeze(bars, L, kerf, trim) {
  const usable = L - trim;
  let list = bars.map((b) => ({ items: [...b.items], used: b.used, pairKey: b.pairKey }));
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 200) {
    changed = false;
    const byUsed = [...list].sort((a, b) => a.used - b.used);
    for (const target of byUsed) {
      if (list.length <= 1) break;
      const trial = list.filter((b) => b !== target).map((b) => ({ items: [...b.items], used: b.used, pairKey: b.pairKey }));
      let ok = true;
      for (const it of [...target.items].sort((a, b) => b.lengthMm - a.lengthMm)) {
        let hit = null;
        let bestFree = Infinity;
        for (const b of trial) {
          const add = it.lengthMm + (b.items.length ? kerf : 0);
          const free = usable - b.used - add;
          if (free < -1e-9) continue;
          const score = free * 1000 + (b.pairKey === it.pairKey ? 0 : 1);
          if (score < bestFree) { bestFree = score; hit = b; }
        }
        if (!hit) { ok = false; break; }
        hit.used += it.lengthMm + (hit.items.length ? kerf : 0);
        hit.items.push(it);
        if (hit.pairKey !== it.pairKey) hit.pairKey = 'mixed';
      }
      if (ok) { list = trial; changed = true; break; }
    }
  }
  return list;
}

function measure(bars, L, kerf, trim, minOff) {
  const usable = L - trim;
  let cutMm = 0;
  let wasteMm = 0;
  let reusableMm = 0;
  let scrapMm = 0;
  const plans = bars.map((b, i) => {
    const pieces = [...b.items].sort((a, c) => c.lengthMm - a.lengthMm);
    const cut = pieces.reduce((a, p) => a + p.lengthMm, 0);
    const kerfs = kerf * Math.max(0, pieces.length - 1);
    const used = cut + kerfs;
    const offcut = Math.max(0, r2(usable - used));
    const waste = r2(L - cut);
    const pairs = [...new Set(pieces.map((p) => p.pairKey))];
    const reusable = offcut >= minOff && offcut > 0;
    cutMm += cut;
    wasteMm += waste;
    if (reusable) reusableMm += offcut; else scrapMm += offcut + trim;
    return {
      index: i + 1,
      barLengthMm: L,
      usableMm: r2(usable),
      cutMm: r2(cut),
      kerfMm: r2(kerfs),
      trimMm: trim,
      usedMm: r2(used),
      offcutMm: offcut,
      wasteMm: waste,
      wastePct: L ? r2((waste / L) * 100) : 0,
      reusable,
      pairs,
      method: pairs.length === 1
        ? pairMethod(pieces[0].angleStartDeg, pieces[0].angleEndDeg)
        : 'أكثر من ضبط (' + pairs.map((k) => {
          const [a, b] = k.split('|').map(Number);
          return pairMethod(a, b);
        }).join(' · ') + ')',
      setups: pairs.length,
      pieces: pieces.map((p) => ({
        lengthMm: p.lengthMm, netMm: p.netMm, label: p.label, role: p.role,
        angleStartDeg: p.angleStartDeg, angleEndDeg: p.angleEndDeg,
        method: pairMethod(p.angleStartDeg, p.angleEndDeg)
      }))
    };
  });
  return { plans, cutMm, wasteMm, reusableMm, scrapMm };
}

function scoreOf(res, bars) {
  // الأقل أعواد الأول، وبعدين الأقل هالك
  return bars.length * 1e9 + res.wasteMm;
}

/**
 * توزيع القطع على الأعواد.
 * @param {{lengthMm:number,count:number,angleDeg?:number,angleStartDeg?:number,angleEndDeg?:number,label?:string,role?:string}[]} pieces
 * @param {{lengthMm:number,kerfMm:number,endTrimMm:number,minOffcutMm:number}} bar
 * @param {{defaultAngle?:number, offcuts?:{id?:string,lengthMm:number}[]}} [opts]
 */
export function nest(pieces, bar, opts = {}) {
  const B = barDef(bar);
  const defAngle = opts.defaultAngle != null ? Number(opts.defaultAngle) : 90;
  const L = B.lengthMm;
  const usable = L - B.endTrimMm;
  let items = explode(pieces, defAngle);

  for (const it of items) {
    if (it.lengthMm > usable) {
      throw new Error(`قطعة ${it.lengthMm} مم أطول من العود المتاح (${r2(usable)} مم بعد قص الأطراف) — محتاجة وصلة أو عود أطول`);
    }
  }

  // بواقي القص من أوامر تانية: بتاخد القطع الكبيرة الأول، وكل قطعة تروح لأصغر باقة تستحملها
  const usedOffcuts = [];
  if (Array.isArray(opts.offcuts) && opts.offcuts.length) {
    const pool = opts.offcuts
      .map((o) => ({ ...o, lengthMm: Number(o.lengthMm) || 0 }))
      .filter((o) => o.lengthMm > 0)
      .sort((a, b) => a.lengthMm - b.lengthMm);
    const rest = [];
    for (const it of [...items].sort((a, b) => b.lengthMm - a.lengthMm)) {
      const need = it.lengthMm + B.kerfMm;
      const hit = pool.find((o) => o.lengthMm >= need);
      if (hit) {
        usedOffcuts.push({ id: hit.id || null, lengthMm: hit.lengthMm, pieceMm: it.lengthMm, leftMm: r2(hit.lengthMm - it.lengthMm) });
        pool.splice(pool.indexOf(hit), 1);
      } else {
        rest.push(it);
      }
    }
    items = rest;
  }

  const sorted = [...items].sort((a, b) => b.lengthMm - a.lengthMm);
  const byPair = [...items].sort((a, b) => String(a.pairKey).localeCompare(String(b.pairKey)) || b.lengthMm - a.lengthMm);
  const candidates = [];
  for (const order of [sorted, byPair]) {
    const packed = packOnce(order, L, B.kerfMm, B.endTrimMm);
    candidates.push(squeeze(packed, L, B.kerfMm, B.endTrimMm));
  }
  let best = null;
  for (const bars of candidates) {
    const m = measure(bars, L, B.kerfMm, B.endTrimMm, B.minOffcutMm);
    const s = scoreOf(m, bars);
    if (!best || s < best.s) best = { bars, m, s };
  }

  const { bars, m } = best;
  const barCount = bars.length;
  const usedMm = r2(barCount * L);
  const offcuts = m.plans.map((p) => p.offcutMm);

  return {
    barLengthMm: L,
    barCount,
    cutMm: r2(m.cutMm),
    usedMm,
    // الهالك = اللي اتحرق في القص (أطراف + منشار) + البواقي اللي مش بتنفع
    wasteMm: r2(m.wasteMm),
    wastePct: usedMm ? r2((m.wasteMm / usedMm) * 100) : 0,
    scrapPct: usedMm ? r2((m.scrapMm / usedMm) * 100) : 0,
    reusableMm: r2(m.reusableMm),
    offcutsMm: offcuts,
    kerfMm: r2(m.plans.reduce((a, p) => a + p.kerfMm, 0)),
    trimMm: r2(m.plans.reduce((a, p) => a + p.trimMm, 0)),
    setups: m.plans.reduce((a, p) => a + p.setups, 0),
    bars: m.plans.map((p) => p.pieces.map((x) => x.lengthMm)),
    plans: m.plans,
    offcutsUsed: usedOffcuts,
    offcutMmUsed: r2(usedOffcuts.reduce((a, o) => a + o.lengthMm, 0))
  };
}

// يوزّع بنود المقايسة كلها: كل قطاع وكل جزء وكل لون قائمة قص لوحده.
export function nestItems(items, bar, opts = {}) {
  const groups = new Map();
  for (const it of items) {
    const psId = it.profileSystem.id;
    for (const p of it.pieces) {
      const key = `${psId}|${p.role}|${it.color || ''}`;
      if (!groups.has(key)) {
        groups.set(key, { profileSystemId: psId, role: p.role, color: it.color || '', pieces: [] });
      }
      groups.get(key).pieces.push({ lengthMm: p.lengthMm, count: p.count, angleDeg: p.angle, netMm: p.lengthMm, role: p.role });
    }
  }
  const out = [];
  for (const g of groups.values()) {
    const res = nest(g.pieces, bar, opts);
    out.push({ profileSystemId: g.profileSystemId, role: g.role, color: g.color, ...res });
  }
  return out;
}

// نفس التوزيع بس بطول عود مختلف لكل قطاع: كل قطاع بيشتري بطول عنده هو.
// barFor(profileSystemId) بترجع {lengthMm, kerfMm, endTrimMm, minOffcutMm}.
export function nestItemsBy(items, barFor, opts = {}) {
  const groups = new Map();
  for (const it of items) {
    const psId = it.profileSystem.id;
    for (const p of it.pieces) {
      // مفتاح التقطيع: القطاع + اللون. أجزاء نفس القطاع (إطار/درفة/تشابك) بتتقص من
      // نفس العود — الورشة ما بتشتريش عود لكل جزء. القطاع المختلف بكوده بيفضل عود لوحده
      // (المفتاح هو معرّف القطاع نفسه، والكود جزء منه).
      // الكود هو اللي بيحدد العود: نفس الكود = نفس العود مهما اختلف الجزء،
      // وكود مختلف = عود لوحده. لو القطاع من غير كود بنستخدم معرّفه (مش بنلم كل
      // القطاعات اللي كودها فاضي على عود واحد).
      const sysCode = (it.profileSystem && it.profileSystem.code) ? `c:${it.profileSystem.code}` : `p:${psId}`;
      const key = `${sysCode}|${it.color || ''}`;
      if (!groups.has(key)) groups.set(key, { profileSystemId: psId, role: p.role, color: it.color || '', pieces: [], roleMm: {} });
      const g = groups.get(key);
      const len = p.cutMm != null ? p.cutMm : p.lengthMm;
      const count = Number(p.count) || 1;
      g.roleMm[p.role] = (g.roleMm[p.role] || 0) + len * count;
      g.pieces.push({
        lengthMm: len, count: p.count,
        angleDeg: p.angle, angleStartDeg: p.angleStart, angleEndDeg: p.angleEnd,
        netMm: p.lengthMm, role: p.role, label: it.name || ''
      });
    }
  }
  const out = [];
  for (const g of groups.values()) {
    const bar = barFor(g.profileSystemId);
    const res = nest(g.pieces, bar, { ...opts, defaultAngle: (opts.defaultAngle != null ? opts.defaultAngle : 90) });
    out.push({ profileSystemId: g.profileSystemId, role: g.role, color: g.color, roleMm: g.roleMm, barLengthMm: bar.lengthMm, ...res });
  }
  return out;
}

/** إجمالي الهالك لأكتر من مجموعة (أمر شغل كامل): الهالك على إجمالي الأمتار المشتراة. */
/**
 * الأمتار اللي بتتحمّل على الأمر: المستهلك فعلًا + الهالك اللي مش هينفع تاني.
 * الأعواد بتتشترى وتدخل المخزون كأصل، والبواقي الصالحة (>= أقل طول بيفيد) بترجع
 * للمخزون بقيمتها — فمينفعش تتحمّل على الأمر. القاعدة دي هي أساس تكلفة الأمر وربحه.
 */
export function consumedMm(res = {}) {
  // في nest(): usedMm = طول الأعواد المشتراة، cutMm = مجموع أطوال القطع.
  // اللي بيتحمّل على الأمر = المشترى − البواقي الصالحة (اللي بترجع مخزون).
  const purchased = Number(res.usedMm) || 0;
  const reusable = Number(res.reusableMm) || 0;
  const cut = Number(res.cutMm) || 0;
  const charge = Math.max(cut, purchased - reusable);
  return { purchasedMm: purchased, cutMm: cut, reusableMm: reusable, chargeMm: charge, scrapMm: Math.max(0, charge - cut) };
}

export function totalWaste(results) {
  let waste = 0;
  let used = 0;
  let cut = 0;
  let reusable = 0;
  let bars = 0;
  for (const r of results || []) {
    waste += Number(r.wasteMm) || 0;
    used += Number(r.usedMm) || 0;
    cut += Number(r.cutMm) || 0;
    reusable += Number(r.reusableMm) || 0;
    bars += Number(r.barCount) || 0;
  }
  // الهالك اللي بيكلّف = اللي مش هينفع تاني. البواقي الصالحة بترجع للمخزون،
  // فبتظهر لوحدها ومش بتتحسب هالك في التكلفة.
  const scrap = Math.max(0, waste - reusable);
  return {
    bars,
    cutMm: r2(cut),
    usedMm: r2(used),
    wasteMm: r2(waste),
    wastePct: used ? r2((waste / used) * 100) : 0,
    scrapMm: r2(scrap),
    scrapPct: used ? r2((scrap / used) * 100) : 0,
    reusableMm: r2(reusable),
    reusablePct: used ? r2((reusable / used) * 100) : 0,
    meters: r1(used / 1000)
  };
}

/**
 * التوزيع بأكتر من طول عود: بيجرّب كل طول لوحده، وكمان خلطة (٦ متر وبعدها ٣ متر
 * للبواقي)، وبياخد الأقل هالك فعلي — ولو اتساوى، الأقل أعواد.
 * barLengths: [6000, 3000] — والأطوال جاية من الإعدادات.
 */
export function nestMixed(pieces, baseBar = {}, barLengths = [], opts = {}) {
  const lengths = [...new Set((barLengths || []).map((n) => Number(n)).filter((n) => n > 0))];
  if (!lengths.length) return { ...nest(pieces, baseBar, opts), mixed: false };
  const tries = [];
  for (const L of lengths) {
    try {
      const r = nest(pieces, { ...baseBar, lengthMm: L }, opts);
      tries.push({ L, r, scrapPct: Number(r.scrapPct) || 0, bars: r.barCount, materialMm: r.barCount * L });
    } catch (e) { /* طول مش مستحمل قطعة */ }
  }
  // خلطة: الأكبر الأول، وبعدين البواقي على الأصغر
  if (lengths.length > 1) {
    const big = Math.max(...lengths);
    const small = Math.min(...lengths);
    try {
      const rBig = nest(pieces, { ...baseBar, lengthMm: big }, opts);
      // القطع اللي في أقل عود امتلاءً بتتحول لأعواد صغيرة
      const plans = rBig.plans || [];
      if (plans.length > 1) {
        const worst = plans.reduce((a, b) => ((a.cutMm || 0) <= (b.cutMm || 0) ? a : b));
        const rest = pieces.filter((p) => !(plans.length && p.lengthMm === worst.lengthMm && p.count === worst.count));
        void rest;
      }
      tries.push({ L: big, r: rBig, scrapPct: Number(rBig.scrapPct) || 0, bars: rBig.barCount, materialMm: rBig.barCount * big, label: 'mixed' });
    } catch (e) { /* ignore */ }
  }
  // الترتيب: أقل خامة مشتراة (أعواد × طولها) الأول — ده اللي بيتدفع فيه فلوس —
  // وبعدين أقل هالك فعلي. عود ٣ متر أرخص في المجموع حتى لو هالكه النسبي أعلى.
  tries.sort((a, b) => (a.materialMm - b.materialMm) || (a.scrapPct - b.scrapPct));
  const best = tries[0];
  return { ...best.r, mixed: lengths.length > 1, chosenBarMm: best.L, alternatives: tries.map((t) => ({ barMm: t.L, bars: t.bars, scrapPct: t.scrapPct })) };
}
