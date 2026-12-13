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

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;
export const PO_STATUS = { draft: 'مسودة', sent: 'مرسلة للمورد', partial: 'مستلمة جزئيًا', received: 'مستلمة' };
const lineKey = (l) => `${l.profileSystem}|${l.role}|${l.color || ''}`;

/** طلبية جديدة: بنود من نواقص أمر شراء أو بإيد الورشة. */
export function purchaseRequest({ supplierId, date, lines = [], note = '', orderId = null } = {}) {
  return {
    id: `po-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'purchaseRequest',
    supplierId: supplierId || null,
    orderId: orderId || null,
    date: date || new Date().toISOString().slice(0, 10),
    status: 'draft',
    note: String(note || ''),
    lines: lines.map((l) => ({
      profileSystem: l.profileSystem, role: l.role || 'frame', color: l.color || '',
      bars: num(l.bars), barLengthMm: num(l.barLengthMm, 6000),
      pricePerBar: l.pricePerBar == null || l.pricePerBar === '' ? null : num(l.pricePerBar)
    })).filter((l) => l.bars > 0)
  };
}

/** المستلم لكل سطر من مستندات التوريد اللي عليها رقم الطلبية. */
export function receivedByLine(po, deliveries = []) {
  const map = new Map();
  for (const d of deliveries) {
    if (d.poId !== po.id) continue;
    const k = lineKey(d);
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
