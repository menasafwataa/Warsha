// حصر أمر الشغل: الأرقام اللي الورشة بتسألها قبل ما تشتري أو تنفّذ.
// كل رقم هنا محسوب من وحدات الأمر نفسها — مش رقم بيتكتب بإيد.
//
//   الضلف   = مجموع درف الوحدات (الدرفة = ضلفة)
//   الأدراج = مجموع كميات «درج» من إكسسوارات الوحدات
//   الرخامة = طول أسطح وحدات المطبخ الأرضية بالمتر (عرض كل وحدة × عددها)
//   الأجهزة = عدد الوحدات اللي نوعها جهاز (ثلاجة، غسالة، بوتاجاز، ديسبنسر...) أو عليها فتحة جهاز
//   الأعواد = لكل قطاع وجزء ولون: عدد الأعواد وكوده ووزنه
//
// مفيش تخمين: اللي مش مسجّل بيرجع null أو صفر مع سبب في notes.

import { materialsReport } from './matreport.js';

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

const APPLIANCE_KINDS = ['fridge', 'washer', 'stove', 'dispenser', 'microwave', 'oven', 'hood', 'sink', 'dishwasher'];

/** هل الوحدة جهاز؟ (نوع جهاز، أو نوع شغل عليه فتحة جهاز) */
function isAppliance(unit, systems) {
  const def = (systems || {})[unit.system] || {};
  if (unit.kind && APPLIANCE_KINDS.includes(String(unit.kind))) return true;
  if (def.appliance) return true;
  return /fridge|washer|stove|dispenser/.test(String(unit.system || ''));
}

/** الوحدة من دور أرضي (بتشيل رخامة) ولا معلقة/عالية؟ */
function isBaseTier(unit) {
  if (unit.tier) return unit.tier === 'base';
  return true;
}

export function orderTakeoff(order = {}, settings = {}) {
  const systems = settings.systems || {};
  const units = (order.units || []).filter((u) => Number(u.widthCm) > 0 && Number(u.heightCm) > 0);
  const notes = [];

  let leaves = 0;
  let drawers = 0;
  let marbleM = 0;
  let appliances = 0;

  for (const u of units) {
    const count = Number(u.count) || 1;
    const def = systems[u.system] || {};
    // الضلف: عدد الدرف المسجل على الوحدة (أو ١ لو النوع مالوش درف زي الثابت)
    const unitLeaves = u.leaves != null ? Number(u.leaves) : (def.leaves ? 1 : 0);
    leaves += unitLeaves * count;
    // الأدراج: من الإكسسوارات المسجلة على الوحدة أو على نوعها
    const accQty = { ...(u.accessoryQty || {}) };
    for (const a of def.accessories || []) if (accQty[a.key] == null && typeof a.qty === 'number') accQty[a.key] = a.qty;
    drawers += (Number(accQty['درج']) || 0) * count;
    // الرخامة: عرض الوحدة الأرضية × عددها
    if (isBaseTier(u) && /kitchen|fridge_base|washer_base|stove_base|dispenser_base/.test(String(u.system))) {
      marbleM += (Number(u.widthCm) / 100) * count;
    }
    if (isAppliance(u, systems)) appliances += count;
  }

  const report = materialsReport({ ...order, units }, settings);
  const bars = (report.groups || []).map((g) => ({
    profileSystem: g.profileSystem || g.psId,
    profileName: g.label || g.psName,
    code: g.code || '',
    role: g.role,
    roleName: g.roleName,
    color: g.color || '',
    bars: g.bars,
    barLengthMm: g.barLengthMm,
    kg: g.kg,
    material: g.materialName || ''
  }));

  if (!units.length) notes.push('الأمر مفيش فيه وحدات بمقاس — الحصر فاضي.');
  if (drawers === 0) notes.push('مفيش أدراج مسجلة على الوحدات (بتتسجل من إكسسوارات الوحدة).');
  if (marbleM === 0) notes.push('مفيش وحدات مطبخ أرضية — الرخامة صفر.');

  return {
    leaves,
    drawers,
    marbleM: r2(marbleM),
    appliances,
    bars,
    barsByProfile: Object.values(bars.reduce((acc, b) => {
      const k = `${b.profileSystem}|${b.color}`;
      if (!acc[k]) acc[k] = { profileSystem: b.profileSystem, profileName: b.profileName, code: b.code, color: b.color, bars: 0, kg: 0 };
      acc[k].bars += b.bars;
      acc[k].kg = r2(acc[k].kg + (b.kg || 0));
      return acc;
    }, {})),
    totals: {
      units: units.length,
      bars: bars.reduce((a, b) => a + b.bars, 0),
      kg: r2(bars.reduce((a, b) => a + (b.kg || 0), 0)),
      glassM2: report.totals ? report.totals.glassAreaM2 : 0
    },
    notes
  };
}
