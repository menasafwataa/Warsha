// مقارنة البدائل: نفس الأمر بقطاع تاني أو لون تاني — بكام وتكلفته وربحه.
//
// الفكرة: العميل بيسأل «بكام لو بالقطاع التاني؟». البرنامج بياخد نفس الأمر ويحسبه بالبديل
// بنفس محرك الحساب (مفيش حسابات موازية)، وبيعرض الفرق جنب الأساس:
//   السعر للعميل، التكلفة، الربح، وسعر المتر — والفرق بين الأساس والبديل.
//
// مفيش «أرخص بديل» بيتحسب لوحده من غير ما تشوف التكلفة: البديل الأرخص للعميل ممكن يكون
// أقل ربح للورشة. الجدول بيعرض الاتنين، والقرار للورشة.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

/** القطاعات اللي تنفع لنوع الشغل ده. */
export function alternativeProfiles(settings = {}, unitType = null) {
  const systems = Object.entries(settings.profileSystems || {});
  return systems
    .filter(([, ps]) => !unitType || !ps.suits || ps.suits.includes(unitType) || ps.suits.length === 0)
    .map(([key, ps]) => ({ key, name: ps.name || key, vendor: ps.vendor || '', source: ps.source || '' }));
}

/** الألوان المتاحة (من جدول الألوان + أي لون مستخدم في المخزون). */
export function alternativeColours(settings = {}, stockColours = []) {
  const set = new Set(stockColours.filter(Boolean));
  for (const c of Array.isArray(settings.colors) ? settings.colors : []) {
    const k = c.key || c.name;
    if (k) set.add(k);
  }
  if (!set.size) set.add('أبيض');
  return [...set];
}

/** صف مقارنة من نتيجة حساب واحد. */
export function compareRow(label, computed = {}, extra = {}) {
  // computeOrder بيرجّع total و cost (كائن فيه total) و areaM2 — الأسماء القديمة كانت بتطلع أصفار
  const sale = computed.sale != null ? r2(num(computed.sale))
    : (computed.total != null ? r2(num(computed.total)) : null);
  const cost = computed.coreCost != null ? r2(num(computed.coreCost))
    : computed.costTotal != null ? r2(num(computed.costTotal))
    : (computed.cost && typeof computed.cost === 'object' ? r2(num(computed.cost.total)) : (computed.cost != null ? r2(num(computed.cost)) : null));
  const profit = sale != null && cost != null ? r2(sale - cost) : null;
  return {
    label,
    sale, cost, profit,
    perM2: computed.perM2 && computed.perM2.sale != null ? r2(num(computed.perM2.sale)) : null,
    areaM2: computed.areaM2 != null ? r2(num(computed.areaM2)) : (computed.billableM2 != null ? r2(num(computed.billableM2)) : null),
    missing: computed.missing || [],
    ...extra
  };
}

/**
 * جدول البدائل: الأساس + البدائل، وكل بديل بفرقه عن الأساس.
 * computeWith({ profileSystem, colour }) → نتيجة الحساب
 */
export function alternativesTable(baseComputed, options = [], computeWith = () => null, baseLabel = 'الأساس') {
  const base = compareRow(baseLabel, baseComputed);
  const rows = [base];
  for (const opt of options) {
    let computed = null;
    try { computed = computeWith(opt); } catch (e) { computed = null; }
    const label = opt.label || [opt.profileSystem && (opt.profileName || opt.profileSystem), opt.colour].filter(Boolean).join(' · ') || 'بديل';
    if (!computed) {
      rows.push({ label, sale: null, cost: null, profit: null, perM2: null, areaM2: null, missing: ['الحساب مش مكتمل'], ...opt, failed: true });
      continue;
    }
    const row = compareRow(label, computed, { ...opt });
    row.saleDelta = row.sale != null && base.sale != null ? r2(row.sale - base.sale) : null;
    row.costDelta = row.cost != null && base.cost != null ? r2(row.cost - base.cost) : null;
    row.profitDelta = row.profit != null && base.profit != null ? r2(row.profit - base.profit) : null;
    rows.push(row);
  }
  const viable = rows.filter((r) => !r.failed && r.profit != null);
  const bestProfit = viable.length ? viable.reduce((a, b) => (b.profit > a.profit ? b : a)) : null;
  const cheapest = viable.length ? viable.reduce((a, b) => (b.sale < a.sale ? b : a)) : null;
  return { base, rows, bestProfit, cheapest };
}
