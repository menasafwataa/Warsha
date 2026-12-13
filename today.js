// ملخص النهاردة للورشة: إيه اللي مستحق، إيه اللي متأخر، وإيه اللي جاهز يبدأ.
// كله محسوب من الأوامر والطلبيات والاستلامات الموجودة — مفيش رقم بيتكتب بإيد.
import { deliveryState, stageOf } from './model.js';
import { orderReadiness } from './readiness.js';

const name = (o) => (o && o.customer && o.customer.name) || '—';

export function todaySummary({ orders = [], requests = [], deliveries = [], settings = {}, today = '' } = {}) {
  const now = new Date(`${today}T09:00:00`);
  const dueToday = [], late = [], ready = [], waiting = [];
  for (const o of orders || []) {
    if (!o || stageOf(o) === 'done') continue;
    const st = deliveryState(o, now);
    if (o.deliveryDate && o.deliveryDate === today) dueToday.push({ id: o.id, name: name(o), at: o.deliveryTime || '' });
    else if (st.key === 'late') late.push({ id: o.id, name: name(o), detail: st.label, date: o.deliveryDate || '' });
    let r = null;
    try { r = orderReadiness(o, { requests, deliveries, settings }); } catch { r = null; }
    if (r && r.ready && stageOf(o) === 'new') ready.push({ id: o.id, name: name(o) });
    else if (r && !r.ready) waiting.push({ id: o.id, name: name(o), open: r.open, keys: r.openKeys });
  }
  return { dueToday, late, ready, waiting, total: dueToday.length + late.length + ready.length };
}
