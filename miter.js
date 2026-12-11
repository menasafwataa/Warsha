// القص بزاوية: الطول المطلوب قصه = الطول الصافي + بدل الزاويه على كل طرف.
// الزاويه ٩٠ = قص مستقيم (بدل صفر). ٤٥ = نص عرض القطاع. ٢٢٫٥ = عرض القطاع × tan(٢٢٫٥).
// الزاويه وعرض القطاع وحسبة البدل كلها من الإعدادات (miter)، مفيش أرقام في الكود.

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

/** سماحية القص لكل طرف بالمليمتر (من الإعدادات، الافتراضي ٥ سم). */
export function trimAllowanceMm(settings) {
  const cm = (settings && settings.cut && settings.cut.trimPerSideCm != null) ? Number(settings.cut.trimPerSideCm) : 5;
  return r2((cm > 0 ? cm : 0) * 10);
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
  const bar = settings.bar || { lengthMm: 6000 };
  const out = [];
  for (const row of rows) {
    const angle = row.angleDeg != null ? row.angleDeg : ((settings.miter && settings.miter.defaultAngle) || 90);
    const width = row.profileWidthMm != null ? row.profileWidthMm
      : ((settings.miter && settings.miter.profileWidthMm) || 0);
    const net = Number(row.netMm);
    const cut = cutLengthMm(settings, net, width, angle);
    out.push({
      label: row.label || '', role: row.role || '', profileSystem: row.profileSystem || '',
      netMm: r2(net), angleDeg: Number(angle), profileWidthMm: r2(width),
      allowanceMm: r2(cut - net), trimMm: trimAllowanceMm(settings), cutMm: cut,
      count: Number(row.count) || 1
    });
  }
  const totalCutM = r2(out.reduce((a, r) => a + (r.cutMm * r.count) / 1000, 0));
  const totalNetM = r2(out.reduce((a, r) => a + (r.netMm * r.count) / 1000, 0));
  const bars = bar.lengthMm > 0 ? Math.ceil((totalCutM * 1000) / bar.lengthMm) : 0;
  return { rows: out, totalCutM, totalNetM, allowanceM: r2(totalCutM - totalNetM), bars, barLengthMm: bar.lengthMm };
}
