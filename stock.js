// المخزون والمشتريات: كل رقم بيتحسب من المستندات — توريد، صرف لأمر شغل، وبواقي قص.
// مفيش جدول أرصدة مخزّن بيتعدّل في مكانه، عشان الرصيد ما يبقاش رقم بيغلط في صمت.
//
// المستندات:
//   توريد (delivery): مورد + تاريخ + قطاع + جزء + لون + عدد أعواد + وزن فعلي + سعر + نقدي/آجل.
//   صرف (issue):     أمر شغل + بنود (قطاع/جزء/لون/عدد أعواد). الأمر بيعمل صرف واحد بس،
//                    وإعادة الحفظ بتستبدله مش بتضيف عليه.
//   باقة قص (offcut): قطعة باقية من أمر شغل بطول معيّن، بتنفع لأمر تاني بنفس القطاع واللون.
//
// أمر الشراء = النواقص = المطلوب من أمر الشغل − (المخزون + بواقي القص الصالحة).

import { nest, totalWaste } from './nesting.js';
import { MAIN_WAREHOUSE_ID } from './warehouses.js';

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const r1 = (n) => Math.round((Number(n) || 0) * 10) / 10;
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
// v720: مفتاح المخزون لازم يتوحّد — «White» و«white» و« White » صنف واحد.
// قبل كده الصرف من لون مكتوب بحرف صغير كان بيفتح سطر جديد ويطلع رصيد سالب.
// v723: كود لون واحد لكل الأسماء — «أبيض» (من قايمة الأمر) و«White» (مكتوب في الشراء)
// و«white» لازم يبقوا نفس الصنف. قبل كده كانوا ٣ أصناف والرصيد بيطلع سالب.
const COLOUR_CODES = {
  'أبيض': 'white', 'white': 'white',
  'رصاصي': 'grey', 'رمادي': 'grey', 'grey': 'grey', 'gray': 'grey',
  'أسود': 'black', 'black': 'black',
  'خشبي': 'wood', 'wood': 'wood',
  'ذهبي': 'gold', 'gold': 'gold',
};
export const stockColourKey = (c) => {
  const raw = String(c == null ? '' : c).trim().replace(/\s+/g, ' ');
  const low = raw.toLowerCase();
  return COLOUR_CODES[raw] || COLOUR_CODES[low] || low;
};
const normColor = stockColourKey;
const keyOf = (g) => `${g.profileSystem}|${g.role}|${normColor(g.color)}`;

/** أسماء أجزاء القطاع بالعربي — مصدر واحد للشاشة والورق والتصدير. */
export const ROLE_AR = {
  frame: 'قايم/حلق', sash: 'درفة', sashW: 'درفة عرض', sashV: 'درفة ارتفاع',
  bead: 'كعب', interlock: 'قائم تشابك', kick: 'كعب سفلي', threshold: 'عتبة',
  mullion: 'قايم وسط', glass: 'زجاج', screen: 'شبك/سلك'
};
/** اسم الجزء بالعربي، ولو المفتاح مش معروف بيرجع زي ما هو. */
export const roleAr = (r) => ROLE_AR[r] || r || '';

export const TERMS = [
  { key: 'cash', name: 'نقدي' },
  { key: 'credit', name: 'آجل' }
];
export const termsName = (k) => (TERMS.find((t) => t.key === k) || TERMS[1]).name;

/** توريد من مورد: كل رقم مطبوع على الفاتورة بيتسجل زي ما هو. */
export function deliveryRecord({
  supplierId, date, profileSystem, role, color, bars, barLengthMm,
  totalKg, pricePerKg, pricePerBar, terms, invoiceNo, note
} = {}) {
  const b = Number(bars) || 0;
  const len = Number(barLengthMm) || 6000;
  const kg = totalKg === '' || totalKg == null ? null : Number(totalKg);
  const perKg = pricePerKg === '' || pricePerKg == null ? null : Number(pricePerKg);
  const perBar = pricePerBar === '' || pricePerBar == null ? null : Number(pricePerBar);
  // المبلغ: بالمتر/العود لو مسجل، وإلا بالكيلو، وإلا مش معروف (مش بنخترع رقم)
  let amount = null;
  if (perBar != null && b > 0) amount = r2(perBar * b);
  else if (perKg != null && kg != null) amount = r2(perKg * kg);
  return {
    id: uid('dlv'),
    kind: 'delivery',
    supplierId: supplierId || null,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    profileSystem, role: role || 'frame', color: color || '',
    bars: b, barLengthMm: len,
    totalKg: kg, kgPerBar: kg != null && b > 0 ? r1(kg / b) : null,
    kgPerM: kg != null && b > 0 && len > 0 ? Math.round((kg / (b * len / 1000)) * 10000) / 10000 : null,
    pricePerKg: perKg, pricePerBar: perBar,
    amount, terms: terms || 'credit',
    invoiceNo: invoiceNo || '', note: note || '',
    savedAt: new Date().toISOString()
  };
}

/** صرف لأمر شغل: بنود بالقطاع والجزء واللون وعدد الأعواد. */
let issueSeq = 0;
export function issueRecord({ orderId, orderLabel, date, lines, note, warehouseId } = {}) {
  // معرّف فريد لكل مستند صرف: كان `iss-<orderId>` ثابت، فالصرف التاني لنفس الأمر
  // كان بيستبدل الأول ويرجّع أعواد للمخزون (١٤ → ١٦ في المثال).
  issueSeq += 1;
  return {
    id: `iss-${orderId || uid('o')}-${Date.now().toString(36)}-${issueSeq}`,
    kind: 'issue',
    orderId: orderId || null,
    orderLabel: orderLabel || '',
    // المستودع اللي اتصرف منه: من غيره الصرف بيتحسب على الرئيسي دايمًا،
    // فمستودع تاني بيبان فيه رصيد مش حقيقي.
    warehouseId: warehouseId || MAIN_WAREHOUSE_ID,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    lines: (lines || []).map((l) => ({
      profileSystem: l.profileSystem, role: l.role || 'frame', color: l.color || '',
      bars: Number(l.bars) || 0, barLengthMm: Number(l.barLengthMm) || 6000,
      kg: l.kg == null || l.kg === '' ? null : r2(l.kg)
    })),
    note: note || '',
    savedAt: new Date().toISOString()
  };
}

/** باقة قص صالحة: بتتسجل بأمرها، وبتتحسب مستهلكة لما أمر تاني ياخدها. */
export function offcutRecord({ profileSystem, role, color, lengthMm, orderId, date, warehouseId } = {}) {
  return {
    id: uid('off'),
    warehouseId: warehouseId || MAIN_WAREHOUSE_ID,
    kind: 'offcut',
    profileSystem, role: role || 'frame', color: color || '',
    lengthMm: Math.round(Number(lengthMm) || 0),
    orderId: orderId || null,
    date: date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    usedBy: null, usedDate: null,
    savedAt: new Date().toISOString()
  };
}

/** الوزن الفعلي للمتر من توريد: الكيلو ÷ (عدد الأعواد × طول العود بالمتر). */
export function deliveryKgPerM(d) {
  if (!d) return null;
  if (d.kgPerM > 0) return d.kgPerM;
  if (d.totalKg > 0 && d.bars > 0 && d.barLengthMm > 0) {
    return Math.round((d.totalKg / (d.bars * d.barLengthMm / 1000)) * 10000) / 10000;
  }
  return null;
}

/** آخر وزن فعلي مسجّل لقطاع/جزء من التوريدات (بالترتيب الزمني) — الوزن بيتغير من عود للتاني. */
export function actualWeight(deliveries = [], profileSystem, role) {
  const rows = deliveries
    .filter((d) => d.kind === 'delivery' && d.profileSystem === profileSystem
      && (!role || d.role === role) && deliveryKgPerM(d) > 0)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!rows.length) return null;
  return { kgPerM: deliveryKgPerM(rows[0]), date: rows[0].date, deliveryId: rows[0].id, bars: rows[0].bars };
}

/**
 * رصيد المخزون من المستندات: توريد − صرف، لكل قطاع/جزء/لون.
 * الأعواد بتتحسب بالعدد، والكيلو بالوزن المسجّل على المستند.
 */
export function stockBalances({ deliveries = [], issues = [], offcuts = [], returns = [], adjustments = [], stockTransfers = [], warehouseId = null } = {}) {
  // فلتر مستودع: لو اتحدد، بنحسب اللي فيه بس (المستندات القديمة اللي مالهاش مستودع بتتحسب على المستودع الرئيسي)
  const whOf = (doc) => doc.warehouseId || MAIN_WAREHOUSE_ID;
  const inScope = (doc) => !warehouseId || whOf(doc) === warehouseId;
  const map = new Map();
  const row = (g) => {
    const k = keyOf(g);
    if (!map.has(k)) {
      map.set(k, {
        profileSystem: g.profileSystem, role: g.role || 'frame', color: g.color || '',
        barsIn: 0, barsOut: 0, barsLeft: 0, kgIn: 0, kgOut: 0,
        // تفصيل الوارد والصادر: نفس الإجمالي، بس كل خروج معروف طالع من فين
        barsGoodsIn: 0, barsIssued: 0, barsToSupplier: 0,
        barsAdjIn: 0, barsAdjOut: 0, barsTransferIn: 0, barsTransferOut: 0,
        offcutsIn: 0, offcutsUsed: 0, offcutMmLeft: 0, lastDelivery: null
      });
    }
    return map.get(k);
  };
  for (const d of deliveries) {
    if (d.kind && d.kind !== 'delivery') continue;
    if (!inScope(d)) continue;
    const r = row(d);
    r.barsIn += Number(d.bars) || 0;
    r.barsGoodsIn += Number(d.bars) || 0;
    r.kgIn = r2(r.kgIn + (Number(d.totalKg) || 0));
    if (!r.lastDelivery || String(d.date) > String(r.lastDelivery)) r.lastDelivery = d.date;
  }
  for (const it of issues) {
    if (!inScope(it)) continue;
    for (const l of it.lines || []) {
      const r = row(l);
      r.barsOut += Number(l.bars) || 0;
      r.barsIssued += Number(l.bars) || 0;
      r.kgOut = r2(r.kgOut + (Number(l.kg) || 0));
    }
  }
  // المرتجعات: مرتجع شراء بيطلّع أعواد، ومرتجع بيع بيفكّ الوحدة بيرجّع أعواد
  for (const ret of returns) {
    if (!inScope(ret)) continue;
    if (ret.kind === 'purchase') {
      for (const l of ret.lines || []) {
        const rr = row(l);
        const bars = Number(l.bars) || 0;
        rr.barsOut += bars;
        rr.barsToSupplier += bars;
        // الوزن بينزل مع الأعواد. قبل كده كان بيتخصم عدد الأعواد بس، فالوزن يفضل زي ما هو
        // وأي حساب بالكيلو (تكلفة الكيلو، تقارير الوزن، الهالك) ياخد وزن أعواد مش موجودة.
        const lineKg = Number(l.totalKg);
        if (Number.isFinite(lineKg) && lineKg > 0) rr.kgOut = r2(rr.kgOut + lineKg);
        else if (bars > 0 && rr.barsIn > 0) {
          // مفيش وزن مكتوب على سطر المرتجع: بنستخدم متوسط وزن العود اللي دخل من نفس البند
          const avgKgPerBar = rr.kgIn / rr.barsIn;
          if (avgKgPerBar > 0) rr.kgOut = r2(rr.kgOut + bars * avgKgPerBar);
        }
      }
    } else if (ret.kind === 'sale') {
      for (const l of ret.restock || []) {
        const rr = row(l);
        rr.barsIn += Number(l.bars) || 0;
        rr.barsGoodsIn += Number(l.bars) || 0;
      }
    }
  }
  // تسويات الجرد: زيادة أو نقص موقّع من مستند الجرد
  for (const a of adjustments) {
    if (!inScope(a)) continue;
    const rr = row(a);
    const bars = Number(a.bars) || 0;
    if (bars > 0) { rr.barsIn += bars; rr.barsAdjIn += bars; }
    else if (bars < 0) { rr.barsOut += -bars; rr.barsAdjOut += -bars; }
  }
  // تحويل بين مستودعين: بيطلع من المصدر ويدخل للوجهة، والاتنين بنفس القطاع والجزء واللون
  for (const t of stockTransfers) {
    for (const l of t.lines || []) {
      const bars = Number(l.bars) || 0;
      if (!(bars > 0)) continue;
      if (!warehouseId || warehouseId === t.fromId) { row(l).barsOut += bars; row(l).barsTransferOut += bars; }
      if (!warehouseId || warehouseId === t.toId) { row(l).barsIn += bars; row(l).barsTransferIn += bars; }
    }
  }
  for (const o of offcuts) {
    if (!inScope(o)) continue;
    const r = row(o);
    if (o.usedBy) { r.offcutsUsed += 1; }
    else { r.offcutsIn += 1; r.offcutMmLeft += Number(o.lengthMm) || 0; }
  }
  return [...map.values()]
    .map((r) => ({ ...r, barsLeft: r.barsIn - r.barsOut, kgLeft: r2(r.kgIn - r.kgOut) }))
    .sort((a, b) => String(a.profileSystem).localeCompare(String(b.profileSystem))
      || a.role.localeCompare(b.role) || String(a.color).localeCompare(String(b.color), 'ar'));
}

/**
 * سجل حركة صنف واحد (قطاع/جزء/لون) بالترتيب الزمني، وكل سطر بيبدأ من الرصيد اللي قبله.
 * المصدر هو المستندات نفسها اللي الرصيد بيتحسب منها — مش رقم مخزّن.
 * آخر سطر لازم يساوي رصيد الصنف في جدول الأرصدة؛ لو مش مطابق بنقولها.
 */
export function stockMoves(docs = {}, key = {}, opts = {}) {
  const { deliveries = [], issues = [], returns = [], adjustments = [], stockTransfers = [] } = docs;
  const same = (x) => (x.profileSystem || '') === (key.profileSystem || '')
    && (x.role || 'frame') === (key.role || 'frame')
    && normColor(x.color) === normColor(key.color);
  const rows = [];
  const add = (date, time, type, ref, barsIn, barsOut) => rows.push({
    date: date || '', time: time || '', type, ref: ref || '',
    in: r2(barsIn || 0), out: r2(barsOut || 0)
  });
  // الوقت بتوقيت الجهاز مش UTC — اللي بيسجّل الساعة ٩ الصبح لازم يشوف ٩
  const timeOf = (d) => {
    const t = d.savedAt || d.createdAt || d.at || '';
    if (!t) return '';
    const dt = new Date(t);
    if (Number.isNaN(dt.getTime())) {
      const m = /T(\d{2}:\d{2})/.exec(String(t));
      return m ? m[1] : '';
    }
    return String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
  };
  // المرجع اللي بيتكتب على السطر لازم يكون رقم مستند يقدر مينا يدوّر بيه، مش id داخلي
  const numOf = (list, prefix, extra = []) => {
    const sorted = [...list].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const map = new Map();
    sorted.forEach((x, i) => map.set(x, prefix + ' #' + (i + 1)));
    return map;
  };
  const delivNo = numOf(deliveries.filter((d) => (!d.kind || d.kind === 'delivery') && same(d)), 'توريد');
  const adjNo = numOf(adjustments.filter(same), 'جرد');
  const retNo = numOf(returns.filter((r) => same(r) || (r.lines || []).some(same) || (r.restock || []).some(same)), 'مرتجع');
  const issNo = numOf(issues.filter((it) => (it.lines || []).some(same)), 'أمر');
  for (const d of deliveries) {
    if (d.kind && d.kind !== 'delivery') continue;
    if (!same(d)) continue;
    add(d.date, timeOf(d), 'توريد', d.invoiceNo || d.docNo || delivNo.get(d) || '', d.bars, 0);
  }
  for (const it of issues) {
    for (const l of it.lines || []) {
      if (!same(l)) continue;
      // رقم أمر الشغل هو المرجع (زي «أمر #1») — اسم العميل مش مرجع مستند
      add(it.date, timeOf(it), 'صرف', issNo.get(it) || it.orderLabel || '', 0, l.bars);
    }
  }
  for (const r of returns) {
    if (r.kind === 'purchase') {
      for (const l of r.lines || []) {
        if (!same(l)) continue;
        add(r.date, timeOf(r), 'مرتجع مورد', r.docNo || retNo.get(r) || '', 0, l.bars);
      }
    } else if (r.kind === 'sale') {
      for (const l of r.restock || []) {
        if (!same(l)) continue;
        add(r.date, timeOf(r), 'مرتجع عميل', r.docNo || retNo.get(r) || '', l.bars, 0);
      }
    }
  }
  for (const a of adjustments) {
    if (!same(a)) continue;
    const bars = Number(a.bars) || 0;
    if (!bars) continue;
    // السبب اللي كتبه الإنسان بيظهر كمرجع للحركة؛ النص الافتراضي مش مرجع
    const reason = a.note && !/^(زيادة|نقص) من جرد$/.test(String(a.note)) ? a.note : '';
    add(a.date, timeOf(a), 'تسوية جرد', reason || adjNo.get(a) || a.countId || '', bars > 0 ? bars : 0, bars < 0 ? -bars : 0);
  }
  for (const t of stockTransfers) {
    for (const l of t.lines || []) {
      if (!same(l)) continue;
      const bars = Number(l.bars) || 0;
      if (!(bars > 0)) continue;
      add(t.date, timeOf(t), 'تحويل خارج', '', 0, bars);
      add(t.date, timeOf(t), 'تحويل داخل', '', bars, 0);
    }
  }
  rows.sort((a, b) => (a.date + ' ' + a.time).localeCompare(b.date + ' ' + b.time));
  let bal = 0;
  for (const r of rows) { bal = r2(bal + r.in - r.out); r.balance = bal; }
  const out = [{ date: '', time: '', type: 'رصيد افتتاحي', ref: '', in: 0, out: 0, balance: 0, opening: true }, ...rows];
  const closing = bal;
  const tableBalance = opts.tableBalance == null ? null : r2(opts.tableBalance);
  return {
    rows: out,
    closing,
    tableBalance,
    balanced: tableBalance == null ? null : tableBalance === closing
  };
}

/**
 * توزيع قطعة على بواقي القص المتاحة: الأصغر اللي يستحمل القطعة الأول
 * (عشان الباقة الكبيرة تفضل تنفع لقطعة كبيرة).
 * بيرجع {used: [offcut...], rest: [pieces...]}
 */
export function consumeOffcuts(pieces, offcuts, { kerfMm = 4, minOffcutMm = 300 } = {}) {
  const pool = offcuts
    .filter((o) => !o.usedBy)
    .map((o) => ({ ...o }))
    .sort((a, b) => a.lengthMm - b.lengthMm);
  const used = [];
  const rest = [];
  const remainders = [];
  for (const p of [...pieces].sort((a, b) => b.lengthMm - a.lengthMm)) {
    const need = p.lengthMm + kerfMm;
    const hit = pool.find((o) => o.lengthMm >= need);
    if (hit) {
      used.push({ ...hit, forLengthMm: p.lengthMm });
      pool.splice(pool.indexOf(hit), 1);
      // باقي الباقة بيرجع للمخزون كباقة أصغر — كان بيضيع خلاص،
      // فأمر تاني كان بيشتري عود جديد وفيه باقة صالحة.
      const left = r2(hit.lengthMm - need);
      if (left >= Number(minOffcutMm || 0)) {
        const tail = { ...hit, id: null, remainderOf: hit.id, lengthMm: left, usedBy: null };
        pool.push(tail);
        remainders.push(tail);
      }
    } else {
      rest.push(p);
    }
  }
  return { used, rest, remainders };
}

/**
 * خطة أمر شغل: لكل قطاع/جزء/لون — القطع المطلوبة، اللي بيتغطى من بواقي القص،
 * الأعواد المطلوبة، اللي بيتغطى من المخزون، والناقص اللي بيتشرى.
 * report = نتيجة materialsReport (بتشيل اللون في مجموعاتها).
 */
export function planOrder(report, { deliveries = [], issues = [], offcuts = [], returns = [], adjustments = [], stockTransfers = [], kerfMm = 4, endTrimMm = 10, minOffcutMm = 300 } = {}) {
  const groups = (report && report.groups) || [];
  // نفس مصدر شاشة المخزون بالظبط: الجرد ومرتجع الشراء والتحويلات بتقلّل المتاح
  const stock = new Map(stockBalances({ deliveries, issues, offcuts, returns, adjustments, stockTransfers }).map((r) => [keyOf(r), r]));
  const rows = [];
  for (const g of groups) {
    const key = keyOf(g);
    const pool = offcuts.filter((o) => !o.usedBy && keyOf(o) === key);
    const pieces = [];
    for (const p of g.pieces) for (let i = 0; i < p.count; i++) pieces.push({ lengthMm: p.cutMm, netMm: p.netMm });
    const { used, rest, remainders } = consumeOffcuts(pieces, pool, { kerfMm, minOffcutMm });
    // الأعواد المطلوبة بعد بواقي القص: نفس توزيع البرنامج على العود
    const barLen = g.barLengthMm || 6000;
    // نفس محرك التقطيع بتاع البرنامج — مفيش توزيع تاني بيتحسب هنا
    let bars = 0;
    if (rest.length) {
      bars = nest(rest.map((p) => ({ lengthMm: p.lengthMm })), {
        lengthMm: barLen, kerfMm, endTrimMm, minOffcutMm: 0
      }).barCount;
    }
    const s = stock.get(key) || { barsLeft: 0 };
    const fromStock = Math.max(0, Math.min(bars, s.barsLeft));
    rows.push({
      profileSystem: g.profileSystem, profileName: g.label, code: g.code || '', role: g.role, roleName: g.roleName,
      color: g.color || '', barLengthMm: barLen, pricePerKg: g.pricePerKg,
      pieces: pieces.length, offcutsUsed: used.length, offcutIds: used.map((o) => o.id),
      // البواكي الصغيرة اللي رجعت من الباقات المستخدمة — بتتسجل باقات جديدة
      offcutRemainders: remainders.map((o) => ({ profileSystem: g.profileSystem, role: g.role, color: g.color || '', lengthMm: o.lengthMm, remainderOf: o.remainderOf })),
      offcutMm: used.reduce((a, o) => a + o.lengthMm, 0),
      barsNeeded: bars, barsFromStock: fromStock,
      barsToBuy: Math.max(0, bars - fromStock),
      stockLeft: s.barsLeft
    });
  }
  return {
    rows,
    // البواكي الراجعة من الباقات المستخدمة (باقة استُخدم جزء منها والباقي لسه ينفع)
    offcutRemainders: rows.flatMap((r) => r.offcutRemainders || []),
    totals: {
      pieces: rows.reduce((a, r) => a + r.pieces, 0),
      offcutsUsed: rows.reduce((a, r) => a + r.offcutsUsed, 0),
      offcutsReturned: rows.reduce((a, r) => a + (r.offcutRemainders || []).length, 0),
      barsNeeded: rows.reduce((a, r) => a + r.barsNeeded, 0),
      barsFromStock: rows.reduce((a, r) => a + r.barsFromStock, 0),
      barsToBuy: rows.reduce((a, r) => a + r.barsToBuy, 0)
    }
  };
}

/**
 * أمر الشراء: النواقص مقسّمة على الموردين.
 * كل مورد عنده سعر لكل قطاع (مرة واحدة)، والتوزيع الافتراضي على الأرخص، والورشة تعدّل قبل الطباعة.
 * أمر الشراء ورقة طلب — مش مستند مالي.
 */
export function purchaseOrder(plan, { suppliers = [], prices = {}, assignment = {} } = {}) {
  const rows = ((plan && plan.rows) || []).filter((r) => r.barsToBuy > 0);
  const bySupplier = new Map();
  for (const r of rows) {
    const key = `${r.profileSystem}|${r.role}`;
    // الأرخص: سعر المورد للقطاع ده لو مسجّل
    // سعر المورد للقطاع: الجزء بالجزء لو مسجّل، وإلا سعر القطاع كله
    // السعر ممكن يكون مسجّل للجزء نفسه، أو للقطاع كله، أو للقطاع بعلامة «كل الأجزاء» (زي شاشة المورد)
    const priceOf = (sid) => prices[`${sid}|${key}`] || prices[`${sid}|${r.profileSystem}`]
      || prices[`${sid}|${r.profileSystem}|*`] || {};
    let chosen = assignment[key];
    if (!chosen) {
      let best = null;
      for (const s of suppliers) {
        const p = priceOf(s.id);
        const val = p && p.pricePerBar > 0 ? p.pricePerBar : null;
        if (val != null && (best == null || val < best.price)) best = { id: s.id, price: val };
      }
      chosen = best ? best.id : (suppliers[0] && suppliers[0].id) || null;
    }
    if (!chosen) continue;
    if (!bySupplier.has(chosen)) bySupplier.set(chosen, []);
    const p = priceOf(chosen);
    bySupplier.get(chosen).push({
      ...r, supplierId: chosen,
      pricePerBar: p.pricePerBar > 0 ? p.pricePerBar : null,
      pricePerKg: p.pricePerKg > 0 ? p.pricePerKg : null
    });
  }
  const orders = [...bySupplier.entries()].map(([supplierId, lines]) => ({
    supplierId,
    lines,
    bars: lines.reduce((a, l) => a + l.barsToBuy, 0),
    amount: lines.every((l) => l.pricePerBar > 0) ? r2(lines.reduce((a, l) => a + l.barsToBuy * l.pricePerBar, 0)) : null
  }));
  return {
    orders,
    totalBars: rows.reduce((a, r) => a + r.barsToBuy, 0),
    suppliersCount: orders.length,
    note: 'ورقة طلب مش مستند مالي — الأسعار استرشادية وبتتأكد من فاتورة المورد.'
  };
}

/** سعر مورد لقطاع: بيرجع { pricePerBar, pricePerKg } أو فاضي. */
export function supplierPrice(prices = [], supplierId, profileSystem, role) {
  const hit = prices.find((p) => p.supplierId === supplierId && p.profileSystem === profileSystem
    && (!role || p.role === role || p.role === '*'));
  return hit || {};
}

/** قايمة الزجاج: كل مقاس بعدده ومساحته، مجمّعة على نوع الزجاج. */
export function glassList(report) {
  const rows = ((report && report.glass) || []).map((g) => ({
    name: g.name, wCm: g.wCm, hCm: g.hCm, qty: g.qty, areaM2: g.areaM2, key: g.key
  }));
  const byType = new Map();
  for (const r of rows) {
    if (!byType.has(r.name)) byType.set(r.name, { name: r.name, qty: 0, areaM2: 0, rows: [] });
    const t = byType.get(r.name);
    t.qty += r.qty; t.areaM2 = r2(t.areaM2 + r.areaM2); t.rows.push(r);
  }
  return {
    rows: rows.sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar') || b.wCm - a.wCm),
    byType: [...byType.values()],
    totalAreaM2: r2(rows.reduce((a, r) => a + r.areaM2, 0))
  };
}

/** خريطة القص: كل عود وفيه إيه، من نفس محرك التقطيع اللي بيحسب الأعواد والهالك. */
export function cutMap(report, opts = {}) {
  const kerf = opts.kerfMm != null ? Number(opts.kerfMm) : 4;
  const trim = opts.endTrimMm != null ? Number(opts.endTrimMm) : 10;
  const minOff = opts.minOffcutMm != null ? Number(opts.minOffcutMm) : 300;
  const bars = [];
  const packs = [];
  // رقم العود لازم يكون متسلسل على الأمر كله (١..ن)، مش يبدأ من ١ عند كل قطاع —
  // قبل كده قطعة من «قطاع مرجعي» وقطعة من جامبو كانوا الاتنين «عود ١»، والورشة بتقص غلط.
  let barSeq = 0;
  // الرسمة من التوزيع المدموج اللي في التقرير (قطاع + لون)، مش توزيع تاني
  const source = (report && report.barGroups) ? report.barGroups : (report && report.groups) || [];
  for (const g of source) {
    const L = g.barLengthMm || 6000;
    let res;
    if (g.plans && g.plans.length) {
      res = g;
    } else {
      try {
        res = nest((g.pieces || []).map((p) => ({
          lengthMm: p.cutMm, count: p.count, angleDeg: p.angleDeg, netMm: p.netMm, label: p.method
        })), { lengthMm: L, kerfMm: kerf, endTrimMm: trim, minOffcutMm: minOff });
      } catch (e) {
        res = { barCount: 0, plans: [], wastePct: 0, wasteMm: 0, usedMm: 0, cutMm: 0, reusableMm: 0, error: e.message };
      }
    }
    const group = g.group || `${g.label} · ${g.roleName}${g.color ? ' · ' + g.color : ''}`;
    packs.push({ group, ...res });
    for (const p of res.plans || []) {
      // cutMm = مجموع أطوال القطع على العود: تقرير الهالك بيقراه، ومن غيره
      // كان بيعتبر كل العود هالك (٦٤٪ على الموقع الحي).
      const cutMm = p.pieces.reduce((a, x) => a + (Number(x.lengthMm) || 0), 0);
      // usableMm = طول العود المتاح للقص (طول العود − تريم الطرف)، مش طول الباقة.
      // قبل كده كان بيبقى طول الباقة أو صفر، وwasteFromCut كانت تطرح المقصوص منه
      // فتطلع «مستخدم = مجموع البواقي» والهالك صفر دايمًا (٤٫٥٢٪ على الحقيقة).
      const trimMm = Number((p && (p.trimMm != null ? p.trimMm : p.endTrimMm)) || 0);
      barSeq += 1;
      bars.push({
        group, barLengthMm: L, index: p.index, barNo: barSeq,
        // اللون لوحده: عمود «اللون» في أمر التشغيل كان بيطلع فاضي لأن اللون كان
        // مدفون جوه اسم المجموعة بس
        color: g.color || '',
        // الزاوية الحقيقية لكل قطعة (مش ٩٠ افتراضي في الطبع)
        // nest بيرجّع angleStartDeg/angleEndDeg — بناخد زاوية الطرفين (٤٥ لو الاتنين ٤٥)
        angles: p.pieces.map((x) => {
          const a = x.angleStartDeg != null ? x.angleStartDeg : (x.angleEndDeg != null ? x.angleEndDeg : x.angleDeg);
          return a != null ? Number(a) : null;
        }),
        pieces: p.pieces.map((x) => x.lengthMm),
        cutMm,
        usableMm: Math.max(0, Number(L) - trimMm),
        method: p.method,
        wasteMm: p.wasteMm, wastePct: p.wastePct,
        offcutUsableMm: p.reusable ? p.offcutMm : 0,
        plan: p
      });
    }
  }
  const tot = totalWaste(packs);
  return { bars, count: bars.length, wastePct: tot.wastePct, wasteMm: tot.wasteMm, packs };
}

/** إجمالي المطلوب لكل قطاع/جزء/لون من أمر شغل — للصرف من المخزون. */
/**
 * الأمر بيعمل صرف واحد بس: إعادة الصرف بتستبدل مستند الأمر، مش بتضيف خصم تاني.
 * (لو ضافت، كل دوسة على الزرار كانت بتنقص المخزون من غير ما حد ياخد باله.)
 */
/** الصرف مستندات مش سجل واحد: نفس المعرّف يتحدّث، ومستند جديد بيتضاف. */
export function upsertIssue(issues = [], rec = {}) {
  const i = issues.findIndex((x) => x.id === rec.id);
  if (i < 0) return [...issues, rec];
  const next = issues.slice();
  next[i] = rec;
  return next;
}

/** اللي اتصرف فعلًا لأمر، مجموع بالمفتاح (قطاع/جزء/لون). */
export function issuedForOrder(issues = [], orderId) {
  const out = new Map();
  for (const doc of issues) {
    if (doc.orderId !== orderId) continue;
    for (const l of doc.lines || []) {
      const k = `${l.profileSystem}|${l.role}|${l.color || ''}`;
      out.set(k, (out.get(k) || 0) + (Number(l.bars) || 0));
    }
  }
  return out;
}

/**
 * صفوف الصرف من خطة الأمر: **الفرق** بين اللي الخطة بتطلبه واللي اتصرف قبل كده.
 * من غير الفرق ده، الصرف التاني كان بيصرف الكمية كلها تاني (أو بيستبدل الأول).
 */
export function issueLinesFromPlan(plan, issued = new Map()) {
  return ((plan && plan.rows) || []).map((r) => {
    const k = `${r.profileSystem}|${r.role}|${r.color || ''}`;
    const already = typeof issued.get === 'function' ? (issued.get(k) || 0) : 0;
    const bars = Math.max(0, (Number(r.barsNeeded) || 0) - already);
    return { profileSystem: r.profileSystem, role: r.role, color: r.color, bars, barLengthMm: r.barLengthMm };
  }).filter((l) => l.bars > 0);
}
