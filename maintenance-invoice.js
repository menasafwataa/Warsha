// فاتورة الصيانة: القطع اللي مربوطة بصنف من المخزون بتخرج بمستند صرف حقيقي وقت التحويل،
// بتكلفتها من المخزون. الأجرة تفضل مبيعات زي ما هي (قرار مينا ٢٦ ديسمبر) — الربح =
// إجمالي الفاتورة − تكلفة القطع. الدالة هنا نقيّة (من غير قاعدة بيانات) عشان تتقاس لوحدها.
import { accessoryIssueRecord, accessoryIssueCost } from './accessories.js';

/**
 * @param {object} args
 * @param {object} args.maintenance طلب الصيانة (parts[{name,qty,price,itemId}])
 * @param {string} args.date تاريخ المستند
 * @param {object} args.docs { deliveries, issues, adjustments } — مصدر تكلفة المخزون
 * @param {object} [args.labels] نصوص جاهزة (الاسم والملاحظة) عشان القاموس
 * @returns {{issue:object|null, partsCost:number|null, partsCostKnown:boolean, linkedCount:number}}
 */
export function maintenancePartsIssue({ maintenance = {}, date, docs = {}, labels = {}, warehouseId = null } = {}) {
  const linked = (maintenance.parts || []).filter((p) => p && p.itemId && Number(p.qty) > 0);
  if (!linked.length) return { issue: null, partsCost: null, partsCostKnown: true, linkedCount: 0 };
  const issue = accessoryIssueRecord({
    orderId: maintenance.id || null,
    orderLabel: String(labels.label || ''),
    date,
    lines: linked.map((p) => ({ itemId: p.itemId, qty: Number(p.qty) })),
    note: String(labels.note || ''),
    warehouseId
  });
  const cost = accessoryIssueCost(docs, issue);
  return { issue, partsCost: cost.amount, partsCostKnown: cost.known, linkedCount: linked.length };
}
