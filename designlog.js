// نسخة الرسم: سجل تعديلات التصميم — مين عدّل إيه وامتى.
//
// كل مرة أمر شغل بيتحفظ، بنقارن نسخة الرسم اللي كانت باللي بقت، ولو فيه فرق بنسجّل «نسخة»
// فيها: الوقت، اللي عدّل، والفرق بالتفصيل (وحدة/خانة/من/إلى). النسخة القديمة بتتحفظ كاملة
// عشان تقدر ترجع لها بالظبط.
//
// الفرق بيتحسب من المستندات نفسها (مقارنة قيم)، مش من أي رقم مخزّن — فالسجل دايماً مطابق
// للي اتحفظ فعلًا.

const FIELDS = [
  { key: 'system', label: 'النظام' },
  { key: 'widthCm', label: 'العرض سم' },
  { key: 'heightCm', label: 'الارتفاع سم' },
  { key: 'count', label: 'العدد' },
  { key: 'profileSystem', label: 'القطاع' },
  { key: 'color', label: 'اللون' },
  { key: 'glass', label: 'الزجاج' },
  { key: 'leaves', label: 'عدد الدرف' },
  { key: 'material', label: 'الخامة' },
  { key: 'shape', label: 'الشكل' },
  { key: 'cutAngle', label: 'زاوية القص' }
];

const num = (v) => (v === '' || v == null ? '' : Number.isFinite(Number(v)) ? Number(v) : String(v));

/** نسخة مختصرة من الرسم: الوحدات والغرف والتخطيط. */
export function snapshotOf(order = {}) {
  return {
    units: (order.units || []).map((u) => ({
      id: u.id || null,
      ...Object.fromEntries(FIELDS.map((f) => [f.key, u[f.key] == null ? '' : u[f.key]]))
    })),
    rooms: (order.rooms || []).map((r) => ({ id: r.id || null, name: r.name || '', widthCm: r.widthCm, depthCm: r.depthCm })),
    layout: order.layout ? JSON.parse(JSON.stringify(order.layout)) : null,
    // السعر جزء من الرسم: تغيير سعر المتر لازم يبان في النسخة
    price: {
      pricePerM2: order.pricePerM2 == null || order.pricePerM2 === '' ? '' : Number(order.pricePerM2),
      total: order.total == null || order.total === '' ? '' : Number(order.total)
    }
  };
}

function sameValue(a, b) {
  const isObj = (v) => v !== null && typeof v === 'object';
  if (isObj(a) || isObj(b)) return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  return String(num(a)) === String(num(b));
}

/** الفرق بين نسختين: [{ unitKey, unitIndex, field, label, from, to }] */
export function diffSnapshots(before, after) {
  const b = before || { units: [], rooms: [] };
  const a = after || { units: [], rooms: [] };
  const out = [];
  const max = Math.max((b.units || []).length, (a.units || []).length);
  for (let i = 0; i < max; i++) {
    const bu = (b.units || [])[i];
    const au = (a.units || [])[i];
    const unitKey = (au && au.id) || (bu && bu.id) || `u${i + 1}`;
    if (!bu && au) { out.push({ unitKey, unitIndex: i, field: 'unit', label: 'وحدة', from: '—', to: 'اتضافت' }); continue; }
    if (bu && !au) { out.push({ unitKey, unitIndex: i, field: 'unit', label: 'وحدة', from: 'موجودة', to: 'اتشالت' }); continue; }
    for (const f of FIELDS) {
      if (!sameValue(bu[f.key], au[f.key])) {
        out.push({ unitKey, unitIndex: i, field: f.key, label: f.label, from: bu[f.key] === '' ? '—' : bu[f.key], to: au[f.key] === '' ? '—' : au[f.key] });
      }
    }
  }
  const bRooms = b.rooms || [];
  const aRooms = a.rooms || [];
  if (bRooms.length !== aRooms.length) {
    out.push({ unitKey: null, field: 'rooms', label: 'عدد الغرف', from: bRooms.length, to: aRooms.length });
  }
  if (!sameValue(b.layout, a.layout)) {
    out.push({ unitKey: null, field: 'layout', label: 'تخطيط الغرفة', from: 'قديم', to: 'متغيّر' });
  }
  const bp = b.price || {};
  const ap = a.price || {};
  for (const f of [{ key: 'pricePerM2', label: 'سعر المتر' }, { key: 'total', label: 'الإجمالي' }]) {
    if (bp[f.key] === undefined && ap[f.key] === undefined) continue;
    if (sameValue(bp[f.key], ap[f.key])) continue;
    out.push({ unitKey: null, field: f.key, label: f.label, from: bp[f.key] === '' || bp[f.key] === undefined ? '—' : bp[f.key], to: ap[f.key] === '' || ap[f.key] === undefined ? '—' : ap[f.key] });
  }
  return out;
}

/** سطر عربي قصير يلخّص الفرق (للشاشة والسجل). */
const AR = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n == null ? '' : n); // v729: لاتيني دايماً
export function summarize(diff = [], { max = 3 } = {}) {
  if (!diff.length) return 'مفيش تغيير في الرسم';
  const parts = diff.slice(0, max).map((d) => {
    // الوحدة بتتسمى برقمها في الرسم («وحدة ٢») — الكود الداخلي u-mxuhbpd0-wnp57
    // كان بيطلع للصنايعي والعميل في سطر التغيير، ومحدش يعرف أي وحدة دي.
    const unit = d.unitIndex != null ? `وحدة ${arNum(Number(d.unitIndex) + 1)}` : (d.unitKey ? `وحدة ${d.unitKey}` : '');
    if (d.field === 'unit') return `${unit}: ${d.to}`;
    if (d.field === 'rooms') return `${d.label}: من ${d.from} لـ ${d.to}`;
    return `${unit ? unit + ' · ' : ''}${d.label}: ${d.from} → ${d.to}`;
  });
  if (diff.length > max) parts.push(`+${diff.length - max} تغيير`);
  return parts.join(' · ');
}

/**
 * نسخة جديدة للسجل. بيرجع { log, pruned, entry } — السجل الجديد (مش بيعدّل الأصل).
 * الحد الأقصى لكل أمر/تصميم لوحده (مش للسجل كله)، عشان أمر قديم مايضيّعش تاريخه
 * لما أمر تاني يتعدل كتير. اللي يزيد عن الحد بتتشال أقدم نسخة منه هو بس.
 */
export function addRevision(log = [], revision, { maxPerOrder = 20, max = null } = {}) {
  const entry = {
    id: revision.id || `rev-${Date.parse(revision.at) || Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: revision.at || new Date().toISOString(),
    orderId: revision.orderId || '',
    by: revision.by || 'الورشة',
    byId: revision.byId || null,
    kind: revision.kind || 'edit',
    changes: revision.changes || [],
    summary: revision.summary || summarize(revision.changes || []),
    snapshot: revision.snapshot || null,
    // للتصميم: نسخة كاملة من التصميم نفسه وقتها — الرجوع بيرجّعها زي ما كانت
    designSnapshot: revision.designSnapshot || null
  };
  const rest = (log || []).filter((r) => r && r.orderId !== entry.orderId);
  const mine = (log || []).filter((r) => r && r.orderId === entry.orderId);
  const cap = maxPerOrder != null ? maxPerOrder : (max != null ? max : 20);
  const kept = [entry, ...mine].slice(0, Math.max(1, cap));
  const pruned = Math.max(0, mine.length + 1 - kept.length);
  return { log: [...kept, ...rest].sort((a, b) => (a.at < b.at ? 1 : -1)), pruned, entry };
}

/** مقارنة نسختين: الفرق بين حالتين محفوظتين. */
export function compareRevisions(log = [], idA, idB) {
  const a = revisionById(log, idA);
  const b = revisionById(log, idB);
  if (!a || !b) return null;
  const older = String(a.at) <= String(b.at) ? a : b;
  const newer = older === a ? b : a;
  return {
    from: { id: older.id, at: older.at, by: older.by },
    to: { id: newer.id, at: newer.at, by: newer.by },
    diff: diffSnapshots(older.snapshot || { units: [], rooms: [] }, newer.snapshot || { units: [], rooms: [] })
  };
}

export function revisionsOf(log = [], orderId) {
  return (log || []).filter((r) => r.orderId === orderId).sort((a, b) => (a.at < b.at ? 1 : -1));
}

export function revisionById(log = [], id) {
  return (log || []).find((r) => r.id === id) || null;
}

/** أقل عدد تغييرات يعتبر «نسخة» — صفر معناه مفيش حاجة تتسجل. */
export function shouldLog(diff = []) {
  return diff.length > 0;
}
