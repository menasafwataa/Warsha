// قياس سعر الألوان السادة على دالة الحساب نفسها: مسودة كاملة من البرنامج.
import * as model from '/workspace/Warsha/model.js';
import { DEFAULT_SETTINGS, cloneSettings } from '/workspace/Warsha/settings.js';

const build = (plainPrice) => {
  const s = cloneSettings(DEFAULT_SETTINGS);
  const key = s.defaultProfileSystem || Object.keys(s.profileSystems || {})[0];
  const ps = s.profileSystems[key];
  ps.plainPricePerM2 = plainPrice;
  const draft = model.emptyDraft ? model.emptyDraft(s) : { customer: {}, units: [], extras: [], wages: [], pricePerM2: null, priceByType: {} };
  const u = model.defaultUnit(s, 'sliding');
  u.profileSystem = key;
  u.widthCm = 200; u.heightCm = 120; u.leaves = 2;
  u.color = 'أبيض';
  draft.units = [u];
  draft.customer = {};
  const c = model.computeOrder(draft, s);
  return { key, total: c.total, cost: c.cost, profit: c.profit, lines: (c.lines || []).map((l) => [l.name, l.total]) };
};
const a = build(0), b = build(25);
console.log(JSON.stringify({
  key: a.key,
  before: { total: a.total, cost: a.cost },
  after: { total: b.total, cost: b.cost },
  diffTotal: (b.total ?? 0) - (a.total ?? 0),
  diffCost: (b.cost ?? 0) - (a.cost ?? 0),
  colourLine: (b.lines || []).find((l) => String(l[0]).includes('لون')) || null
}));
