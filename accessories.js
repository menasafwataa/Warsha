// كتالوج الإكسسوارات والزجاج: كل صنف بكود واسم وتصنيف ووحدة وسعر ومخزون وصورة.
// الصنف يقدر يغذّي بند في التكلفة: مستهلك (مفصلة، مقبض، سيلكون...) أو نوع زجاج —
// فالسعر اللي بيتحسب في أمر الشغل هو سعر الصنف، والمخزون بيتقارن بالمطلوب.
// الحساب هنا بيانات بس (من غير DOM) عشان يتختبر لوحده.

export const CATEGORIES = [
  { key: 'hinges', name: 'مفصلات' },
  { key: 'handles', name: 'مقابض' },
  { key: 'locks', name: 'كالون' },
  { key: 'wheels', name: 'عجل' },
  { key: 'mesh', name: 'شبك' },
  { key: 'clips', name: 'كلبسات' },
  { key: 'track', name: 'مجاري' },
  { key: 'pumps', name: 'طرمبات' },
  { key: 'glass', name: 'زجاج' },
  { key: 'silicon', name: 'سيليكون' },
  { key: 'silicone', name: 'سيلكون وكاوتش' },
  { key: 'screws', name: 'مسامير' },
  { key: 'other', name: 'أخرى' }
];

export const categoryName = (k) => (CATEGORIES.find((c) => c.key === k) || CATEGORIES[CATEGORIES.length - 1]).name;

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const catalogOf = (settings = {}) => (Array.isArray(settings.accessoryCatalog) ? settings.accessoryCatalog : []);

/** صنف جديد بالشكل اللي الشاشة والتكلفة بيفهموه. */
export function newCatalogItem(fields = {}) {
  return {
    id: fields.id || `ac-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    code: String(fields.code || '').trim(),
    name: String(fields.name || '').trim() || 'صنف جديد',
    category: fields.category || 'other',
    unit: String(fields.unit || 'قطعة').trim(),
    price: Number(fields.price) > 0 ? Number(fields.price) : 0,
    stock: Number(fields.stock) || 0,
    photoId: fields.photoId || null,
    linkType: fields.linkType === 'glass' ? 'glass' : (fields.linkType === 'accessory' ? 'accessory' : null),
    linkKey: fields.linkKey ? String(fields.linkKey) : null,
    note: String(fields.note || '').trim(),
    // السعر من غير مصدر وتاريخ مش سعر يعتمد عليه. السوق متغير، والرقم القديم بيبقى كدبة.
    priceSource: String(fields.priceSource || '').trim(),
    priceUpdatedAt: fields.priceUpdatedAt ? String(fields.priceUpdatedAt).slice(0, 10) : null,
    priceHistory: Array.isArray(fields.priceHistory) ? fields.priceHistory : [],
    at: new Date().toISOString()
  };
}

/** السعر عدّى ٣٠ يوم؟ السوق عندنا بيتغير بسرعة، فالرقم القديم بيتعلّم «قديم — راجعه». */
export const PRICE_STALE_DAYS = 30;

export function priceState(item = {}, today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)) {
  const price = Number(item.price) || 0;
  const at = item.priceUpdatedAt ? String(item.priceUpdatedAt).slice(0, 10) : '';
  const src = String(item.priceSource || '').trim();
  if (!(price > 0)) return { state: 'none', days: null, at, source: src };
  if (!at) return { state: 'nodate', days: null, at: '', source: src };
  const days = Math.round((Date.parse(today) - Date.parse(at)) / 86400000);
  const stale = Number.isFinite(days) && days > PRICE_STALE_DAYS;
  return { state: stale ? 'stale' : (src ? 'ok' : 'nosource'), days, at, source: src };
}

/** إضافة صنف أو تعديله (نفس المعرّف = تعديل). */
export function upsertItem(settings = {}, item = {}) {
  const list = catalogOf(settings).slice();
  const clean = newCatalogItem(item);
  const idx = list.findIndex((x) => x.id === clean.id);
  if (idx >= 0) {
    const before = list[idx];
    // سعر اتغيّر: يتسجل في السجل بتاريخه ومصدره، والتاريخ بيتحدّث لوحده
    const priceChanged = Number(before.price) !== Number(clean.price);
    const srcChanged = String(before.priceSource || '') !== String(clean.priceSource || '');
    const history = Array.isArray(before.priceHistory) ? before.priceHistory.slice() : [];
    if (priceChanged) {
      history.push({
        at: clean.priceUpdatedAt || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
        from: Number(before.price) || 0,
        to: Number(clean.price) || 0,
        source: clean.priceSource || ''
      });
    }
    const stamped = priceChanged || srcChanged
      ? { ...clean, priceUpdatedAt: clean.priceUpdatedAt || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), priceHistory: history }
      : { ...clean, priceUpdatedAt: before.priceUpdatedAt || clean.priceUpdatedAt, priceHistory: history };
    list[idx] = { ...before, ...stamped };
    settings.accessoryCatalog = list;
    return list[idx];
  }
  list.push(clean);
  settings.accessoryCatalog = list;
  return clean;
}

// ===== مخزون الإكسسوار: مستندات، رصيد، وسجل حركة =====
// نفس قاعدة الأعواد: الرصيد من المستندات، مش رقم مخزّن بيتعدّل في مكانه.
//   استلام (delivery):  صنف + كمية + سعر الوحدة
//   صرف (issue):        أمر شغل + بنود — مستند واحد لكل أمر
//   تسوية (adjustment): زيادة أو نقص بمستند
const num = (v) => (Number(v) || 0);

/** رصيد كل صنف من المستندات. */
export function accessoryBalances(docs = {}) {
  const { deliveries = [], issues = [], adjustments = [] } = docs;
  const map = new Map();
  const row = (id) => {
    if (!map.has(id)) map.set(id, { itemId: id, in: 0, out: 0, left: 0 });
    return map.get(id);
  };
  for (const d of deliveries) {
    const r = row(d.itemId);
    r.in = r2(r.in + num(d.qty));
  }
  for (const it of issues) {
    for (const l of it.lines || []) {
      const r = row(l.itemId);
      r.out = r2(r.out + num(l.qty));
    }
  }
  for (const a of adjustments) {
    const r = row(a.itemId);
    const q = num(a.qty);
    if (q >= 0) r.in = r2(r.in + q); else r.out = r2(r.out + Math.abs(q));
  }
  for (const r of map.values()) r.left = r2(r.in - r.out);
  return [...map.values()];
}

/** رصيد صنف واحد — رقم واحد، مش محسوب في كل شاشة بطريقة. */
export function accessoryLeft(docs = {}, itemId) {
  const r = accessoryBalances(docs).find((x) => x.itemId === itemId);
  return r ? r.left : 0;
}

let accIssueSeq = 0;

/**
 * صرف الإكسسوار: **مستند لكل صرف** بمعرّف فريد (بند ٩٧).
 * قبل كده كان مستند واحد ثابت لكل أمر، فالصرف التاني كان بيستبدل الأول —
 * يعني الكمية القديمة تختفي والرصيد يرجع. دلوقتي الخانة في الشاشة «كمية إضافية»،
 * وكل ضغطة بتضيف مستند جديد، والرصيد والمصروف بيتجمعوا من كل المستندات.
 */
export function accessoryIssueRecord({ orderId, orderLabel = '', date, lines = [], note = '', warehouseId = null } = {}) {
  accIssueSeq += 1;
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return {
    id: `acciss-${orderId || 'x'}-${Date.now().toString(36)}-${accIssueSeq}`,
    kind: 'accessoryIssue',
    orderId: orderId || null,
    orderLabel: String(orderLabel || ''),
    date: date || today,
    warehouseId: warehouseId || null,
    lines: (lines || []).filter((l) => num(l.qty) > 0).map((l) => ({ itemId: l.itemId, qty: num(l.qty), unit: l.unit || '' })),
    note: String(note || ''),
    savedAt: new Date().toISOString()
  };
}

/** إضافة صرف جديد للسجل — مفيش استبدال. */
export function appendAccessoryIssue(issues = [], rec = {}) {
  return [...issues, rec];
}

/** المصروف الكلي لصنف في أمر (كل المستندات). */
export function accessoryIssuedQty(issues = [], orderId, itemId) {
  let q = 0;
  for (const it of issues) {
    if (orderId && it.orderId !== orderId) continue;
    for (const l of it.lines || []) {
      if (itemId && l.itemId !== itemId) continue;
      q += num(l.qty);
    }
  }
  return r2(q);
}

/** كل المصروف للأمر (لكل الأصناف) — للعرض في الشاشة. */
export function accessoryIssuedForOrder(issues = [], orderId) {
  const map = new Map();
  for (const it of issues) {
    if (it.orderId !== orderId) continue;
    for (const l of it.lines || []) map.set(l.itemId, r2((map.get(l.itemId) || 0) + num(l.qty)));
  }
  return map;
}

/**
 * متوسط سعر التوريد الفعلي لصنف (مرجّح بالكمية) — زي الأعواد.
 * مفيش توريد بسعر؟ التكلفة «مش معروفة» (null) مش صفر.
 * سعر الكتالوج للعرض بس، ومش بيدخل تكلفة الأمر ولا ربحه.
 */
export function accessoryAvgCost(docs = {}, itemId = '') {
  let qty = 0;
  let value = 0;
  for (const d of docs.deliveries || []) {
    if (d.itemId !== itemId) continue;
    const q = num(d.qty);
    const p = d.unitCost == null || d.unitCost === '' ? null : Number(d.unitCost);
    if (!(q > 0) || p == null || !Number.isFinite(p)) continue;
    qty += q;
    value += q * p;
  }
  return qty > 0 ? Math.round((value / qty) * 100) / 100 : null;
}

/** تقييم مخزون الإكسسوار: كمية × متوسط التوريد. أي صنف من غير سعر بيتعلّم. */
export function accessoryValuation(docs = {}) {
  const rows = accessoryBalances(docs).map((b) => {
    const avg = accessoryAvgCost(docs, b.itemId);
    return {
      itemId: b.itemId,
      qty: b.left,
      avgCost: avg,
      value: avg == null ? null : Math.round(b.left * avg * 100) / 100
    };
  });
  const known = rows.filter((r) => r.value != null);
  return {
    rows,
    total: Math.round(known.reduce((a, r) => a + r.value, 0) * 100) / 100,
    unknownItems: rows.filter((r) => r.qty > 0 && r.value == null).map((r) => r.itemId)
  };
}

/** تكلفة صرف إكسسوار لأمر: كل بند × متوسط توريده. أي بند من غير سعر = مش معروفة. */
export function accessoryIssueCost(docs = {}, issue = {}) {
  let total = 0;
  let known = true;
  for (const l of issue.lines || []) {
    const avg = accessoryAvgCost(docs, l.itemId);
    if (avg == null) { known = false; continue; }
    total = Math.round((total + num(l.qty) * avg) * 100) / 100;
  }
  return { amount: known ? total : null, known };
}

/**
 * جرد افتتاحي من الأرقام اليدوية اللي في الكتالوج: مستند تسوية بتاريخ النهارده
 * عشان أرقام مينا تفضل زي ما هي ومصدرها يبقى واضح، وبعد كده الرقم اليدوي يتقفل.
 */
export function openingAdjustments(catalog = [], date = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)) {
  return (catalog || [])
    .filter((it) => Number(it.stock) > 0)
    .map((it) => ({
      id: `accopen-${it.id}`,
      kind: 'accessoryOpening',
      itemId: it.id,
      date,
      qty: Number(it.stock),
      note: 'جرد افتتاحي — الرقم اللي كان مكتوب في الكتالوج'
    }));
}

/** سجل حركة صنف: كل حركة بسطر والرصيد بعدها (زي سجل الأعواد). */
export function accessoryMoves(docs = {}, itemId = '') {
  const { deliveries = [], issues = [], adjustments = [] } = docs;
  const rows = [];
  const add = (date, ts, kind, ref, qtyIn, qtyOut) => rows.push({
    date: date || '', ts: String(ts || ''), kind, ref: ref || '', in: r2(qtyIn || 0), out: r2(qtyOut || 0)
  });
  for (const d of deliveries) {
    if (d.itemId !== itemId) continue;
    add(d.date, d.savedAt, 'استلام', d.invoiceNo || '', d.qty, 0);
  }
  for (const it of issues) {
    for (const l of it.lines || []) {
      if (l.itemId !== itemId) continue;
      add(it.date, it.savedAt, 'صرف', it.orderLabel || '', 0, l.qty);
    }
  }
  for (const a of adjustments) {
    if (a.itemId !== itemId) continue;
    const q = num(a.qty);
    if (!q) continue;
    add(a.date, a.savedAt, 'تسوية جرد', a.note || '', q > 0 ? q : 0, q < 0 ? -q : 0);
  }
  rows.sort((a, b) => (a.date + ' ' + a.ts).localeCompare(b.date + ' ' + b.ts));
  let bal = 0;
  const out = [{ date: '', ts: '', kind: 'رصيد افتتاحي', ref: '', in: 0, out: 0, balance: 0, opening: true }];
  for (const r of rows) { bal = r2(bal + r.in - r.out); out.push({ ...r, balance: bal }); }
  return { rows: out, closing: bal };
}

export function removeItem(settings = {}, id) {
  const before = catalogOf(settings).length;
  settings.accessoryCatalog = catalogOf(settings).filter((x) => x.id !== id);
  return settings.accessoryCatalog.length !== before;
}

/**
 * سعر الصنف بيدخل التكلفة: مستهلك → settings.accessories[key].price،
 * زجاج → settings.glass[key].pricePerM2. بيرجع اللي اتغيّر (اسم البند وسعره).
 */
export function applyCatalogPrices(settings = {}) {
  const changed = [];
  for (const item of catalogOf(settings)) {
    const price = Number(item.price);
    if (!(price > 0) || !item.linkType || !item.linkKey) continue;
    if (item.linkType === 'accessory') {
      const acc = (settings.accessories || {})[item.linkKey];
      if (!acc) continue;
      if (Number(acc.price) !== price) { acc.price = price; changed.push({ name: acc.name || item.linkKey, price, kind: 'مستهلك' }); }
    } else if (item.linkType === 'glass') {
      const g = (settings.glass || {})[item.linkKey];
      if (!g) continue;
      if (Number(g.pricePerM2) !== price) { g.pricePerM2 = price; changed.push({ name: g.name || item.linkKey, price, kind: 'زجاج' }); }
    }
  }
  return { changed };
}

/** ربط صنف ببند تكلفة من نص الاختيار في الشاشة: "accessory:مفصلات" أو "glass:سنجل 6". */
export function parseLink(value) {
  const s = String(value || '');
  const i = s.indexOf(':');
  if (i < 0) return { linkType: null, linkKey: null };
  const type = s.slice(0, i);
  const key = s.slice(i + 1);
  if (!key) return { linkType: null, linkKey: null };
  return { linkType: type === 'glass' ? 'glass' : 'accessory', linkKey: key };
}

export const linkValue = (item = {}) => (item.linkType && item.linkKey ? `${item.linkType}:${item.linkKey}` : '');

/**
 * المطلوب من الكتالوج في أمر شغل: بيتجمّع من الوحدات المحسوبة
 * (إكسسوارات كل وحدة + ألواح الزجاج) وبيتقارن بالمخزون.
 */
export function needsForItems(items = [], settings = {}) {
  const acc = new Map();
  const glass = new Map();
  for (const it of items || []) {
    for (const a of it.accessories || []) {
      acc.set(a.key, (acc.get(a.key) || 0) + (Number(a.qty) || 0));
    }
    for (const g of it.glassPanels || []) {
      const area = (Number(g.wCm) * Number(g.hCm) / 10000) * (Number(g.count) || 0);
      glass.set(g.glassKey, (glass.get(g.glassKey) || 0) + area);
    }
  }
  const rows = [];
  for (const item of catalogOf(settings)) {
    if (!item.linkType || !item.linkKey) continue;
    const raw = item.linkType === 'accessory' ? (acc.get(item.linkKey) || 0) : (glass.get(item.linkKey) || 0);
    if (!(raw > 0)) continue;
    const qty = item.unit === 'قطعة' ? Math.ceil(raw) : r2(raw);
    const stock = Number(item.stock) || 0;
    const price = Number(item.price) || 0;
    rows.push({
      id: item.id, name: item.name, code: item.code, unit: item.unit,
      category: item.category, photoId: item.photoId || null,
      qty, stock, short: Math.max(0, r2(qty - stock)),
      price, cost: r2(qty * price),
      linkType: item.linkType, linkKey: item.linkKey
    });
  }
  return {
    rows,
    cost: r2(rows.reduce((a, r) => a + r.cost, 0)),
    shortCount: rows.filter((r) => r.short > 0).length
  };
}

/**
 * طلب شراء مورد من احتياجات أمر شغل: زجاج (بالمتر المربع) وإكسسوار (بالعدد/الوحدة).
 * البنود الناقصة بس اللي بتتطلب — اللي في المخزون مش بيتشرى تاني.
 */
export function supplyRequest({ orderId = '', needs = { rows: [] }, glass = { byType: [] }, supplierId = '', date = '' } = {}) {
  const lines = [];
  for (const g of glass.byType || []) {
    const area = Number(g.areaM2) || 0;
    if (!(area > 0)) continue;
    lines.push({ kind: 'glass', name: g.name || 'زجاج', qty: Math.round(area * 100) / 100, unit: 'م²', price: null, cost: null });
  }
  for (const a of needs.rows || []) {
    const short = Number(a.short) || 0;
    if (!(short > 0)) continue;
    const price = Number(a.price) > 0 ? Number(a.price) : null;
    lines.push({ kind: 'accessory', name: a.name, code: a.code || '', qty: short, unit: a.unit || 'قطعة', price, cost: price == null ? null : Math.round(short * price * 100) / 100 });
  }
  const priced = lines.every((l) => l.cost != null);
  const total = lines.reduce((sum, l) => sum + (l.cost || 0), 0);
  return {
    id: `pr-${Date.now().toString(36)}`,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    orderId, supplierId: supplierId || '',
    lines,
    total: priced ? Math.round(total * 100) / 100 : null,
    status: 'open',
    note: priced ? '' : 'فيه بنود سعرها مش مسجل — الطلب يتبعت للمورد والسعر يتكتب لما يجي.'
  };
}
