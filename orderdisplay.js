// عرض إجمالي الأمر: المسودة بتعرض المحسوب مع وسم واضح، والمخزن بيفضل من غير إجمالي معتمد.
// الملف منطق صافي: الحساب نفسه بييجي من برّه (computeOrder) عشان يتختبر لوحده.

export function orderDisplayTotal(order, compute) {
  const o = order || {};
  const stored = o.total;
  const hasStored = stored != null && stored !== '' && Number.isFinite(Number(stored));
  if (hasStored) return { amount: Number(stored), draft: false, source: 'stored' };
  // مفيش إجمالي معتمد في المخزن: مسودة. بنعرض المحسوب من بنودها (لو الحساب اشتغل)
  let amount = null;
  try {
    const c = typeof compute === 'function' ? compute() : null;
    const v = c && (c.total != null ? c.total : (c.sale != null ? c.sale : null));
    if (v != null && Number.isFinite(Number(v))) amount = Number(v);
  } catch (e) { amount = null; }
  return { amount, draft: true, source: amount == null ? 'none' : 'computed' };
}

/** مجموع الأوامر المعتمدة بس — المسودات (total فاضي) مستبعدة */
export function approvedOrdersTotal(orders = []) {
  return (orders || []).reduce((sum, o) => {
    const v = (o || {}).total;
    return (v != null && v !== '' && Number.isFinite(Number(v))) ? sum + Number(v) : sum;
  }, 0);
}

export function isDraftOrder(order) {
  const v = (order || {}).total;
  return !(v != null && v !== '' && Number.isFinite(Number(v)));
}
