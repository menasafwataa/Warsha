// ربط حركات المورد بفواتير الشراء بالـid — منطق خالص (من غير IndexedDB) عشان يتقاس بتست.
// العيب (مراجعة #١٣): حركة «شراء» كانت بتتسجل من غير أي ربط، فالتقرير كان بيعدّها
// شراء زيادة فوق فاتورتها — ٢٬٤٠٠ بدل ١٬٤٠٠ في بيانات المراجع.
//
// القواعد:
//  • الحركة المربوطة بأي شكل (purchaseId / invoiceId / sourcePurchaseId) ما بتتلمسش — idempotent.
//  • الربط بالـid بس: مورد واحد + مبلغ واحد + نفس اليوم لو الحركة عندها تاريخ.
//  • أكتر من فاتورة محتملة = ما نربطش (مش بنخترع ربط بالتشابه) — وبتتسجل في التقرير.
//  • الفاتورة الواحدة بتتربط بحركة واحدة بالكتير.

const linkedIds = (m) => [m && m.purchaseId, m && m.invoiceId, m && m.sourcePurchaseId]
  .map((x) => (x == null ? '' : String(x).trim()))
  .filter(Boolean);

export const isMoveLinked = (m) => linkedIds(m).length > 0;

/**
 * @returns {{links: Array<{moveId: string, purchaseId: string}>, ambiguous: Array<{moveId: string, candidates: string[]}>}}
 */
export function linkPurchaseMoves(moves = [], purchases = []) {
  const used = new Set();
  for (const m of moves) if (isMoveLinked(m)) for (const id of linkedIds(m)) used.add(id);
  const links = [];
  const ambiguous = [];
  for (const m of moves) {
    if (!m || m.kind !== 'purchase' || isMoveLinked(m)) continue;
    const amount = Number(m.amount) || 0;
    if (!(amount > 0)) continue;
    // المرشحين بنحسبهم من كل الفواتير المطابقة (حتى المربوطة) — القرار «مبهم ولا لأ»
    // بيتاخد على المطابقة نفسها، مش على اللي فاضل: لو فيه فاتورتين بنفس المبلغ واليوم،
    // ما نربطش حتى لو واحدة منهم مربوطة بحركة تانية (ده تخمين مش ربط).
    const cands = purchases.filter((p) => p && p.id
      && String(p.supplierId || '') === String(m.supplierId || '')
      && Math.abs((Number(p.amount) || 0) - amount) < 0.005
      && (!m.date || !p.date || String(p.date) === String(m.date)));
    if (cands.length === 1 && !used.has(String(cands[0].id))) {
      links.push({ moveId: m.id, purchaseId: String(cands[0].id) });
      used.add(String(cands[0].id));
    } else if (cands.length > 1) {
      ambiguous.push({ moveId: m.id, candidates: cands.map((p) => String(p.id)) });
    }
  }
  return { links, ambiguous };
}
