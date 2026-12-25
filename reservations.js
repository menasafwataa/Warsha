// المتاح والمحجوز والناقص لكل أمر شغل.
//
// المشكلة اللي بيحلها: خمس أوامر مفتوحة كلها محتاجة نفس القطاع، والمخزون يكفي واحد ونص.
// لو كل أمر بصّ على المخزون لوحده هيقول «متاح» وهو مش متاح فعلًا.
//
// الحل: توزيع بالتسلسل — الأوامر بالترتيب الزمني (الأقدم الأول، ولو اتساوى التاريخ بالرقم)،
// وكل أمر بيحجز من الباقي بعد اللي قبله:
//   المتاح للأمر = اللي فضل في المخزون قبل ما ياخد هو
//   المحجوز      = أقل من (احتياجه بعد البواكي، المتاح)
//   الناقص       = احتياجه − المحجوز
// والبواكي بتتوزع بنفس الطريقة: الباقة اللي أمر خدها ما تتعرضش للي بعده.
//
// الأوامر اللي اتصرف لها مخزون خلاص (فيه مستند صرف) بتتقفل من التوزيع، لأن الصرف نفسه
// قلّل المخزون في stockBalances — ولو حسبناها تاني هتتحسب مرتين.

import { planOrder, stockBalances } from './stock.js';

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * @param {Array} orders أوامر الشغل المفتوحة
 * @param {Object} opts { reportOf(order), deliveries, issues, offcuts, adjustments, returns, kerfMm, endTrimMm, issuedIds }
 */
export function allocateReservations(orders = [], opts = {}) {
  const {
    reportOf = () => null,
    deliveries = [], issues = [], offcuts = [], adjustments = [], returns = [],
    kerfMm = 4, endTrimMm = 10
  } = opts;
  const issued = new Set(opts.issuedIds || issues.map((i) => i.orderId).filter(Boolean));
  const stock = stockBalances({ deliveries, issues, offcuts, adjustments, returns });
  const left = new Map(stock.map((r) => [`${r.profileSystem}|${r.role}|${r.color || ''}`, num(r.barsLeft)]));
  const pool = offcuts.map((o) => ({ ...o }));

  const queue = [...orders].filter((o) => !issued.has(o.id))
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.id).localeCompare(String(b.id)));

  const rows = [];
  for (const order of queue) {
    const report = reportOf(order);
    if (!report) continue;
    const plan = planOrder(report, {
      deliveries, issues, offcuts: pool, adjustments, returns, kerfMm, endTrimMm
    });
    let need = 0;
    let reserved = 0;
    const groups = [];
    for (const g of plan.rows || []) {
      const key = `${g.profileSystem}|${g.role}|${g.color || ''}`;
      const avail = Math.max(0, num(left.get(key)));
      const take = Math.min(num(g.barsNeeded), avail);
      left.set(key, avail - take);
      const short = num(g.barsNeeded) - take;
      need += num(g.barsNeeded);
      reserved += take;
      if (num(g.barsNeeded) || num(g.offcutsUsed)) {
        groups.push({
          profileSystem: g.profileSystem, profileName: g.profileName, role: g.role, roleName: g.roleName,
          color: g.color || '', barsNeeded: num(g.barsNeeded), available: avail, reserved: take, short,
          offcutsUsed: num(g.offcutsUsed), offcutsMm: num(g.offcutMm)
        });
      }
    }
    // البواكي اللي الأمر ده خدها بتتشال من البول عشان ما تتعرضش لأمر تاني
    for (const g of plan.rows || []) {
      for (const id of g.offcutIds || []) {
        const idx = pool.findIndex((o) => o.id === id);
        if (idx >= 0) pool[idx].usedBy = order.id;
      }
    }
    // الأمر اللي مفيش له خطة قص (قطاعه مش مسجل أو طول العود مش متحدد) أرقامه مش معروفة،
    // مش أصفار — صفر عود لوحدة حقيقية رقم كاذب.
    // «معروف» يعني في خطة قص فعلًا وفيها أعواد أو بواكي. صفوف بقيمة صفر معناها
    // إن البيانات ناقصة (أوزان/أطوال مش مسجلة) — ودي «مش معروف» مش صفر.
    const offcutsUsed = (plan.rows || []).reduce((a, g) => a + num(g.offcutsUsed), 0);
    const hasPlan = (plan.rows || []).length > 0 && (need > 0 || offcutsUsed > 0);
    rows.push({
      orderId: order.id,
      label: order.label || order.id,
      date: order.date || '',
      customer: (order.customer && order.customer.name) || order.customerName || '',
      need: hasPlan ? need : null,
      reserved: hasPlan ? reserved : null,
      short: hasPlan ? r2(need - reserved) : null,
      ready: hasPlan && need > 0 && reserved >= need,
      known: hasPlan,
      offcutsUsed,
      groups
    });
  }

  return {
    rows,
    closed: orders.length - queue.length,
    totals: {
      orders: rows.length,
      // المجاميع بتحسب الأوامر المعروفة بس، واللي مش معروف بيتعد لوحده
      need: rows.reduce((a, r) => a + (r.known ? num(r.need) : 0), 0),
      reserved: rows.reduce((a, r) => a + (r.known ? num(r.reserved) : 0), 0),
      short: r2(rows.reduce((a, r) => a + (r.known ? num(r.short) : 0), 0)),
      ready: rows.filter((r) => r.ready).length,
      partial: rows.filter((r) => r.known && r.reserved > 0 && r.short > 0).length,
      blocked: rows.filter((r) => r.known && r.reserved === 0 && r.short > 0).length,
      unknown: rows.filter((r) => !r.known).length
    }
  };
}

/**
 * المحجوز لكل قطاع/جزء/لون من نتيجة التوزيع، والمتاح = اللي في المخزن − المحجوز.
 * @param {Array} rows صفوف allocateReservations
 * @param {Array} balances صفوف stockBalances
 */
export function reservedByGroup(rows = [], balances = []) {
  const key = (g) => `${g.profileSystem || ''}|${g.role || 'frame'}|${g.color || ''}`;
  const reserved = new Map();
  for (const r of rows) {
    for (const g of r.groups || []) {
      const k = key(g);
      reserved.set(k, r2((reserved.get(k) || 0) + num(g.reserved)));
    }
  }
  return balances.map((b) => {
    const onHand = num(b.barsLeft);
    const held = r2(reserved.get(key(b)) || 0);
    return {
      profileSystem: b.profileSystem, role: b.role, color: b.color || '',
      onHand, reserved: held, available: r2(onHand - held)
    };
  });
}
