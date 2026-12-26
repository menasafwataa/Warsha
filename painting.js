// الدهان: إرسال أعواد للدهان، متابعة رجوعها، وتكلفتها.
//
// الوثيقة: دفعة دهان (batch) فيها الأعواد اللي طلعت، والمورد/الورشة اللي بيدهن، وسعر الوحدة
// (بالعود أو بالكيلو). ولما ترجع بندرج رجوع (return) بعدد الأعواد المقبولة والمرفوضة.
//
// التكلفة بتتحسب على المقبول بس:
//   تكلفة الدفعة = المقبول × سعر العود (+ المرفوض لو الورشة بتاخد عليه فلوس — الخيار بيتسجل)
// والعود المرفوض بيفضل في «ناقص» لحد ما يتسجل رجوعه كـ«تالف» أو يتعاد دهانه.
//
// المخزون: الخروج بيتسجل مستند صرف (issue) والدخول مستند توريد (delivery) بنفس القطاع/اللون،
// فالرصيد بيتحسب من المستندات زي أي حركة تانية.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

export const PAINT_STATUS = { sent: 'عند الدهان', partial: 'رجع جزئي', done: 'خلص ورجع', late: 'متأخر' };

/** دفعة دهان جديدة. */
export function paintingBatch({ supplierId, date, dueDate, lines = [], pricePerBar, pricePerKg, chargeRejects = false, note, orderId } = {}) {
  return {
    id: `pnt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'paintingBatch',
    supplierId: supplierId || null,
    orderId: orderId || null,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    dueDate: dueDate || null,
    pricePerBar: pricePerBar == null || pricePerBar === '' ? null : num(pricePerBar),
    pricePerKg: pricePerKg == null || pricePerKg === '' ? null : num(pricePerKg),
    chargeRejects: !!chargeRejects,
    note: String(note || ''),
    lines: lines.map((l) => ({
      profileSystem: l.profileSystem, role: l.role || 'frame', color: l.color || '',
      bars: num(l.bars), barLengthMm: num(l.barLengthMm, 6000)
    })).filter((l) => l.bars > 0)
  };
}

/** رجوع من الدهان. */
export function paintingReturn({ batchId, date, lines = [], note } = {}) {
  return {
    id: `pntr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'paintingReturn',
    batchId,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    note: String(note || ''),
    lines: lines.map((l) => ({
      profileSystem: l.profileSystem, role: l.role || 'frame', color: l.color || '',
      accepted: num(l.accepted), rejected: num(l.rejected), barLengthMm: num(l.barLengthMm, 6000)
    })).filter((l) => l.accepted > 0 || l.rejected > 0)
  };
}

const lineKey = (l) => `${l.profileSystem}|${l.role}|${l.color || ''}`;

/** حالة الدفعة: المرسل، الراجع، المرفوض، والباقي عند الدهان. */
export function batchProgress(batch, returns = [], opts = {}) {
  const mine = returns.filter((r) => r.batchId === batch.id);
  const lines = (batch.lines || []).map((l) => {
    const k = lineKey(l);
    let accepted = 0;
    let rejected = 0;
    for (const r of mine) {
      for (const rl of r.lines || []) {
        if (lineKey(rl) !== k) continue;
        accepted += num(rl.accepted);
        rejected += num(rl.rejected);
      }
    }
    return { ...l, accepted, rejected, pending: r2(Math.max(0, num(l.bars) - accepted - rejected)) };
  });
  const sent = lines.reduce((a, l) => a + num(l.bars), 0);
  const accepted = lines.reduce((a, l) => a + l.accepted, 0);
  const rejected = lines.reduce((a, l) => a + l.rejected, 0);
  const pending = r2(sent - accepted - rejected);
  let status = 'sent';
  if (accepted + rejected > 0) status = pending > 0 ? 'partial' : 'done';
  // دفعة عدّى وعد رجوعها ولسه فيه أعواد عند الدهان
  const today = opts.today || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const late = !!(batch.dueDate && pending > 0 && String(batch.dueDate) < String(today));
  return { lines, sent, accepted, rejected, pending, status, statusName: PAINT_STATUS[status], late };
}

/** تكلفة الدفعة على المقبول (+ المرفوض لو متفق عليه). */
export function batchCost(batch, returns = []) {
  const p = batchProgress(batch, returns);
  // الورشة بتدفع الدهان على كل عود طلع، مش على اللي رجع بس. قبل كده كانت التكلفة
  // بتتحسب من المقبول، فأي دفعة لسه عند الدهان كانت بتطلع «0 ج.م» — يعني شغل
  // مدفوع مش داخل في تكلفة الشغل. المرفوض بيتخصم لما يرجع (لو مش بيتحسب عليه).
  const chargedBars = batch.chargeRejects ? p.sent : r2(Math.max(0, p.sent - p.rejected));
  if (batch.pricePerBar != null) {
    return { amount: r2(chargedBars * num(batch.pricePerBar)), basis: 'بالعود', pricePerBar: num(batch.pricePerBar), bars: chargedBars };
  }
  if (batch.pricePerKg != null && batch.kgPerBar > 0) {
    return { amount: r2(chargedBars * num(batch.kgPerBar) * num(batch.pricePerKg)), basis: 'بالكيلو', pricePerKg: num(batch.pricePerKg), bars: chargedBars };
  }
  return { amount: null, basis: 'السعر مش متسجل', bars: chargedBars };
}

/** ملخّص كل الدفعات. */
export function paintingSummary(batches = [], returns = [], opts = {}) {
  const rows = batches.map((b) => {
    const p = batchProgress(b, returns, opts);
    const c = batchCost(b, returns);
    return { batch: b, ...p, cost: c.amount, costBasis: c.basis, dueDate: b.dueDate || null };
  });
  const missingCost = rows.filter((r) => r.cost == null && r.sent > 0).length;
  // الجزء اللي لسه عند الدهان: مدفوع/متعهد بيه، بس لسه ما رجعش.
  const pendingCost = rows.every((r) => r.cost == null || r.batch.pricePerBar != null || r.batch.pricePerKg != null)
    ? r2(rows.reduce((a, r) => a + (r.cost == null ? 0 : r.pending * num(r.batch.pricePerBar != null ? r.batch.pricePerBar : 0)), 0))
    : null;
  const knownCost = r2(rows.reduce((a, r) => a + num(r.cost), 0));
  return {
    rows,
    totals: {
      sent: rows.reduce((a, r) => a + r.sent, 0),
      accepted: rows.reduce((a, r) => a + r.accepted, 0),
      rejected: rows.reduce((a, r) => a + r.rejected, 0),
      pending: rows.reduce((a, r) => a + r.pending, 0),
      // دفعة سعرها مش متسجل بتخلي إجمالي الدهان «مش معروف» — مش مجموع الدفعات المعروفة بس
      cost: missingCost ? null : knownCost,
      knownCost,
      missingCost,
      pendingCost,
      // قيمة العود المرفوض: مادة ضاعت في الدهان — مش بتتحسب في تكلفة الدفعة (المقبول بس)
      rejectedValue: rows.every((r) => r.cost == null || r.batch.pricePerBar != null)
        ? r2(rows.reduce((a, r) => a + r.rejected * num(r.batch.pricePerBar), 0))
        : null
    },
    late: rows.filter((r) => r.late).length,
    open: rows.filter((r) => r.pending > 0).length
  };
}

/**
 * مستندات الصرف والتوريد اللي بتتولد من دفعة ورجوعها (بتتسجل في المخزون).
 *
 * القاعدة (بند ٥٣):
 *   - **المرسل للدهان** بيطلع من المخزون: مستند صرف (out) بعدد الأعواد.
 *   - **المقبول** بيفضل خارج المخزون (راح على الشغل) — مفيش مستند توريد ليه.
 *   - **المرفوض** بيرجع المخزون: مستند توريد (in) مربوط بالرجوع، **وبيتسجل خسارة مادة
 *     في الهالك** (scrap) بقيمة العود — عشان الفلوس ما تختفيش من غير أثر.
 * قبل كده المرفوض كان بيختفي: خرج من المخزون وما رجعش، وما اتسجلش عليه خسارة.
 */
/** تكلفة الدهان في شهر واحد — من مستند الدفعة نفسه (مش حساب تاني). */
export function paintingMonthCost(batches = [], returns = [], month) {
  let total = 0;
  let missing = 0;
  for (const b of batches) {
    const m = String((b && b.date) || '').slice(0, 7);
    if (month && m !== month) continue;
    const c = batchCost(b, returns);
    if (c.amount == null) missing += 1;
    else total = r2(total + c.amount);
  }
  return { amount: r2(total), missing };
}

export function paintingMovements(batch, returns = []) {
  const out = [];
  for (const l of batch.lines || []) {
    out.push({
      kind: 'issue', direction: 'out', profileSystem: l.profileSystem, role: l.role, color: l.color,
      bars: num(l.bars), barLengthMm: l.barLengthMm, ref: batch.id, date: batch.date, reason: 'دهان'
    });
  }
  for (const r of returns.filter((x) => x.batchId === batch.id)) {
    for (const l of r.lines || []) {
      const rejected = num(l.rejected);
      if (rejected > 0) {
        // رجوع للمخزون
        out.push({
          kind: 'delivery', direction: 'in', profileSystem: l.profileSystem, role: l.role, color: l.color,
          bars: rejected, barLengthMm: l.barLengthMm, ref: r.id, batchId: batch.id,
          date: r.date, reason: 'مرتجع من الدهان (مرفوض)'
        });
        // خسارة مادة في الهالك: القيمة بس (الكمية رجعت فوق) — والسعر لو مش متسجل يبقى «مش معروف»
        const perBar = batch.pricePerBar != null ? num(batch.pricePerBar) : null;
        out.push({
          kind: 'scrap', direction: 'none', profileSystem: l.profileSystem, role: l.role, color: l.color,
          bars: rejected, barLengthMm: l.barLengthMm, ref: r.id, batchId: batch.id, date: r.date,
          pricePerBar: perBar, value: perBar == null ? null : r2(rejected * perBar),
          reason: 'هالك دهان'
        });
      }
      if (!(num(l.accepted) > 0)) continue;
      // المقبول بيفضل خارج المخزون — مفيش توريد
    }
  }
  return out;
}

/** هالك الدهان: الأعواد المرفوضة وقيمتها (مصدر تقرير الهالك). */
export function paintingScrap(batches = [], returns = [], { from, to } = {}) {
  const rows = [];
  for (const b of batches) {
    for (const m of paintingMovements(b, returns)) {
      if (m.kind !== 'scrap') continue;
      if (from && String(m.date) < String(from)) continue;
      if (to && String(m.date) > String(to)) continue;
      rows.push(m);
    }
  }
  const bars = rows.reduce((a, r) => a + num(r.bars), 0);
  const priced = rows.filter((r) => r.value != null);
  return {
    rows,
    bars,
    value: priced.length === rows.length ? r2(rows.reduce((a, r) => a + num(r.value), 0)) : null,
    knownValue: r2(priced.reduce((a, r) => a + num(r.value), 0)),
    missingPrice: rows.length - priced.length
  };
}
