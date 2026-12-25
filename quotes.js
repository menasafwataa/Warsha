import { todayISO } from './model.js';

// عرض السعر: نسخة محفوظة، موافقة العميل، وتاريخ إصدارات.
//
// المشكلة: سعر العرض بيتغير (العميل طلب زيادة، القطاع غلي، المقاس اتغير)، وبعدين حد يسأل
// «العميل وافق على أنهي نسخة؟». عشان كده كل عرض بيتحفظ كنسخة كاملة (بنود + إجمالي + شروط)،
// والموافقة بتتسجل على النسخة نفسها مش على الأمر.
//
//   رقم النسخة بيزيد واحد كل مرة
//   النسخة المعتمدة هي اللي العميل وافق عليها
//   لو أحدث نسخة مش هي المعتمدة → «فيه تعديل بعد الموافقة» والمطلوب موافقة جديدة
//
// المقارنة بين نسختين بتطلع اللي اتغير: بند اتزود، بند اتشال، سعر اتغير، إجمالي اتغير.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;
const itemKey = (it, i) => `${it.name || it.system || it.id || i}`;

/** نسخة عرض من حساب الأمر الحالي. */
export function quoteVersion(order = {}, computed = {}, opts = {}) {
  // بنود الحساب (lines) فيها سعر كل بند — بنقدّمها على البنود الخام عشان العرض مايطلعش «مش متسجل» وهو مسعّر.
  const items = (computed.lines || computed.items || computed.priceLines || order.items || []).map((it, i) => ({
    key: itemKey(it, i),
    name: it.name || it.systemName || it.system || '',
    size: it.size || null,
    qty: it.count != null ? num(it.count) : (it.qty != null ? num(it.qty) : null),
    missingPrice: !!it.missingPrice,
    wCm: it.widthCm != null ? num(it.widthCm) : (it.wCm != null ? num(it.wCm) : null),
    hCm: it.heightCm != null ? num(it.heightCm) : (it.hCm != null ? num(it.hCm) : null),
    areaM2: it.areaM2 != null ? r2(num(it.areaM2)) : (it.billableM2 != null ? r2(num(it.billableM2)) : null),
    pricePerM2: it.pricePerM2 != null ? r2(num(it.pricePerM2)) : null,
    total: it.total != null ? r2(num(it.total)) : (it.sale != null ? r2(num(it.sale)) : null),
    colour: it.color || it.colour || '',
    material: it.material || '',
    marble: it.marble || ''
  }));
  return {
    id: `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    kind: 'quoteVersion',
    orderId: order.id || null,
    version: num(opts.version, 1),
    date: opts.date || todayISO(),
    total: computed.sale != null ? r2(num(computed.sale)) : (computed.total != null ? r2(num(computed.total)) : null),
    perM2: computed.perM2 && computed.perM2.sale != null ? r2(num(computed.perM2.sale)) : null,
    items,
    terms: String(opts.terms || (order.terms && order.terms.name) || ''),
    note: String(opts.note || ''),
    // الإعدادات اللي بتدخل في الورقة بتتحفظ على النسخة وقت إنشائها:
    // مدة التنفيذ كانت بتتقرا من الأمر الحالي، فورقة وافق عليها العميل كانت بتتغيّر بعده.
    deliveryDays: num(order.deliveryDays) > 0 ? num(order.deliveryDays) : null,
    snapshot: opts.snapshot ? { ...opts.snapshot } : null,
    approved: null
  };
}

/** رقم النسخة الجديدة. */
export function nextVersionNumber(versions = []) {
  return versions.reduce((a, v) => Math.max(a, num(v.version, 0)), 0) + 1;
}

/** موافقة العميل على نسخة. */
export function approveQuote(version = {}, { by, channel, date, note } = {}) {
  return {
    ...version,
    approved: {
      at: date || todayISO(),
      by: String(by || 'العميل'),
      channel: String(channel || ''),
      note: String(note || '')
    }
  };
}

/** حالة العروض: المعتمد، الأحدث، وهل فيه تعديل بعد الموافقة. */
export function quoteStatus(versions = []) {
  const sorted = [...versions].sort((a, b) => num(a.version) - num(b.version));
  const latest = sorted[sorted.length - 1] || null;
  const approvedList = sorted.filter((v) => v.approved);
  const approved = approvedList[approvedList.length - 1] || null;
  return {
    latest,
    approved,
    versions: sorted,
    stale: !!(approved && latest && approved.id !== latest.id),
    unapproved: !approved,
    count: sorted.length
  };
}

/** مقارنة نسختين: اللي اتغير في البنود والإجمالي. */
export function diffVersions(a = {}, b = {}) {
  const mapA = new Map((a.items || []).map((it, i) => [it.key || itemKey(it, i), it]));
  const mapB = new Map((b.items || []).map((it, i) => [it.key || itemKey(it, i), it]));
  const added = [];
  const removed = [];
  const changed = [];
  for (const [k, it] of mapB) {
    if (!mapA.has(k)) { added.push(it); continue; }
    const old = mapA.get(k);
    const fields = [];
    if (num(old.pricePerM2) !== num(it.pricePerM2)) fields.push({ field: 'pricePerM2', from: old.pricePerM2, to: it.pricePerM2 });
    if (num(old.total) !== num(it.total)) fields.push({ field: 'total', from: old.total, to: it.total });
    if (num(old.areaM2) !== num(it.areaM2)) fields.push({ field: 'areaM2', from: old.areaM2, to: it.areaM2 });
    if (old.wCm !== it.wCm || old.hCm !== it.hCm) fields.push({ field: 'size', from: `${old.wCm || ''}×${old.hCm || ''}`, to: `${it.wCm || ''}×${it.hCm || ''}` });
    if (fields.length) changed.push({ item: it, fields });
  }
  for (const [k, it] of mapA) if (!mapB.has(k)) removed.push(it);
  const totalDelta = r2(num(b.total) - num(a.total));
  return {
    added, removed, changed,
    totalFrom: a.total != null ? r2(num(a.total)) : null,
    totalTo: b.total != null ? r2(num(b.total)) : null,
    totalDelta,
    same: !added.length && !removed.length && !changed.length && totalDelta === 0
  };
}

/** كل نسخ أمر واحد. */
export function versionsOf(orderId, versions = []) {
  return versions.filter((v) => v.orderId === orderId).sort((a, b) => num(a.version) - num(b.version));
}

/**
 * أمر شغل من عرض معتمد: بيملأ الوحدات من بنود النسخة، وبياخد سعر المتر من العرض.
 * مفيش إعادة كتابة: البنود هي بنود النسخة المعتمدة، وسعر المتر هو سعرها.
 * بيرجّع مسودة أمر (draft) جاهزة للحفظ، والشاشة هي اللي بتحفظ.
 */
export function draftFromQuote(quote = {}, settings = {}, opts = {}) {
  const items = quote.items || [];
  const units = items.map((it, i) => {
    const system = it.system || opts.system || (settings.defaultProfileSystemByType || {}).sliding || 'sliding';
    const def = (settings.systems || {})[system] || {};
    return {
      id: `u-q-${i + 1}`,
      system,
      widthCm: it.wCm != null ? it.wCm : '',
      heightCm: it.hCm != null ? it.hCm : '',
      count: it.qty != null ? it.qty : 1,
      profileSystem: it.profileSystem || opts.profileSystem || settings.defaultProfileSystem,
      color: it.colour || it.color || 'أبيض',
      glass: it.glass || 'سنجل 6',
      name: it.name || '',
      leaves: def.leavesCount != null ? def.leavesCount : (def.leaves || 2)
    };
  });
  return {
    id: null,
    date: opts.date || todayISO(),
    customerId: quote.customerId || opts.customerId || null,
    customer: {},
    units,
    extras: [],
    pricePerM2: quote.perM2 != null ? quote.perM2 : '',
    priceByType: {},
    deposit: '',
    note: `من عرض سعر نسخة ${quote.version}${quote.date ? ' · ' + quote.date : ''}`,
    fromQuoteId: quote.id || null,
    fromQuoteVersion: quote.version || null
  };
}

/** هل العرض ده اتعمل منه أمر شغل خلاص؟ */
export function quoteUsedInOrder(quote = {}, orders = []) {
  return orders.find((o) => o.fromQuoteId && o.fromQuoteId === quote.id) || null;
}
