// أرباح أمر الشغل: البيع − (خامات + مصنعية + تركيب + دهان + أجور صنايعية + مصاريف) − مرتجع البيع.
// كل رقم من مستند أو من إعدادات مسجلة. أي جزء مش معروف، الربح بيبقى «مش معروف» — مش صفر.
import { computeOrder } from './model.js';
import { batchCost, batchProgress } from './painting.js';
import { accessoryIssueCost } from './accessories.js';
import { wageSplit } from './workers.js';
import { remakeCost } from './remake.js';

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const r2 = (n) => Math.round(n * 100) / 100;

/** مرتجعات البيع المربوطة بالأمر. */
export function saleReturnsForOrder(returns = [], orderId) {
  const rows = (returns || []).filter((r) => r && r.kind === 'sale' && r.orderId === orderId);
  const known = rows.every((r) => r.amount != null);
  return { total: r2(rows.reduce((a, r) => a + num(r.amount), 0)), count: rows.length, known };
}

/**
 * تكلفة دفعة دهان لأمر الشغل.
 * batchCost بيحاسب المقبول بس (اللي رجع من الدهان) — صح للمحاسبة، بس أمر لسه
 * عند الدهان كان بيطلع تكلفة دهان صفر. هنا بنحاسب المرسل قبل الرجوع، والمقبول بعده.
 */
export function paintingCostOfBatch(batch = {}, returns = []) {
  const p = batchProgress(batch, returns);
  const hasReturns = (returns || []).some((r) => r && r.batchId === batch.id);
  if (hasReturns || p.accepted > 0) return batchCost(batch, returns).amount;
  const bars = num(p.sent);
  if (!(bars > 0)) return 0;
  if (batch.pricePerBar != null) return r2(bars * num(batch.pricePerBar));
  if (batch.pricePerKg != null && num(batch.kgPerBar) > 0) return r2(bars * num(batch.kgPerBar) * num(batch.pricePerKg));
  return null;
}

/**
 * أجور الأمر: الحركات المربوطة بأمر شغل في سجل الأجور (state.wages) هي المصدر،
 * وأي أجور محفوظة على الأمر نفسه بتتضاف من غير تكرار. قبل كده wageSplit كانت
 * مستوردة ومش بتتنادى، فأجور الأمر ماكانتش بتدخل التكلفة والربح يطلع أعلى من الحقيقة.
 */
export function orderWagesOf(order = {}, wageEntries = [], settings = {}) {
  const own = Array.isArray(order.wages) ? order.wages : [];
  if (!order.id) return own;
  const split = wageSplit(wageEntries, settings);
  const linked = split.byOrder[order.id] || [];
  const seen = new Set(own.map((w) => w && w.id).filter(Boolean));
  return [...own, ...linked.filter((w) => !w.id || !seen.has(w.id))];
}

export function orderProfit({
  order = {}, settings = {}, returns = [], paintingBatches = [], paintingReturns = [],
  accessoryIssues = [], accessoryDeliveries = [], accessoryNeeds = [], wageEntries = [], remakes = []
} = {}) {
  const wages = orderWagesOf(order, wageEntries, settings);
  // الأمر المحفوظ بيخزّن الخصم في discount/discountAmount، وcomputeOrder بيقرا
  // discountType/discountValue — فكان الخصم بيتلغى والربح يطلع أعلى بقيمته.
  const draft = { ...order };
  const disc = order && order.discount && typeof order.discount === 'object' ? order.discount : null;
  if (disc && draft.discountType == null && draft.discountValue == null) {
    draft.discountType = disc.type === 'pct' ? 'pct' : 'amount';
    draft.discountValue = disc.type === 'pct' ? disc.value : (order.discountAmount != null ? order.discountAmount : disc.value);
  }
  if (wages.length) draft.wages = wages;
  const c = computeOrder(draft, settings);
  const cost = (c && c.cost) || null;
  const parts = (cost && cost.labourParts) || { fabrication: 0, install: 0, paint: 0 };
  // الإكسسوار بيتكلف بمتوسط التوريد الفعلي (قرار مينا) — مش سعر الكتالوج.
  // الأمر اللي محتاج إكسسوار ومفيش له صرف = التكلفة مش معروفة، مش صفر.
  const needsAcc = (accessoryNeeds || []).filter((r) => Number(r.qty) > 0);
  const accIssue = (accessoryIssues || []).find((i) => i.orderId === order.id) || null;
  // الافتراضي: اللي computeOrder حسبه (سعر الكتالوج) — بنستبدله بس لما يبقى فيه
  // صرف إكسسوار حقيقي، أو نعلّمه «مش معروف» لو الأمر محتاج ومفيش له صرف.
  let accessories = cost ? num(cost.accessories) : null;
  let accKnown = true;
  if (needsAcc.length) {
    if (!accIssue) { accKnown = false; accessories = null; }
    else {
      const c = accessoryIssueCost({ deliveries: accessoryDeliveries || [] }, accIssue);
      accessories = c.amount;
      accKnown = c.known;
    }
  }
  const mats = cost
    ? r2(num(cost.aluminium) + num(cost.sheets) + num(cost.glass) + num(accKnown && accessories != null ? accessories : 0))
    : null;
  const sale = c && c.total != null ? num(c.total) : (order.total != null ? num(order.total) : null);
  // البيع جاي من تقدير (تكلفة + هامش) مش من سعر متسجل؟ لازم يبان، عشان الربح كمان تقديري
  const saleEstimated = !!(c && c.priceEstimate);
  const ret = saleReturnsForOrder(returns, order.id);
  const netSale = sale == null ? null : r2(sale - ret.total);
  // دهان بالمستندات: تكلفة كل دفعة من batchCost (بالعود أو بالكيلو).
  // دفعة سعرها مش متسجل بتخلي تكلفة الدهان «مش معروفة» — مش صفر.
  const myBatches = (paintingBatches || []).filter((b) => b && b.orderId === order.id);
  let painting = 0;
  let paintingKnown = true;
  for (const b of myBatches) {
    const amount = paintingCostOfBatch(b, paintingReturns || []);
    if (amount == null) paintingKnown = false;
    else painting = r2(painting + amount);
  }
  const paintingValue = paintingKnown ? painting : null;
  const missing = cost && Array.isArray(cost.missing) ? cost.missing.slice() : [];
  if (!paintingKnown) missing.push('دهان');
  if (!accKnown) missing.push('إكسسوار');
  // cost.total من computeOrder فيه الإكسسوار بسعر الكتالوج — بنشيله ونحط التكلفة الحقيقية
  const catalogAcc = cost ? num(cost.accessories) : 0;
  // الدهان بيتحسب مرة واحدة: لو الأمر عليه دفعة دهان مسجلة بفاتورتها، بند الدهان
  // بالمتر اللي جوه التكلفة بيتشال — وإلا الدهان يتضاعف (٢٠ + ١٦٠ = ١٨٠ بدل ١٦٠).
  const paintInCost = num(parts.paint);
  const paintByBatch = myBatches.length > 0 && paintingKnown;
  const costBase = cost && paintingKnown && accKnown
    ? r2(num(cost.total) - catalogAcc + num(accessories) + painting - (paintByBatch ? paintInCost : 0))
    : null;
  // التكلفة أو الربح ما يطلعوش رقم وهو مش معروف: بند ناقص (دهان/إكسسوار) = «مش معروف»،
  // مش صفر — وإلا الربح بيطلع = البيع كله بهامش ١٠٠٪.
  // تكلفة الريميك على الأمر: قرار مينا ٢٥ ديسمبر — الإعادة بتتاكل من ربح أمرها،
  // وبند واحد من غير تكلفة بيخلي الربح «مش معروف» مش أقل من الحقيقة.
  const myRemakes = (remakes || []).filter((r) => r && r.orderId === order.id);
  let remakeTotal = 0;
  let remakeKnown = true;
  for (const r of myRemakes) {
    const rc = remakeCost(r);
    if (rc.total == null) remakeKnown = false;
    else remakeTotal = r2(remakeTotal + rc.total);
  }
  const remakeValue = remakeKnown ? remakeTotal : null;
  if (!remakeKnown) missing.push('ريميك');
  // الريميك جزء من تكلفة الأمر: سطر «منها ريميك» جوه الإجمالي، والإجمالي = مجموع سطوره.
  const costTotal = costBase == null || !remakeKnown ? null : r2(costBase + remakeTotal);
  const known = !!(cost && cost.known !== false && sale != null && ret.known && paintingKnown && accKnown && costTotal != null && remakeKnown);
  return {
    sale, netSale, saleEstimated,
    materials: mats,
    aluminium: cost ? num(cost.aluminium) : null,
    waste: cost && cost.waste ? num(cost.waste.amount) : null,
    sheets: cost ? num(cost.sheets) : null,
    glass: cost ? num(cost.glass) : null,
    accessories: accKnown && accessories != null ? num(accessories) : null,
    accessoriesNeeded: needsAcc.length,
    fabrication: num(parts.fabrication),
    install: num(parts.install),
    paint: num(parts.paint),
    wages: cost ? num(cost.wages) : null,
    extras: cost ? num(cost.extras) : null,
    costTotal,
    paintingBatches: paintingValue,
    paintingCount: myBatches.length,
    // الدهان: بند الإعدادات اللي اتشال لأن الدفعة بتحل مكانه، وتحذير للورشة
    paintLabourDropped: paintByBatch ? r2(paintInCost) : 0,
    paintNote: paintByBatch && paintInCost > 0
      ? `الدهان محسوب بفاتورة الدفعة، وبند الدهان في الإعدادات (${r2(paintInCost)} ج) اتشال عشان مايتحسبش مرتين`
      : '',
    returns: ret.total, returnsCount: ret.count, returnsKnown: ret.known,
    remakeCost: remakeValue,
    remakeCount: myRemakes.length,
    profit: known ? r2(netSale - costTotal) : null,
    marginPct: known && netSale > 0 ? Math.round(((netSale - costTotal) / netSale) * 1000) / 10 : null,
    known,
    missing,
    saleKnown: sale != null
  };
}
