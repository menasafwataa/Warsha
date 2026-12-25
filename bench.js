import { orderDocLabel } from './model.js';
// البنش: مسح الباركود بيسجل إن الخطوة خلصت.
//
// الملصق اللي بيطلع من `#/order/:id/labels` فيه كود الوحدة: آخر ٨ حروف من رقم الأمر + رقم
// الوحدة (مثلاً `XJ9K2P-01`). الصنايعي على البنش بيمسحه، والبرنامج بيعرف الأمر والوحدة من
// الكود نفسه، وبيسجل المرحلة اللي خلصت.
//
// الكاميرا مش شرط: لو الجهاز/المتصفح فيه `BarcodeDetector` بنستخدم الكاميرا، وإلا بنكتب
// الكود بإيدنا أو نمسح بسكانر USB (اللي بيكتب الكود ويدوس Enter).
//
// كل مسحة بتتسجل في سجل (`scans`) بكودها وأمرها ومرحلتها ووقتها — عشان تعرف مين خلص إيه وإمتى،
// والسجل ده هو اللي بيبني حالة المراحل، مش رقم بيتكتب بإيد.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const norm = (v) => String(v == null ? '' : v).toUpperCase().replace(/[^0-9A-Z\-]/g, '');

export const BENCH_STAGES = ['cut', 'assembly', 'glazing', 'qc'];

/**
 * رقم الأمر اللي بيتكتب في الكود: رقم الأمر التسلسلي، ولو مفيش، آخر جزء من المعرّف.
 * نفس القاعدة اللي الملصق بيطبع بيها (labels.js:orderNumber) — الكود اللي بيتطبع
 * هو الكود اللي بيتقبل، من غير نسختين من نفس الحسبة.
 */
export function orderNoOf(order) {
  const o = order && typeof order === 'object' ? order : { id: order };
  if (o.number != null && String(o.number).trim() !== '') return String(o.number).trim();
  const id = String(o.id || '');
  return id.includes('-') ? id.split('-').pop() : id;
}

/** كود الوحدة من الأمر ورقم الوحدة — نفس اللي بيطبعه الملصق. */
export function unitCodeOf(order, index) {
  return norm(`${orderNoOf(order)}-${String(index + 1).padStart(2, '0')}`);
}

/**
 * قراءة كود: بيرجع الأمر والوحدة لو الكود بيخص أمر من الأوامر المفتوحة.
 * بيقبل الكود الكامل أو الجزء اللي قبله (آخر ٨ حروف من الأمر + شرطة + رقم).
 */
export function parseScan(raw, orders = []) {
  const code = norm(raw);
  if (!code) return { ok: false, reason: 'كود فاضي' };
  for (const o of orders) {
    // الكود المطبوع على الملصق بيبدأ برقم الأمر (1-01)، مش بمعرّف القاعدة (demo-o1).
    const idTail = norm(orderNoOf(o));
    if (!idTail) continue;
    if (!code.startsWith(idTail)) continue;
    const rest = code.slice(idTail.length).replace(/^-/, '');
    const unit = rest ? num(rest, 0) : 0;
    return { ok: true, orderId: o.id, orderLabel: orderDocLabel(o), unit: unit > 0 ? unit : null, code };
  }
  return { ok: false, reason: 'الكود مش بيخص أمر مفتوح', code };
}

/** تسجيل مسحة: مستند في سجل المسح. */
export function scanRecord(parsed = {}, stageKey, ctx = {}) {
  return {
    id: `scn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    kind: 'scan',
    code: parsed.code || '',
    orderId: parsed.orderId || null,
    orderLabel: parsed.orderLabel || '',
    unit: parsed.unit || null,
    stage: BENCH_STAGES.includes(stageKey) ? stageKey : 'cut',
    at: ctx.at || new Date().toISOString(),
    by: ctx.by || '',
    workshopId: ctx.workshopId || null
  };
}

/** حالة مراحل أمر من سجل المسح: أول مسحة لكل مرحلة. */
export function stagesFromScans(orderId, scans = []) {
  const out = {};
  for (const s of BENCH_STAGES) {
    const hit = scans.filter((x) => x.orderId === orderId && x.stage === s)
      .sort((a, b) => String(a.at).localeCompare(String(b.at)))[0];
    out[s] = hit ? String(hit.at).slice(0, 10) : null;
  }
  return out;
}

/** لوحة البنش: آخر المسحات + اللي لسه مفتوح لكل أمر. */
export function benchBoard(orders = [], scans = [], opts = {}) {
  const limit = num(opts.limit, 12);
  const recent = [...scans].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, limit);
  const open = orders.map((o) => {
    const stages = stagesFromScans(o.id, scans);
    const nextStage = BENCH_STAGES.find((s) => !stages[s]) || null;
    return { orderId: o.id, label: orderDocLabel(o), customer: (o.customer && o.customer.name) || '', stages, nextStage, done: !nextStage };
  }).filter((r) => !r.done);
  const today = opts.today || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const todayScans = scans.filter((s) => String(s.at).slice(0, 10) === today);
  return {
    recent, open,
    totals: {
      scansToday: todayScans.length,
      openOrders: open.length,
      byStage: BENCH_STAGES.reduce((a, s) => ({ ...a, [s]: todayScans.filter((x) => x.stage === s).length }), {})
    }
  };
}

/** المسحة دي تخص أنهاي مرحلة؟ المرحلة اللي بعد آخر مسحة للأمر. */
export function nextStageFor(orderId, scans = []) {
  const stages = stagesFromScans(orderId, scans);
  return BENCH_STAGES.find((s) => !stages[s]) || null;
}
