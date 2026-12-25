// مقارنة أسعار الموردين: كل مورد بيسجّل سعره للقطاع (بالعود أو بالكيلو)،
// والبرنامج بيحوّل السعرين لسعر المتر عشان المقارنة تبقى على نفس الأساس،
// ويقول مين الأرخص والفرق بالنسبة المئوية، ويقترح توزيع النواقص على الأرخص.
// الحساب كله أوف لاين على أسعار مسجّلة — مفيش سعر بيتخترع.
import { weightPerM } from './profiles.js';

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const r1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

/** طول العود بالمتر للقطاع (طوله هو، وإلا طول الورشة العام). */
export function barMeters(profile = {}, settings = {}) {
  const own = Number(profile.barLengthMm);
  const base = Number((settings.bar || {}).lengthMm);
  const mm = own > 0 ? own : (base > 0 ? base : 6000);
  return mm / 1000;
}

/**
 * سعر المتر من سعر مورد: بالعود ÷ طول العود، وإلا بالكيلو × وزن المتر.
 * بيرجع { perM, basis } — وperM فاضي لو السعر أو الوزن مش متسجل (مش صفر مخترع).
 */
export function pricePerMeter(price = {}, profile = {}, settings = {}, role = 'frame') {
  const barM = barMeters(profile, settings);
  const perBar = Number(price.pricePerBar);
  if (perBar > 0) return { perM: r2(perBar / barM), basis: 'bar', barMeters: barM };
  const perKg = Number(price.pricePerKg);
  const kgPerM = weightPerM(profile, role);
  if (perKg > 0 && kgPerM > 0) return { perM: r2(perKg * kgPerM), basis: 'kg', kgPerM };
  if (perKg > 0) return { perM: null, basis: 'kg', why: 'وزن المتر مش متسجل' };
  return { perM: null, basis: 'none', why: 'السعر مش متسجل' };
}

/** سعر مورد لقطاع: الجزء بالجزء لو مسجّل، وإلا سعر القطاع كله (زي أمر الشراء). */
export function priceRowFor(prices = [], supplierId, profileSystem, role = '*') {
  return (prices || []).find((p) => p && p.supplierId === supplierId && p.profileSystem === profileSystem
    && (p.role === role || p.role === '*')) || {};
}

/** كل موردين القطاع بسعر المتر والفرق عن الأرخص. */
export function compareSuppliers({ suppliers = [], prices = [], profiles = {}, settings = {} } = {}) {
  const out = [];
  for (const [id, ps] of Object.entries(profiles || {})) {
    const rows = [];
    for (const s of suppliers || []) {
      const price = priceRowFor(prices, s.id, id);
      const calc = pricePerMeter(price, ps, settings);
      rows.push({
        supplierId: s.id,
        supplierName: s.name || '',
        pricePerBar: Number(price.pricePerBar) > 0 ? Number(price.pricePerBar) : null,
        pricePerKg: Number(price.pricePerKg) > 0 ? Number(price.pricePerKg) : null,
        perM: calc.perM,
        basis: calc.basis,
        why: calc.why || ''
      });
    }
    const priced = rows.filter((r) => r.perM > 0).sort((a, b) => a.perM - b.perM);
    const cheapest = priced[0] || null;
    for (const r of rows) {
      r.cheapest = !!(cheapest && r.supplierId === cheapest.supplierId);
      r.diffPct = cheapest && r.perM > 0 ? r1(((r.perM - cheapest.perM) / cheapest.perM) * 100) : null;
    }
    out.push({
      profileSystem: id,
      name: ps.name || id,
      rows,
      cheapestId: cheapest ? cheapest.supplierId : null,
      cheapestPerM: cheapest ? cheapest.perM : null,
      spreadPct: priced.length > 1 ? r1(((priced[priced.length - 1].perM - priced[0].perM) / priced[0].perM) * 100) : null,
      pricedCount: priced.length
    });
  }
  return out.sort((a, b) => (b.spreadPct || 0) - (a.spreadPct || 0) || String(a.name).localeCompare(String(b.name), 'ar'));
}

/**
 * توزيع النواقص على الأرخص: كل بند (قطاع + جزء) بيروح للمورد اللي سعره أقل.
 * بيرجع أوامر لكل مورد + assignment جاهز لأمر الشراء + الفرق عن الأغلى.
 */
export function cheapestSplit({ needs = [], suppliers = [], prices = [], profiles = {}, settings = {} } = {}) {
  const orders = new Map();
  const unpriced = [];
  const assignment = {};
  let total = 0;
  let worstTotal = 0;
  for (const need of needs || []) {
    const bars = Number(need.barsToBuy) || 0;
    if (!(bars > 0)) continue;
    const ps = (profiles || {})[need.profileSystem] || {};
    const role = need.role || 'frame';
    const options = [];
    for (const s of suppliers || []) {
      const price = priceRowFor(prices, s.id, need.profileSystem, role);
      const calc = pricePerMeter(price, ps, settings, role);
      if (!(calc.perM > 0)) continue;
      const perBar = Number(price.pricePerBar);
      const amount = perBar > 0 ? r2(bars * perBar) : r2(bars * barMeters(ps, settings) * calc.perM);
      options.push({ supplierId: s.id, supplierName: s.name || '', perM: calc.perM, amount, pricePerBar: perBar > 0 ? perBar : null });
    }
    if (!options.length) { unpriced.push(need); continue; }
    options.sort((a, b) => a.amount - b.amount || a.perM - b.perM);
    const best = options[0];
    total = r2(total + best.amount);
    worstTotal = r2(worstTotal + options[options.length - 1].amount);
    assignment[`${need.profileSystem}|${role}`] = best.supplierId;
    if (!orders.has(best.supplierId)) {
      orders.set(best.supplierId, { supplierId: best.supplierId, supplierName: best.supplierName, lines: [], bars: 0, amount: 0 });
    }
    const o = orders.get(best.supplierId);
    o.lines.push({
      profileSystem: need.profileSystem, profileName: need.profileName || ps.name || need.profileSystem,
      role, roleName: need.roleName || '', color: need.color || '',
      bars, pricePerBar: best.pricePerBar, perM: best.perM, amount: best.amount,
      suppliersPriced: options.length
    });
    o.bars += bars;
    o.amount = r2(o.amount + best.amount);
  }
  return {
    orders: [...orders.values()],
    assignment,
    total,
    worstTotal,
    saving: r2(worstTotal - total),
    savingPct: worstTotal > 0 ? r1(((worstTotal - total) / worstTotal) * 100) : 0,
    unpriced
  };
}

/**
 * خيارات الموردين لبند واحد في أمر الشراء: كل مورد مسجّل سعره، بسعر العود والمتر والإجمالي،
 * والفرق عن الأرخص بالجنيه والنسبة. المورد اللي سعره مش متسجل بيتقال عليه كده — مش صفر، ومش داخل المقارنة.
 * المورد المختار حاليًا (assignedId) بيتعلّم، والفرق بيتحسب بالنسبة له.
 */
export function needSupplierOptions({ need = {}, suppliers = [], prices = [], profiles = {}, settings = {}, assignedId = null } = {}) {
  const bars = Number(need.barsToBuy) || 0;
  const ps = (profiles || {})[need.profileSystem] || {};
  const role = need.role || 'frame';
  const options = [];
  const unpriced = [];
  for (const s of suppliers || []) {
    const price = priceRowFor(prices, s.id, need.profileSystem, role);
    const calc = pricePerMeter(price, ps, settings, role);
    if (!(calc.perM > 0)) { unpriced.push({ supplierId: s.id, supplierName: s.name || '', why: calc.why || 'السعر مش متسجل' }); continue; }
    const perBar = Number(price.pricePerBar) > 0 ? Number(price.pricePerBar) : null;
    const barM = barMeters(ps, settings);
    // سعر العود على أساس واحد: سعر العود المسجّل، أو سعر المتر × طول العود
    const perBarEquiv = perBar != null ? perBar : r2(calc.perM * barM);
    const amount = r2(bars * perBarEquiv);
    options.push({ supplierId: s.id, supplierName: s.name || '', perM: calc.perM, perBar, perBarEquiv, amount, basis: calc.basis });
  }
  options.sort((a, b) => a.amount - b.amount || a.perM - b.perM);
  const best = options[0] || null;
  for (const o of options) {
    o.cheapest = !!best && o.supplierId === best.supplierId;
    o.diffAmount = best ? r2(o.amount - best.amount) : null;
    o.diffPct = best && best.amount > 0 ? r1(((o.amount - best.amount) / best.amount) * 100) : null;
  }
  const chosen = options.find((o) => o.supplierId === assignedId) || null;
  return {
    key: `${need.profileSystem}|${role}`,
    profileSystem: need.profileSystem, profileName: need.profileName || ps.name || need.profileSystem,
    role, roleName: need.roleName || '', color: need.color || '', bars,
    options, unpriced,
    cheapestId: best ? best.supplierId : null,
    cheapestAmount: best ? best.amount : null,
    cheapestPerBar: best ? best.perBarEquiv : null,
    assignedId: assignedId || null,
    assignedAmount: chosen ? chosen.amount : null,
    savingVsAssigned: chosen && best ? r2(chosen.amount - best.amount) : null,
    savingPctVsAssigned: chosen && best && chosen.amount > 0 ? r1(((chosen.amount - best.amount) / chosen.amount) * 100) : null
  };
}
