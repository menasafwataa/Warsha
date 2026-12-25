// متجر الورشة: منتجات صاحب الورشة بيبيعها بنفسه. مفيش بوابة دفع ولا عمولة.
// المنتجات والطلبات على الجهاز، وورقة الطلب بتتطبع وتتبعت واتساب.

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);

/** منتج: اسم وسعر مطلوبين، والباقي اختياري. */
export function storeProduct(fields = {}) {
  const name = String(fields.name || '').trim();
  if (!name) return { ok: false, reason: 'اسم المنتج مطلوب' };
  const price = num(fields.price);
  if (price == null) return { ok: false, reason: 'السعر لازم يكون رقم' };
  if (price <= 0) return { ok: false, reason: 'السعر لازم يكون أكبر من صفر' };
  return {
    ok: true,
    product: {
      id: fields.id || `prod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      desc: String(fields.desc || '').trim(),
      price,
      photo: fields.photo || null,
      createdAt: fields.createdAt || new Date().toISOString()
    }
  };
}

/** طلب: منتج + سعر وقت الطلب (السعر بيتجمّد — تغييره بعدين مايغيّرش الطلب). */
export function storeOrder(product, { qty = 1, customer = '', date = null } = {}) {
  if (!product || !product.id) return { ok: false, reason: 'المنتج مش موجود' };
  const n = Math.max(1, Math.round(Number(qty) || 1));
  return {
    ok: true,
    order: {
      id: `sord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      qty: n,
      total: Math.round((Number(product.price) || 0) * n * 100) / 100,
      customer: String(customer || '').trim(),
      // تاريخ الطلب = تاريخ الجهاز المحلي، مش UTC. طلب ١:٤١ ص كان بيتسجل ٢٣ ديسمبر
      // لأن UTC لسه ٢٣ — وده بيلخبط أي حد بيطلب بعد نص الليل.
      date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    }
  };
}

/** طرق الدفع من الإعدادات (نص حر — المستخدم بيكتب اللي بيستخدمه). */
export function paymentMethods(settings = {}) {
  const raw = (settings.store && settings.store.payments) || '';
  return String(raw).split(/[\n,،]/).map((s) => s.trim()).filter(Boolean);
}
