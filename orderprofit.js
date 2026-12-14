// أرباح أمر الشغل: البيع − (خامات + مصنعية + تركيب + دهان + أجور صنايعية + مصاريف) − مرتجع البيع.
// كل رقم من مستند أو من إعدادات مسجلة. أي جزء مش معروف، الربح بيبقى «مش معروف» — مش صفر.
import { computeOrder } from './model.js';

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const r2 = (n) => Math.round(n * 100) / 100;

/** مرتجعات البيع المربوطة بالأمر. */
export function saleReturnsForOrder(returns = [], orderId) {
  const rows = (returns || []).filter((r) => r && r.kind === 'sale' && r.orderId === orderId);
  const known = rows.every((r) => r.amount != null);
  return { total: r2(rows.reduce((a, r) => a + num(r.amount), 0)), count: rows.length, known };
}

export function orderProfit({ order = {}, settings = {}, returns = [], paintingBatches = [] } = {}) {
  const c = computeOrder(order, settings);
  const cost = (c && c.cost) || null;
  const parts = (cost && cost.labourParts) || { fabrication: 0, install: 0, paint: 0 };
  const mats = cost
    ? r2(num(cost.aluminium) + num(cost.sheets) + num(cost.glass) + num(cost.accessories))
    : null;
  const sale = c && c.total != null ? num(c.total) : (order.total != null ? num(order.total) : null);
  // البيع جاي من تقدير (تكلفة + هامش) مش من سعر متسجل؟ لازم يبان، عشان الربح كمان تقديري
  const saleEstimated = !!(c && c.priceEstimate);
  const ret = saleReturnsForOrder(returns, order.id);
  const netSale = sale == null ? null : r2(sale - ret.total);
  // دهان بالمستندات (دفعات الدهان المرسلة للمورد) — مكانه محفوظ ومحسوب بصفر
  // لحد ما يتقرر يدخل في التكلفة ولا يفضل مصروف عام. التوصيلة واحدة لما يتقرر.
  const painting = r2((paintingBatches || []).filter((b) => b && b.orderId === order.id)
    .reduce((a, b) => a + num(b.cost), 0));
  const paintingPending = true;
  const costTotal = cost ? r2(num(cost.total) + painting) : null;
  const known = !!(cost && cost.known !== false && sale != null && ret.known);
  return {
    sale, netSale, saleEstimated,
    materials: mats,
    aluminium: cost ? num(cost.aluminium) : null,
    waste: cost && cost.waste ? num(cost.waste.amount) : null,
    sheets: cost ? num(cost.sheets) : null,
    glass: cost ? num(cost.glass) : null,
    accessories: cost ? num(cost.accessories) : null,
    fabrication: num(parts.fabrication),
    install: num(parts.install),
    paint: num(parts.paint),
    wages: cost ? num(cost.wages) : null,
    extras: cost ? num(cost.extras) : null,
    costTotal,
    paintingBatches: painting,
    paintingPending,
    returns: ret.total, returnsCount: ret.count, returnsKnown: ret.known,
    profit: known ? r2(netSale - costTotal) : null,
    marginPct: known && netSale > 0 ? Math.round(((netSale - costTotal) / netSale) * 1000) / 10 : null,
    known,
    missing: cost && Array.isArray(cost.missing) ? cost.missing.slice() : [],
    saleKnown: sale != null
  };
}
