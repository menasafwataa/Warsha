// فرص البيع: مسار قبل أمر الشغل — عميل محتمل ← عرض ← تفاوض ← فوز/خسارة.
//
// كل فرصة سجل واحد، وكل نقل بين مرحلة ومرحلة بيتسجل في تاريخها (مين، امتى، وليه) —
// مش بنكتب فوق الحالة القديمة. ولو الفرصة فازت، بيتحوّل منها أمر شغل بضغطة.
//
// الأرقام هنا كلها من الفرص نفسها (قيمة الفرصة اللي كتبها المستخدم)، ومفيش أي تقدير مخترع:
// الفرصة اللي قيمتها مش مكتوبة بتتحسب «قيمة مش متسجلة» مش صفر.

export const STAGES = [
  { key: 'lead', name: 'عميل محتمل' },
  { key: 'quoted', name: 'عرض سعر' },
  { key: 'negotiation', name: 'تفاوض' },
  { key: 'won', name: 'فوز' },
  { key: 'lost', name: 'خسارة' }
];

export const STAGE_KEYS = STAGES.map((s) => s.key);
export const OPEN_STAGES = ['lead', 'quoted', 'negotiation'];

export const stageName = (k) => (STAGES.find((s) => s.key === k) || {}).name || k;

const uid = () => `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** فرصة جديدة. القيمة مش إلزامية، ولو مش موجودة بتفضل null (مش صفر). */
export function newLead({ name, phone = '', source = '', value = null, note = '', at = new Date().toISOString(), id = null } = {}) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return null;
  return {
    id: id || uid(),
    name: cleanName,
    phone: String(phone || '').trim(),
    source: String(source || '').trim(),
    value: value == null || value === '' || Number.isNaN(Number(value)) ? null : Number(value),
    note: String(note || '').trim(),
    stage: 'lead',
    createdAt: at,
    followUpAt: null,
    history: [{ at, from: null, to: 'lead', by: '', note: 'اتسجلت' }],
    orderId: null
  };
}

/** نقل لمرحلة جديدة (بيرجع سجل جديد، مش بيعدّل الأصل). */
export function moveStage(lead, to, { at = new Date().toISOString(), by = '', note = '' } = {}) {
  if (!lead || !STAGE_KEYS.includes(to)) return lead;
  if (lead.stage === to) return lead;
  return {
    ...lead,
    stage: to,
    history: [...(lead.history || []), { at, from: lead.stage, to, by, note }]
  };
}

/** تحديد ميعاد متابعة. */
export function setFollowUp(lead, at) {
  return { ...lead, followUpAt: at || null };
}

/** ربط الفرصة بأمر شغل بعد الفوز. */
export function linkOrder(lead, orderId, { at = new Date().toISOString() } = {}) {
  return { ...lead, orderId, history: [...(lead.history || []), { at, from: lead.stage, to: lead.stage, by: '', note: `اتحوّلت لأمر ${orderId}` }] };
}

/** هل الفرصة جاهزة للتحويل لأمر شغل؟ فرصة «فايزة» مربوطة بمسودة أمر ما اتحفظتش تفضل قابلة للتحويل. */
export function canConvert(lead, orders = null) {
  if (!lead || lead.stage !== 'won') return false;
  if (!lead.orderId) return true;
  // من غير قايمة أوامر: نفس السلوك القديم (مربوطة = خلاص اتحوّلت)
  if (!orders) return false;
  return !orders.some((o) => o && o.id === lead.orderId);
}

export function leadsByStage(leads = []) {
  const out = Object.fromEntries(STAGES.map((s) => [s.key, []]));
  for (const l of leads) (out[l.stage] || out.lead).push(l);
  // الأحدث فوق جوه كل مرحلة — الفرصة اللي اتضافت آخر مرة تظهر الأول
  for (const k of Object.keys(out)) {
    out[k].sort((a, b) => String(b.createdAt || b.at || '').localeCompare(String(a.createdAt || a.at || '')));
  }
  return out;
}

/** إجماليات المراحل المفتوحة: عدد + قيمة (القيم الناقصة بتتحسب في عدّاد لوحدها). */
export function pipelineTotals(leads = []) {
  const byStage = {};
  let openCount = 0, openValue = 0, missing = 0;
  for (const l of leads) {
    const st = byStage[l.stage] || (byStage[l.stage] = { count: 0, value: 0, missing: 0 });
    st.count += 1;
    if (l.value == null) { st.missing += 1; if (OPEN_STAGES.includes(l.stage)) missing += 1; }
    else st.value += l.value;
    if (OPEN_STAGES.includes(l.stage)) { openCount += 1; openValue += l.value || 0; }
  }
  return { byStage, openCount, openValue, missingValues: missing };
}

/** فرص محتاجة متابعة: ميعادها فات، أو مفتوحة من غير ميعاد من أكتر من `days`. */
export function needsFollowUp(leads = [], { today = new Date(), days = 7 } = {}) {
  const day = 86400000;
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return leads.filter((l) => {
    if (!OPEN_STAGES.includes(l.stage)) return false;
    // لو فيه ميعاد متابعة، الميعاد هو الحكم: المستقبلي مش محتاج متابعة النهاردة
    // (قبل كده أي فرصة عدّى عليها ٧ أيام كانت تفضل في القايمة للأبد)
    if (l.followUpAt) {
      const d = new Date(l.followUpAt);
      if (!Number.isNaN(d.getTime())) return d.getTime() <= now;
    }
    const created = new Date(l.createdAt || 0).getTime();
    return Number.isFinite(created) && (now - created) >= days * day;
  });
}

/** نص تاريخ مختصر للعرض. */
export function shortDate(iso) {
  if (!iso) return '';
  return String(iso).slice(0, 10);
}
