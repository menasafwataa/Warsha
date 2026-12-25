// البدائل: نسخ من نفس التصميم تتقارن جنب بعض، وواحد بس يبقى المعتمد.
//
// القاعدة: البديل تصميم كامل زي أي تصميم — نفس الحساب (computeOrder) ونفس البنود.
// مفيش أي مسار سعر تاني، والمقارنة بتقرا نفس الأرقام اللي بتظهر في شاشة التصميم.

import { designTotals, designHash } from './designs.js';
import { roomAreaM2 } from './rooms.js';
import { uid } from './model.js';

const nowIso = () => new Date().toISOString();

/** كل نسخ نفس التصميم بتشترك في نفس المجموعة. */
export function altGroupOf(design) {
  if (!design) return '';
  return design.altGroup || design.id || '';
}

/** كل بدائل التصميم (بما فيهم التصميم الأصلي)، بالترتيب اللي اتعملوا بيه. */
export function altSiblings(designs, design) {
  const g = altGroupOf(design);
  if (!g) return design ? [design] : [];
  return (designs || []).filter((d) => altGroupOf(d) === g);
}

/** اسم البديل اللي بيتعرض: الاسم المخزّن، وإلا اسم التصميم. */
export function altName(design) {
  if (!design) return '';
  return design.altName || design.name || '';
}

/** نسخة جديدة من التصميم: نفس الأوضة والوحدات والسعر، ورقم جديد ومجموعة واحدة. */
export function makeAlternative(design, { name = '', index = 0 } = {}) {
  const copy = JSON.parse(JSON.stringify(design || {}));
  const group = altGroupOf(design);
  const n = Math.max(2, Number(index) || 2);
  const next = {
    ...copy,
    id: uid('design'),
    altGroup: group,
    altName: (name || '').trim() || `بديل ${n}`,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    orderId: null,
    orderAt: null,
    approved: false,
    hash: ''
  };
  // الوحدات والفتحات بترجع بأرقام جديدة عشان تبقى مستقلة عن الأصل
  next.units = (copy.units || []).map((u) => ({ ...u, id: uid('u') }));
  next.room = copy.room ? JSON.parse(JSON.stringify(copy.room)) : copy.room;
  for (const w of (next.room && next.room.walls) || []) {
    w.placed = (w.placed || []).map((p) => ({ ...p, id: uid('pl') }));
    w.openings = (w.openings || []).map((o) => ({ ...o, id: uid('op') }));
  }
  next.hash = designHash(next);
  return next;
}

/** بديل واحد بس بيبقى معتمد جوه المجموعة. بيرجّع التصاميم المعدّلة. */
export function approveAlternative(designs, designId) {
  const target = (designs || []).find((d) => d.id === designId);
  if (!target) return designs || [];
  const g = altGroupOf(target);
  return (designs || []).map((d) => {
    if (altGroupOf(d) !== g) return d;
    return { ...d, approved: d.id === designId };
  });
}

/** المعتمد في المجموعة، وإلا أول واحد. */
export function approvedAlternative(designs, design) {
  const list = altSiblings(designs, design);
  return list.find((d) => d.approved) || list[0] || design || null;
}

const round1 = (n) => Math.round(Number(n || 0) * 10) / 10;

/**
 * صفوف المقارنة: الاسم، مساحة الأوضة، مساحة الوحدات، عدد الوحدات، الإجمالي،
 * والفرق عن أول بديل في المساحة والسعر. الرقم الناقص بيبقى null مش ٠.
 */
export function compareAlternatives(designs, design, settings = {}) {
  const list = altSiblings(designs, design);
  const rows = list.map((d) => {
    const tot = designTotals(d, settings);
    return {
      id: d.id,
      name: altName(d),
      approved: !!d.approved,
      hasOrder: !!d.orderId,
      orderId: d.orderId || null,
      roomArea: round1(roomAreaM2(d.room)),
      unitsArea: tot.areaM2 == null ? null : round1(tot.areaM2),
      unitsCount: (tot.units || []).length,
      total: tot.total == null || !tot.total ? null : tot.total,
      missingPrices: tot.missingPrices || [],
      error: tot.error || null
    };
  });
  const base = rows[0] || null;
  const priced = rows.filter((r) => r.total != null);
  const cheapest = priced.length ? Math.min(...priced.map((r) => r.total)) : null;
  for (const r of rows) {
    r.diffArea = base && r.unitsArea != null && base.unitsArea != null ? round1(r.unitsArea - base.unitsArea) : null;
    r.diffTotal = base && r.total != null && base.total != null ? r.total - base.total : null;
    r.diffCheapest = r.total != null && cheapest != null ? r.total - cheapest : null;
    r.isCheapest = r.total != null && cheapest != null && r.total === cheapest;
  }
  return { rows, cheapest, count: rows.length };
}

/** جدول المقارنة للورق: نفس أرقام الشاشة، بدون أي حساب تاني. */
export function comparisonPaperRows(cmp, { arDigits, egp, m2Label = 'م²', baseLabel = '' } = {}) {
  const num = (n) => (arDigits ? arDigits(n) : String(n));
  const money = (n) => (egp ? egp(n) : `${n}`);
  return (cmp.rows || []).map((r) => ({
    cells: [
      `${r.name || baseLabel}${r.approved ? ' ✓' : ''}`,
      `${num(r.unitsArea == null ? '—' : r.unitsArea)} ${m2Label}`,
      r.total == null ? 'مش معروف' : money(r.total),
      r.diffTotal == null || !r.diffTotal ? '—' : `${r.diffTotal > 0 ? '+' : '−'}${money(Math.abs(r.diffTotal))}`
    ]
  }));
}
