// طلبية المشتريات كمستند + استلام الوارد مربوط بالمخزون.
//
// دورة المستند: مسودة → مرسلة للمورد → مستلمة (كليًا أو جزئيًا).
// الاستلام مش بيكتب رصيد على طول: كل استلام بيعمل مستند توريد (delivery) بنفس الشكل اللي
// شاشة المخزون بتستخدمه، فالرصيد والتكلفة بيتحسبوا من المستندات زي أي توريد تاني.
//
//   المتبقي من السطر = المطلوب − المستلم (من كل مستندات التوريد اللي عليها رقم الطلبية)
//   حالة الطلبية   = مستلمة لو كل السطور متبقّيها صفر، جزئية لو فيه مستلم وفيه متبقي،
//                    ومفتوحة لو لسه مفيش استلام

import { deliveryRecord } from './stock.js';
import { materialsReport } from './matreport.js';
import { orderTakeoff } from './takeoff.js';

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;
export const PO_STATUS = { draft: 'مسودة', sent: 'مرسلة للمورد', partial: 'مستلمة جزئيًا', received: 'مستلمة' };
// نوع السطر في الطلبية (قطاع/زجاج/إكسسوار) — مستند التوريد ليه kind تاني، فبنتجاهله
const PO_LINE_KINDS = ['profile', 'glass', 'accessory'];
const lineKind = (l) => (PO_LINE_KINDS.includes(l.kind) ? l.kind : 'profile');
const lineKey = (l) => {
  const base = `${l.profileSystem || ''}|${l.role || 'frame'}|${l.color || ''}`;
  // سطور القطاعات القديمة تفضل بنفس المفتاح، والزجاج والإكسسوار بيتفرّقوا بنوعهم واسمهم
  return lineKind(l) === 'profile' && !l.label ? base : `${lineKind(l)}|${l.label || ''}|${base}`;
};

/** طلبية جديدة: بنود من نواقص أمر شراء أو بإيد الورشة. */
export function purchaseRequest({ supplierId, date, lines = [], note = '', orderId = null } = {}) {
  return {
    id: `po-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'purchaseRequest',
    supplierId: supplierId || null,
    orderId: orderId || null,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    status: 'draft',
    note: String(note || ''),
    // السطر ممكن يكون قطاع (بالعود) أو زجاج (بالمتر المربع) أو إكسسوار (بالقطعة).
    // الكمية في bars لكل الأنواع عشان الاستلام والمتبقي يتحسبوا بنفس الطريقة.
    lines: lines.map((l) => {
      const qty = num(l.qty != null ? l.qty : l.bars);
      const price = l.pricePerUnit != null ? l.pricePerUnit : (l.pricePerBar != null ? l.pricePerBar : l.price);
      return {
        kind: l.kind || 'profile',
        label: l.label || '',
        unit: l.unit || 'عود',
        profileSystem: l.profileSystem || '',
        role: l.role || 'frame',
        color: l.color || '',
        bars: qty, qty,
        barLengthMm: num(l.barLengthMm, 6000),
        pricePerBar: price == null || price === '' ? null : num(price),
        note: l.note || ''
      };
    }).filter((l) => l.bars > 0)
  };
}

/**
 * أمر شراء مجمّع من أمر شغل واحد: قطاعات (بالعود) + زجاج (بالمتر المربع) + إكسسوار (بالقطعة).
 * كل الكميات متجمّعة من نفس حصر الأمر — مفيش رقم بيتكتب بإيد.
 */
export function purchaseFromOrder(order = {}, settings = {}, { supplierId = null, date = null, note = '' } = {}) {
  const rep = materialsReport(order, settings);
  const t = orderTakeoff(order, settings);
  const lines = [];
  for (const b of t.bars || []) {
    lines.push({
      kind: 'profile', label: [b.profileName, b.roleName, b.color].filter(Boolean).join(' · '),
      unit: 'عود', qty: b.bars, barLengthMm: b.barLengthMm,
      profileSystem: b.profileSystem, role: b.role, color: b.color || ''
    });
  }
  for (const g of rep.glass || []) {
    lines.push({
      kind: 'glass', label: g.name, unit: 'م²', qty: g.areaM2,
      pricePerUnit: g.pricePerM2 > 0 ? g.pricePerM2 : null,
      note: `${g.qty} لوح ${g.wCm}×${g.hCm}`
    });
  }
  for (const a of rep.accessories || []) {
    lines.push({
      kind: 'accessory', label: a.name, unit: a.unit || 'قطعة', qty: a.qty,
      pricePerUnit: a.price > 0 ? a.price : null
    });
  }
  return purchaseRequest({ supplierId, date, orderId: order.id || null, note, lines });
}

/** ملخص الكميات في أمر شراء مجمّع — للعرض قبل الإنشاء. */
export function purchaseLinesFromOrder(order = {}, settings = {}) {
  const po = purchaseFromOrder(order, settings, {});
  return { lines: po.lines, count: po.lines.length };
}

/** المستلم لكل سطر من مستندات التوريد اللي عليها رقم الطلبية. */
export function receivedByLine(po, deliveries = []) {
  const map = new Map();
  for (const d of deliveries) {
    if (d.poId !== po.id) continue;
    // مفتاح السطر محفوظ في مستند التوريد وقت الاستلام — بنستخدمه قبل إعادة الحساب،
    // لأن سطور أمر الشراء المجمّع ليها label (زجاج/إكسسوار/قطاع بلون) والحساب من المستند بيفقدها
    const k = d.poLineKey || lineKey(d);
    map.set(k, r2(num(map.get(k)) + num(d.bars)));
  }
  return map;
}

/** حالة الطلبية والمتبقي من كل سطر. */
export function poProgress(po, deliveries = []) {
  const rec = receivedByLine(po, deliveries);
  const lines = (po.lines || []).map((l) => {
    const received = num(rec.get(lineKey(l)));
    return { ...l, received, remaining: r2(Math.max(0, num(l.bars) - received)) };
  });
  const ordered = lines.reduce((a, l) => a + num(l.bars), 0);
  const received = lines.reduce((a, l) => a + l.received, 0);
  const remaining = r2(lines.reduce((a, l) => a + l.remaining, 0));
  let status = po.status === 'draft' ? 'draft' : 'sent';
  if (received > 0) status = remaining > 0 ? 'partial' : 'received';
  const amount = lines.reduce((a, l) => a + (l.pricePerBar != null ? l.pricePerBar * num(l.bars) : 0), 0);
  const missingPrice = lines.some((l) => l.pricePerBar == null);
  return {
    status, statusName: PO_STATUS[status] || status,
    lines, ordered, received, remaining,
    amount: amount > 0 ? r2(amount) : null, missingPrice
  };
}

/**
 * استلام وارد لطلبية: بيعمل مستندات توريد للمتبقي (أو للكميات اللي وصلت فعلًا).
 * arrived = [{ profileSystem, role, color, bars, totalKg, pricePerKg, pricePerBar, barLengthMm }]
 */
export function receiveInto(po, arrived = [], ctx = {}) {
  const deliveries = ctx.deliveries || [];
  const progress = poProgress(po, deliveries);
  const made = [];
  for (const a of arrived) {
    const bars = num(a.bars);
    if (!(bars > 0)) continue;
    const line = progress.lines.find((l) => lineKey(l) === lineKey(a));
    if (!line) continue;
    const take = Math.min(bars, line.remaining);
    if (!(take > 0)) continue;
    const rec = deliveryRecord({
      supplierId: po.supplierId, date: ctx.date, profileSystem: a.profileSystem, role: a.role,
      color: a.color, bars: take, barLengthMm: num(a.barLengthMm, line.barLengthMm || 6000),
      totalKg: a.totalKg, pricePerKg: a.pricePerKg,
      pricePerBar: a.pricePerBar != null ? a.pricePerBar : line.pricePerBar,
      note: ctx.note || `استلام طلبية ${po.id}`
    });
    rec.poId = po.id;
    rec.poLineKey = lineKey(a);
    made.push(rec);
  }
  return made;
}

/**
 * بضاعة دخلت ومفيش فاتورة شراء: طلبية مستلمة (كليًا أو جزئيًا) ولسه مفيش فاتورة مربوطة بيها.
 * القيمة بسعر الطلبية (تقديري)، وبتفضل ظاهرة لحد ما الفاتورة الحقيقية تتسجل وتتربط.
 */
export function receivedUninvoiced(requests = [], deliveries = [], purchases = []) {
  const invoiced = new Set((purchases || []).map((p) => p && p.poId).filter(Boolean));
  const rows = [];
  for (const po of requests) {
    if (!po || invoiced.has(po.id)) continue;
    const prog = poProgress(po, deliveries);
    if (!(prog.received > 0)) continue;
    let value = 0;
    let missingPrice = false;
    for (const l of prog.lines) {
      if (!(l.received > 0)) continue;
      if (l.pricePerBar == null) { missingPrice = true; continue; }
      value = r2(value + num(l.received) * num(l.pricePerBar));
    }
    rows.push({
      poId: po.id, supplierId: po.supplierId || null, date: po.date,
      bars: prog.received, value: missingPrice ? null : value, missingPrice,
      statusName: prog.statusName
    });
  }
  return {
    rows,
    count: rows.length,
    total: rows.some((r) => r.value == null) ? null : r2(rows.reduce((a, r) => a + (r.value || 0), 0)),
    bars: r2(rows.reduce((a, r) => a + num(r.bars), 0)),
    missingPrice: rows.filter((r) => r.missingPrice).length
  };
}

/** كل الطلبيات مع حالتها. */
export function poSummary(requests = [], deliveries = []) {
  const rows = requests.map((po) => ({ po, ...poProgress(po, deliveries) }));
  return {
    rows,
    open: rows.filter((r) => r.remaining > 0).length,
    totals: {
      ordered: rows.reduce((a, r) => a + r.ordered, 0),
      received: rows.reduce((a, r) => a + r.received, 0),
      remaining: r2(rows.reduce((a, r) => a + r.remaining, 0))
    }
  };
}
