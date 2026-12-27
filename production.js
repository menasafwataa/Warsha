// جدولة الإنتاج: وعد للعميل، مراحل لكل أمر، بنشات بطاقة يومية، وتقرير «هيتأخر».
//
// كل أمر ليه:
//   dueDate  = اليوم اللي وعدت بيه العميل
//   stages   = قص / تجميع / زجاج / فحص (كل مرحلة: خلصت إمتى أو لسه)
//   bench    = البنش اللي شغال عليه
//
// الجدولة مش تخمين: بنرتب الأوامر المفتوحة بالوعد (الأقرب الأول، وبعده الأقدم إنشاء)،
// وبنحطها على البنشات بالترتيب بطاقة كل بنش في اليوم (أوامر/يوم). الناتج خطة أيام.
//
// «هيتأخر» بيتحسب من الواقع مش من الإحساس:
//   متأخر     = الوعد فات والمراحل ما كملتش
//   في الخطر  = الوعد فاضل له أيام أقل من الأيام اللي لسه محتاجة شغل على البنش
//   مظبوط     = الخطة بتخلص قبل الوعد

import { orderDocLabel, ORDER_STAGES } from './model.js';

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
/** اسم الأمر اللي المستخدم بيشوفه — من نفس مصدر كل الشاشات (model.js): رقم الأمر
 *  (#1) قبل أي اسم تاني، والمعرّف الخام مايتعرضش. خطة البنشات كانت بتكتب «#o1»
 *  من المعرّف الخام والقايمة تحتها بتكتب «#1» — نفس الأمر برقمين. */
const docLabel = (o) => orderDocLabel(typeof o === 'string' ? { id: o } : o);
const dayMs = 24 * 60 * 60 * 1000;
const iso = (d) => new Date(d).toISOString().slice(0, 10);
const parse = (d) => new Date(`${String(d).slice(0, 10)}T00:00:00Z`).getTime();

export const PROD_STAGES = [
  { key: 'cut', name: 'قص' },
  { key: 'assembly', name: 'تجميع' },
  { key: 'glazing', name: 'زجاج' },
  { key: 'qc', name: 'فحص' }
];
export const stageName = (k) => (PROD_STAGES.find((s) => s.key === k) || {}).name || k;

/** الأمر خلص فعلًا؟ مرحلته «تم»، أو أمر قديم مالوش مرحلة ومراحل إنتاجه كلها مخلصة. */
function orderDone(order = {}, stages = {}) {
  const key = String(order.stage || order.status || '');
  if (key === 'done') return true;
  if (key) return false;
  return PROD_STAGES.every((s) => !!stages[s.key]);
}

export function productionOf(order = {}) {
  const p = order.production || {};
  const stages = {};
  for (const s of PROD_STAGES) stages[s.key] = p.stages && p.stages[s.key] ? p.stages[s.key] : null;
  return {
    // الوعد محفوظ على الأمر في deliveryDate — قبل كده كان بيقرا production.dueDate
    // فكل الأوامر بتطلع «من غير وعد» وعدّادات التأخير على الرئيسية بتقول صفر
    dueDate: p.dueDate || order.deliveryDate || null,
    bench: p.bench || null,
    stages,
    // الأمر «خلص» لما مرحلته تبقى «تم». مراحل الإنتاج لوحدها مش كفاية:
    // أمر خلّص قص ودهان وفحص ولسه «تركيب» كان بيتحسب خلص، فيغيب عن المتأخر
    // وعن «أوامر مفتوحة» — وهو لسه ما اتركبش.
    done: orderDone(order, stages),
    doneCount: PROD_STAGES.filter((s) => !!stages[s.key]).length,
    nextStage: (PROD_STAGES.find((s) => !stages[s.key]) || {}).key || null
  };
}

/** v1094 (قرار مينا): أول مرحلة إنتاج تخلص والأمر لسه «مقاس» → الحالة تتقدّم «تصنيع» لوحدها.
 *  الشروط اللي قالها:
 *   ١. ما ترجعش لورا أبدًا — بس من «مقاس» لـ«تصنيع»، ومفيش أي تقدّم من مرحلة متقدمة.
 *   ٢. التغيير اليدوي بيغلب التلقائي: أول ما صاحب الورشة يغيّر الحالة بإيده (stageManualAt)
 *      التلقائي بيتقفل خلاص للأمر ده.
 *   ٣. التقدّم التلقائي بيتسجل في سجل مراحل الأمر بعلامة auto.
 *  صاحب الورشة مش مطالب يفرّق بين «حالة الطلب» و«مراحل الإنتاج» — البرنامج بيعمل الفرق عنه. */
export function autoAdvanceFromProduction(order = {}, stageKey, when = new Date().toISOString()) {
  if (!order || !order.id) return order;
  const first = ORDER_STAGES[0].key;
  const to = ORDER_STAGES[1].key;
  const stage = String(order.stage || order.status || first);
  if (stage !== first) return order;                 // مش «مقاس» → ما بنلمسش الحالة
  if (order.stageManualAt) return order;             // اتغيّرت بإيده قبل كده → التلقائي مقفول
  if (String(stageKey || '') !== PROD_STAGES[0].key) return order; // أول مرحلة إنتاج بس
  const history = Array.isArray(order.stageHistory) ? order.stageHistory.map((h) => ({ ...h })) : [];
  const last = history[history.length - 1];
  if (!last || last.stage !== to) history.push({ stage: to, at: String(when), auto: true, reason: 'production-first-stage' });
  return { ...order, stage: to, status: to, stageHistory: history };
}

/** تعليم مرحلة إنها خلصت (بيرجّع أمر جديد). */
export function markStage(order = {}, stageKey, ctx = {}) {
  const p = productionOf(order);
  if (!PROD_STAGES.some((s) => s.key === stageKey)) return order;
  return {
    ...order,
    production: {
      ...p,
      stages: { ...p.stages, [stageKey]: ctx.at || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) },
      bench: ctx.bench !== undefined ? ctx.bench : p.bench
    }
  };
}

export function setDueDate(order = {}, dueDate) {
  const p = productionOf(order);
  return { ...order, production: { ...p, dueDate: dueDate || null } };
}

export function setBench(order = {}, bench) {
  const p = productionOf(order);
  return { ...order, production: { ...p, bench: bench || null } };
}

/** الأوامر اللي لسه محتاجة شغل (مش مكتملة المراحل). */
export function openForProduction(orders = []) {
  return orders.filter((o) => !productionOf(o).done);
}

/**
 * خطة البنشات: ترتيب بالأقرب وعد، توزيع بطاقة يومية.
 * benches = [{ id, name, perDay }]
 */
export function benchPlan(orders = [], benches = [], opts = {}) {
  const today = opts.today || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const perDayDefault = num(opts.perDay, 2);
  const queue = openForProduction(orders)
    .map((o) => ({ order: o, p: productionOf(o) }))
    .sort((a, b) => {
      const da = a.p.dueDate || '9999-12-31';
      const db = b.p.dueDate || '9999-12-31';
      return da.localeCompare(db) || String(a.order.date || '').localeCompare(String(b.order.date || ''));
    });
  const slots = benches.map((b) => ({ id: b.id, name: b.name || b.id, perDay: Math.max(1, num(b.perDay, perDayDefault)), used: 0, day: 0, items: [] }));
  if (!slots.length) return { days: [], unassigned: queue.map((q) => q.order), benches: [] };
  const days = [];
  let cursor = 0;
  for (const q of queue) {
    // البنش اللي المستخدم اختاره بنفسه هو اللي بيحكم. قبل كده الخطة كانت بتوزّع
    // بالأدوار وتتجاهل الاختيار، فالكارت يفضل يقول «بنش ١» بعد الحفظ للبنش ٢.
    const pinned = q.p.bench ? slots.find((s) => s.id === q.p.bench) : null;
    let slot = pinned || slots[cursor % slots.length];
    let guard = 0;
    while (slot.used >= slot.perDay && guard < 1000) {
      slot.day += 1;
      slot.used = 0;
      if (!pinned) {
        cursor += 1;
        slot = slots[cursor % slots.length];
      }
      guard += 1;
    }
    const date = iso(parse(today) + slot.day * dayMs);
    const entry = { orderId: q.order.id, label: docLabel(q.order), customer: (q.order.customer && q.order.customer.name) || '', dueDate: q.p.dueDate, bench: slot.id, date, nextStage: q.p.nextStage };
    slot.items.push(entry);
    slot.used += 1;
    const day = days.find((d) => d.date === date);
    if (day) day.items.push(entry);
    else days.push({ date, items: [entry] });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  return {
    days,
    benches: slots.map((s) => ({ id: s.id, name: s.name, perDay: s.perDay, items: s.items })),
    unassigned: []
  };
}

/**
 * حالة كل أمر مقابل وعده.
 * planner = نتيجة benchPlan عشان نعرف يوم الخطة لكل أمر.
 */
export function deliveryRisk(orders = [], plan = null, opts = {}) {
  const today = opts.today || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const planned = new Map();
  if (plan && Array.isArray(plan.days)) {
    for (const d of plan.days) for (const it of d.items) planned.set(it.orderId, d.date);
  }
  const rows = orders.map((o) => {
    const p = productionOf(o);
    const plannedDate = planned.get(o.id) || null;
    let state = 'no-due';
    let daysLeft = null;
    if (p.dueDate) {
      daysLeft = Math.round((parse(p.dueDate) - parse(today)) / dayMs);
      // المتأخر الأول: أمر عدّى وعده ومرحلته لسه مش «تم» يبان متأخر حتى لو مراحل الإنتاج خلصت
      if (!p.done && daysLeft < 0) state = 'late';
      else if (p.done) state = 'done';
      else if (plannedDate && parse(plannedDate) > parse(p.dueDate)) state = 'at-risk';
      else if (daysLeft <= 2 && p.doneCount < PROD_STAGES.length) state = 'at-risk';
      else state = 'on-track';
    }
    return {
      orderId: o.id, label: docLabel(o), customer: (o.customer && o.customer.name) || '',
      dueDate: p.dueDate, plannedDate, daysLeft, state, doneCount: p.doneCount, nextStage: p.nextStage
    };
  });
  const by = (s) => rows.filter((r) => r.state === s);
  return {
    rows,
    late: by('late'),
    atRisk: by('at-risk'),
    onTrack: by('on-track'),
    noDue: by('no-due'),
    done: by('done'),
    totals: {
      all: rows.length,
      late: by('late').length,
      atRisk: by('at-risk').length,
      onTrack: by('on-track').length,
      noDue: by('no-due').length,
      done: by('done').length
    }
  };
}

export const RISK_LABEL = { late: 'متأخر', 'at-risk': 'في الخطر', 'on-track': 'مظبوط', 'no-due': 'من غير وعد', done: 'خلص' };
