// هل «سعر الألوان السادة» بيدخل الحساب فعلًا؟ قياس قبل/بعد.
import * as model from '/workspace/Warsha/model.js';
import { DEFAULT_SETTINGS, cloneSettings } from '/workspace/Warsha/settings.js';

const mk = (plainPrice) => {
  const s = cloneSettings(DEFAULT_SETTINGS);
  const key = s.defaultProfileSystem || Object.keys(s.profileSystems || {})[0];
  const ps = s.profileSystems[key];
  ps.plainPricePerM2 = plainPrice;
  ps.pricePerM = 1200; ps.pricePerM2 = 1200;
  const draft = {
    customer: {}, pricePerM2: 1200, priceByType: {}, extras: [], wages: [],
    units: [{ id: 'u1', type: 'sliding', profileSystem: key, widthCm: 200, heightCm: 120, leaves: 2, color: 'أبيض' }]
  };
  const c = model.computeOrder(draft, s);
  return { key, total: c.total, cost: c.cost, lines: (c.lines || []).map((l) => [l.name, l.total]) };
};
const a = mk(0), b = mk(25);
console.log(JSON.stringify({ key: a.key, before: { total: a.total, cost: a.cost }, after: { total: b.total, cost: b.cost }, diffTotal: (b.total ?? 0) - (a.total ?? 0), diffCost: (b.cost ?? 0) - (a.cost ?? 0) }));
