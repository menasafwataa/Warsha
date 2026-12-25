// القص بزاوية: الطول المطلوب قصه = الطول الصافي + بدل الزاويه على كل طرف.
// الزاويه ٩٠ = قص مستقيم (بدل صفر). ٤٥ = نص عرض القطاع. ٢٢٫٥ = عرض القطاع × tan(٢٢٫٥).
// الزاويه وعرض القطاع وحسبة البدل كلها من الإعدادات (miter)، مفيش أرقام في الكود.

import { nest, totalWaste } from './nesting.js';
import { profileBar } from './profiles.js';

const r2 = (n) => Math.round(n * 100) / 100;

/** الزاويه في القايمة؟ بترجع تعريف الزاويه من الإعدادات أو خطأ. */
export function miterDef(settings, angleDeg) {
  const list = (settings.miter && settings.miter.angles) || [];
  const def = list.find((a) => Number(a.deg) === Number(angleDeg));
  if (!def) throw new Error(`زاوية قص غير معروفة: ${angleDeg}`);
  return def;
}

/** بدل الزاويه على الطرف الواحد بالمليمتر. */
export function miterAllowanceMm(settings, profileWidthMm, angleDeg) {
  const def = miterDef(settings, angleDeg);
  const w = Number(profileWidthMm);
  if (!(w > 0)) throw new Error('عرض القطاع لازم أكبر من صفر');
  if (def.kind === 'straight') return 0;              // ٩٠: قص مستقيم
  const factor = def.factor != null ? def.factor : Math.tan((Number(def.deg) * Math.PI) / 180);
  return r2((w / 2) * factor);
}

/**
 * سماحية القص لكل طرف بالمليمتر — رقم الورشة من الإعدادات، وفاضي أو صفر = مفيش زيادة.
 * مفيش رقم بيتخترع هنا: جداول التكسيم بتدي مقاس القطعة النهائي، وسماكة المنشار وقص
 * الأطراف بيتحسبوا لوحدهم في التقطيع (bar.kerfMm و bar.endTrimMm).
 */
export function trimAllowanceMm(settings) {
  const mm = Number(settings && settings.cut && settings.cut.trimPerSideMm);
  return Number.isFinite(mm) && mm > 0 ? r2(mm) : 0;
}

/** الطول المطلوب قصه لقطعة: صافي + بدل الزاويه على الطرفين + سماحية القص لكل طرف. */
export function cutLengthMm(settings, netMm, profileWidthMm, angleDeg) {
  const net = Number(netMm);
  if (!(net > 0)) throw new Error('الطول الصافي لازم أكبر من صفر');
  return r2(net + 2 * miterAllowanceMm(settings, profileWidthMm, angleDeg) + 2 * trimAllowanceMm(settings));
}

/**
 * قايمة القص لأمر شغل: كل قطعة بطولها الصافي وزاويتها والطول المطلوب قصه،
 * ومجموع الأمتار المطلوبة والهالك — تتطبع أو تتشير للورشة.
 */
export function cutList(rows, settings) {
  const defAngle = (settings.miter && settings.miter.defaultAngle) || 90;
  const out = [];
  for (const row of rows) {
    const angle = row.angleDeg != null ? row.angleDeg : defAngle;
    const width = row.profileWidthMm != null ? row.profileWidthMm
      : ((settings.miter && settings.miter.profileWidthMm) || 0);
    const net = Number(row.netMm);
    const cut = cutLengthMm(settings, net, width, angle);
    out.push({
      label: row.label || '', role: row.role || '', profileSystem: row.profileSystem || '',
      // اللون جزء من هوية القطعة: من غيره البواكي والأعواد بتتجمّع مع بعضها والألوان بتختلط
      color: row.color || '',
      psId: row.psId || '', netMm: r2(net), angleDeg: Number(angle), profileWidthMm: r2(width),
      allowanceMm: r2(cut - net), trimMm: trimAllowanceMm(settings), cutMm: cut,
      count: Number(row.count) || 1
    });
  }
  const totalCutM = r2(out.reduce((a, r) => a + (r.cutMm * r.count) / 1000, 0));
  const totalNetM = r2(out.reduce((a, r) => a + (r.netMm * r.count) / 1000, 0));

  // الأعواد من نفس محرك التقطيع: كل قطاع بطول عوده، وكل عود بطريقة قصه وهالكه.
  const groups = new Map();
  for (const r of out) {
    const ps = (settings.profileSystems || {})[r.psId] || {};
    // مفتاح القص: كود القطاع + اللون. أجزاء نفس القطاع بتتقص من نفس العود
    // (الحلق والدرفة والتشابك من نفس العود) — القطاع بكود مختلف عود لوحده.
    const sysCode = ps.code ? `c:${ps.code}` : `p:${r.psId}`;
    const key = `${sysCode}|${r.color || ''}`;
    if (!groups.has(key)) {
      groups.set(key, {
        psId: r.psId, role: r.role, color: r.color || '', roles: [], roleMm: {},
        psName: ps.name || r.psId || '', bar: profileBar(settings, ps), pieces: []
      });
    }
    const g = groups.get(key);
    if (!g.roles.includes(r.role)) g.roles.push(r.role);
    g.roleMm[r.role] = (g.roleMm[r.role] || 0) + (Number(r.cutMm) || 0) * (Number(r.count) || 1);
    g.pieces.push({
      lengthMm: r.cutMm, count: r.count, angleDeg: r.angleDeg,
      netMm: r.netMm, label: r.label, role: r.role
    });
  }
  const packs = [];
  for (const g of groups.values()) {
    let res;
    try {
      res = nest(g.pieces, g.bar, { defaultAngle: defAngle });
    } catch (e) {
      res = { barCount: 0, wastePct: 0, wasteMm: 0, usedMm: 0, cutMm: 0, reusableMm: 0, scrapMm: 0, scrapPct: 0, reusablePct: 0, plans: [], error: e.message, barLengthMm: g.bar.lengthMm };
    }
    packs.push({
      psId: g.psId, role: g.role, color: g.color, roles: g.roles, roleMm: g.roleMm, psName: g.psName,
      barLengthMm: g.bar.lengthMm, error: res.error || null, ...res
    });
  }
  const tot = totalWaste(packs);
  return {
    rows: out, totalCutM, totalNetM, allowanceM: r2(totalCutM - totalNetM),
    bars: tot.bars,
    barLengthMm: (packs[0] && packs[0].barLengthMm) || (settings.bar || {}).lengthMm || 6000,
    wastePct: tot.wastePct, wasteMm: tot.wasteMm, reusableMm: tot.reusableMm, usedMm: tot.usedMm,
    // الهالك اللي بيكلّف (مش هينفع تاني) والبواقي الصالحة — كل واحد بنسبته.
    // قبل كده الشاشة كانت بتقرا scrapPct مش موجود فيطلع «بواقي ٠٪» و«هالك فعلي ٤٨٪».
    scrapMm: tot.scrapMm, scrapPct: tot.scrapPct, reusablePct: tot.reusablePct,
    meters: tot.meters,
    setups: packs.reduce((a, p) => a + (p.setups || 0), 0),
    packs
  };
}
