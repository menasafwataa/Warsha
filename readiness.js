// جاهزية أمر الشغل: «الأمر ده جاهز يبدأ ولا ناقصه إيه؟»
//
// كل بند بيتحسب من بيانات موجودة فعلًا: حصر الأمر نفسه (مش إدخال جديد)،
// طلبيات الشراء المربوطة بالأمر (orderId)، والاستلامات المسجلة عليها.
// البند اللي الأمر مش مطالب بيه خالص (أمر مفيهوش زجاج مثلًا) مابيتحسبش ناقص — بيتشال من القايمة.
import { materialsReport } from './matreport.js';
import { orderChecklist } from './model.js';
import { poProgress } from './purchaseorders.js';

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const r1 = (n) => Math.round(n * 10) / 10;
const KIND_OF = { profile: 'profile', glass: 'glass', accessory: 'accessory' };

/** حصر الأمر: الكميات المطلوبة لكل نوع. */
function requiredByKind(order, settings) {
  const rep = materialsReport(order, settings);
  const glassArea = num(rep?.totals?.glassAreaM2) || (rep?.glass || []).reduce((a, g) => a + num(g.areaM2), 0);
  const accessories = (rep?.accessories || []).reduce((a, x) => a + num(x.qty), 0);
  return { bars: num(rep?.totals?.bars), glassArea: r1(glassArea), accessories: r1(accessories) };
}

/** اللي اتطلب واتستلم لكل نوع من طلبيات الأمر. */
function orderedByKind(orderId, requests, deliveries) {
  const out = { profile: { ordered: 0, received: 0, openPoId: null, pos: [] }, glass: { ordered: 0, received: 0, openPoId: null, pos: [] }, accessory: { ordered: 0, received: 0, openPoId: null, pos: [] } };
  for (const po of requests || []) {
    if (!po || po.orderId !== orderId) continue;
    const prog = poProgress(po, deliveries || []);
    for (const l of prog.lines || []) {
      const kind = KIND_OF[l.kind] || 'profile';
      out[kind].ordered += num(l.bars);
      out[kind].received += num(l.received);
      out[kind].pos.push(po.id);
      if (num(l.remaining) > 0 && !out[kind].openPoId) out[kind].openPoId = po.id;
    }
  }
  for (const k of Object.keys(out)) {
    out[k].ordered = r1(out[k].ordered);
    out[k].received = r1(out[k].received);
  }
  return out;
}

/**
 * جاهزية الأمر. كل بند: { key, state, params, href } — والحالات كلها ليها أيقونة واحدة في الكارت.
 * href بيفتح نفس الأمر على الخطوة اللي بتقفل البند.
 */
// الحالات اللي البند بيبقى خلص بيها. «اتصرف من المخزن» خلص: الخامة خرجت وبقت على الأمر
// واتحسبت تكلفتها. قبل كده الكارت كان بيرسم لها ✓ أخضر ومعاها «ناقص ٤ · ٢ من ٦» —
// رقم على الشاشة مش بيتجمع من سطوره.
export const READY_DONE_STATES = ['done', 'issued'];
export const READY_STATE_ICONS = { done: '✓', issued: '✓', ordered: '◐', partial: '◐', missing: '✕' };
export const READY_STATE_COLORS = { done: '#1c7a4a', issued: '#1c7a4a', ordered: '#b06a00', partial: '#b06a00', missing: '#b03030' };
export function orderReadiness(order = {}, { requests = [], deliveries = [], settings = {}, issues = [] } = {}) {
  const id = order.id || '';
  const items = [];
  const add = (key, state, params = {}, href = '') => items.push({ key, state, params, href });

  // ١) المقاسات والتصميم
  let problems = [];
  try { problems = orderChecklist(order, { priceLocked: !!order.priceLocked }) || []; } catch { problems = []; }
  if (problems.length) add('design', 'missing', { list: problems.slice(0, 3).map((p) => p.label).join(' · ') }, `#/order/${id}/edit`);
  else add('design', 'done', {}, `#/order/${id}/edit`);

  // ٢) التسعير
  if (!(num(order.total) > 0) || order.priceLocked) add('price', 'missing', {}, `#/order/${id}/edit`);
  else add('price', 'done', {}, `#/order/${id}/edit`);

  // ٣) الخامات والزجاج والإكسسوارات — كل نوع بيتحسب بس لو الأمر محتاجه
  let need = null;
  try { need = requiredByKind(order, settings); } catch { need = null; }
  if (need) {
    const got = orderedByKind(id, requests, deliveries);
    const rows = [
      { kind: 'profile', key: 'materials', need: need.bars, unit: 'bars' },
      { kind: 'glass', key: 'glass', need: need.glassArea, unit: 'm2' },
      { kind: 'accessory', key: 'accessories', need: need.accessories, unit: 'pcs' }
    ];
    // v727: الصرف من المخزن جاهزية كمان. قبل كده الشاشة كانت بتقول «لسه ما اتطلبتش»
    // بعد ما ٣ عواد اتصرفوا فعلًا للأمر — «مش متصرف» مش زي «مش متشترى».
    const issuedBars = (issues || [])
      .filter((i) => String(i.orderId || '') === String(id))
      .reduce((a2, i) => a2 + (i.lines || []).reduce((b, l) => b + (Number(l.bars) || 0), 0), 0);
    for (const row of rows) {
      if (!(row.need > 0)) continue; // الأمر مش مطالب بيه — مابيتقالش ناقص
      const g = got[row.kind];
      if (row.kind === 'profile' && issuedBars > 0) {
        const cover = g.received + issuedBars;
        const p2 = { need: row.need, got: cover, left: r1(Math.max(0, row.need - cover)), issued: issuedBars };
        if (cover + 0.05 >= row.need) add('materials', 'issued', p2, `#/order/${id}/materials`);
        else add('materials', 'partial', p2, `#/order/${id}/materials`);
        continue;
      }
      const params = { need: row.need, got: g.received, left: r1(Math.max(0, row.need - g.received)) };
      if (!g.ordered) add(row.key, 'missing', params, `#/order/${id}/buy`);
      else if (g.received <= 0) add(row.key, 'ordered', params, g.openPoId ? `#/request/${g.openPoId}` : `#/order/${id}/buy`);
      else if (g.received + 0.05 < row.need) add(row.key, 'partial', params, g.openPoId ? `#/request/${g.openPoId}` : `#/order/${id}/buy`);
      else add(row.key, 'done', params, g.pos[0] ? `#/request/${g.pos[0]}` : `#/order/${id}/buy`);
    }
  }

  // ٤) ميعاد التسليم
  if (!order.deliveryDate) add('delivery', 'missing', {}, `#/order/${id}/edit`);
  else add('delivery', 'done', { date: order.deliveryDate }, `#/order/${id}/edit`);

  const open = items.filter((i) => !READY_DONE_STATES.includes(i.state));
  return { items, open: open.length, ready: open.length === 0, openKeys: open.map((i) => i.key) };
}
