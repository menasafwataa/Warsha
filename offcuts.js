// بواقي القص (البواكي): اللي بيفضل من العود بعد القص، بيتسجل ويتعرض الأول في الأمر اللي بعده.
//
// القاعدة: الباقة بتتسجل لو طولها ≥ الحد (٥٠ سم افتراضيًا)، والحد رقم في الإعدادات
// (settings.cut.minOffcutMm) مش مثبت في الكود — الورشة تقدر تغيّره من شاشة الإعدادات.
// الباقة بتنفع لأمر تاني بنفس القطاع والجزء واللون، والاختيار بيدور على أقصر باقة تكفي
// (عشان الكبيرة تفضل لأمر كبير) ولو اتساوى الطول الأقدم بياخد الأولوية.
//
// الباقة اللي اتستخدمت بتتعلّم بـ usedBy = رقم أمر الشغل، فما تتعرضش تاني.

export const MIN_OFFCUT_MM = 500;

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** الحد الأدنى لطول الباقة اللي تستاهل تتسجل (مم). */
export function minOffcutMm(settings = {}) {
  const v = num((settings.cut || {}).minOffcutMm, MIN_OFFCUT_MM);
  return v > 0 ? v : MIN_OFFCUT_MM;
}

export function keepOffcut(lengthMm, settings = {}) {
  return num(lengthMm) >= minOffcutMm(settings);
}

/**
 * من نتيجة تقطيع أمر شغل، البواكي اللي تستاهل تتسجل.
 * bars = صفوف الأعواد من نتيجة التقطيع (فيها offcutUsableMm و group).
 * groups = مجموعات الحصر، عشان نعرف القطاع والجزء واللون.
 */
export function offcutsToRecord(bars = [], groups = [], settings = {}, ctx = {}) {
  const min = minOffcutMm(settings);
  const out = [];
  for (const b of bars) {
    const len = num(b.offcutUsableMm);
    if (len < min) continue;
    // المطابقة بمفتاح المجموعة اللي cutMap نفسه بيستخدمه (psName)، مش بـ label:
    // كان label بيختلف عن psName (فيها الكود) فالبواكي ما كانتش بتتطابق أبدًا — ٤,٥٥٥ ج بواقي ضايعة.
    const g = groups.find((x) => `${x.psName || x.label} · ${x.roleName}${x.color ? ' · ' + x.color : ''}` === b.group
      || `${x.label} · ${x.roleName}${x.color ? ' · ' + x.color : ''}` === b.group);
    if (!g) continue;
    out.push({
      profileSystem: g.profileSystem || g.psId || '',
      role: g.role,
      roleName: g.roleName || '',
      color: g.color || '',
      lengthMm: Math.round(len),
      barLengthMm: num(b.barLengthMm, 0) || null,
      orderId: ctx.orderId || null,
      date: ctx.date || '',
      fromBar: b.index || null
    });
  }
  return out;
}

/** الباقات المتاحة لأمر: نفس القطاع والجزء واللون، ومش مستخدمة. */
export function usableOffcuts(pool = [], want = {}) {
  return pool.filter((o) => !o.usedBy
    && o.profileSystem === want.profileSystem
    && o.role === want.role
    && (o.color || '') === (want.color || ''));
}

/**
 * اختيار الباقة اللي تغطي الطول المطلوب: أقصر باقة كفاية، ولو في أكتر من واحدة بنفس الطول
 * الأقدم الأول. لو مفيش باقة كفاية → null (يعني القطعة دي بتتقص من عود جديد).
 */
export function offerOffcut(needMm, pool = [], opts = {}) {
  const need = num(needMm) + num(opts.kerfMm);
  const ok = pool.filter((o) => !o.usedBy && num(o.lengthMm) >= need);
  ok.sort((a, b) => (num(a.lengthMm) - num(b.lengthMm)) || String(a.date || '').localeCompare(String(b.date || '')));
  return ok[0] || null;
}

/** كل الباقات المتاحة مرتبة حسب الأولوية اللي بيتعرض بيها. */
export function offerQueue(pieces = [], pool = [], opts = {}) {
  const left = [...pool];
  const picks = [];
  const misses = [];
  const sorted = [...pieces].sort((a, b) => num(b.lengthMm) - num(a.lengthMm));
  for (const p of sorted) {
    const pick = offerOffcut(p.lengthMm, left, opts);
    if (!pick) { misses.push(p); continue; }
    picks.push({ piece: p, offcut: pick });
    left.splice(left.indexOf(pick), 1);
  }
  return { picks, misses, rest: left };
}

/** تعليم الباقات المستخدمة بأمر شغل. */
export function markOffcutsUsed(offcuts = [], ids = [], orderId, date = '') {
  const set = new Set(ids || []);
  return offcuts.map((o) => (set.has(o.id) ? { ...o, usedBy: orderId, usedDate: date } : o));
}

/** ملخّص البواكي للشاشة. */
export function offcutStats(offcuts = [], settings = {}) {
  const free = offcuts.filter((o) => !o.usedBy);
  const min = minOffcutMm(settings);
  return {
    free: free.length,
    used: offcuts.length - free.length,
    totalMm: free.reduce((a, o) => a + num(o.lengthMm), 0),
    minMm: min,
    belowMin: free.filter((o) => num(o.lengthMm) < min).length
  };
}
