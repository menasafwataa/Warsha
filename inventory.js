// الجرد الفعلي وتسوية المخزون + حد أدنى.
//
// الجرد مستند: تاريخ + عدّ فعلي لكل قطاع/جزء/لون. الفرق بين المعدود والمحسوب بيتحول لمستند
// تسوية (زيادة أو نقص)، والرصيد بعد كده = المستندات + التسويات — مفيش رقم بيتعدّل في مكانه.
//
// الحد الأدنى لكل قطاع/جزء في الإعدادات (settings.stock.min)، والتنبيه بيحسب الناقص
// = الحد الأدنى − الرصيد.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const keyOf = (g) => `${g.profileSystem}|${g.role || 'frame'}|${g.color || ''}`;

/** مستند جرد: كل سطر عدّ فعلي. */
export function countRecord({ date, lines, note, warehouseId } = {}) {
  // الخانة الفاضية = «السطر مش في الجرد»، مش صفر. قبل كده الفاضي كان بيتحول ٠
  // وبيتعمل تسوية بالسالب على كل سطر ما اتلمسش (٧٧ عود بقوا ٣٨ في جرد واحد).
  // «عدّيت صفر» لسه ممكن — بس لما حد يكتب ٠ بنفسه.
  const rows = (lines || [])
    .filter((l) => l && l.counted != null && String(l.counted).trim() !== '')
    .map((l) => {
      // v720: الرقم ممكن يتكتب بالأرقام العربية-الهندية (٤) — Number() بترجّع NaN فكانت بترمي استثناء وتوقّع الشاشة
      const raw = String(l.counted).trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/٫/g, '.').replace(/[٬,]/g, '');
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) throw new Error('الجرد لازم رقم ٠ أو أكتر');
      return { profileSystem: l.profileSystem, role: l.role || 'frame', color: l.color || '', counted: n };
    })
    .filter((l) => l.profileSystem);
  return {
    id: uid('cnt'),
    kind: 'count',
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    lines: rows,
    note: note || '',
    // الجرد بيخص مستودع واحد: عدّ الفرع مايخصمش من الرئيسي
    warehouseId: warehouseId || 'wh-main',
    savedAt: new Date().toISOString()
  };
}

/**
 * فرق الجرد: المعدود مقابل المحسوب من المستندات.
 * balances = نتيجة stockBalances (فيها barsLeft).
 */
export function countDiff(balances = [], count = {}) {
  const map = new Map(balances.map((b) => [keyOf(b), b]));
  return (count.lines || []).map((l) => {
    const b = map.get(keyOf(l)) || { barsLeft: 0 };
    const computed = Number(b.barsLeft) || 0;
    return {
      profileSystem: l.profileSystem, role: l.role, color: l.color,
      computed, counted: l.counted, difference: r2(l.counted - computed)
    };
  });
}

/** التسويات اللي بتتسجل من الجرد: الفروق اللي مش صفر بس. */
export function adjustmentsFromCount(count, balances = []) {
  return countDiff(balances, count)
    .filter((d) => d.difference !== 0)
    .map((d) => ({
      id: uid('adj'),
      kind: 'adjust',
      countId: count.id,
      date: count.date,
      profileSystem: d.profileSystem, role: d.role, color: d.color,
      bars: d.difference,
      // التسوية بتفضل على نفس المستودع اللي اتجرد
      warehouseId: count.warehouseId || 'wh-main',
      note: (count.note && String(count.note).trim()) || (d.difference > 0 ? 'زيادة من جرد' : 'نقص من جرد'),
      savedAt: new Date().toISOString()
    }));
}

// v724: الحد الأدنى لكل قطاع/جزء — مش لكل لون. قبل كده الحفظ كان بيكتب المفتاح
// من غير اللون والقراية بتدور على المفتاح باللون، فخانة «حد أدنى» كانت تفضل فاضية دايمًا.
export const minKeyOf = (g) => `${g.profileSystem}|${g.role || 'frame'}`;

/** الحد الأدنى: من الإعدادات، وإلا صفر (مفيش تنبيه). */
export function minOf(settings = {}, g) {
  const min = (settings.stock && settings.stock.min) || {};
  const k = minKeyOf(g);
  const v = min[k] != null ? min[k] : min[keyOf(g)];
  return Number(v) || 0;
}

export function setMin(settings, g, bars) {
  settings.stock = settings.stock || {};
  settings.stock.min = settings.stock.min || {};
  const k = minKeyOf(g);
  const v = Number(bars) || 0;
  if (v > 0) settings.stock.min[k] = v; else delete settings.stock.min[k];
  return settings.stock.min;
}

/** اللي تحت الحد الأدنى: كام ناقص عشان يوصل للحد. */
export function lowStock(balances = [], settings = {}) {
  return balances
    .map((b) => {
      const min = minOf(settings, b);
      return { ...b, min, short: r2(Math.max(0, min - (Number(b.barsLeft) || 0))) };
    })
    .filter((b) => b.min > 0 && b.short > 0)
    .sort((a, b) => b.short - a.short);
}

/** آخر جرد: للعرض على الشاشة. */
export function lastCount(counts = []) {
  return [...counts].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0] || null;
}
