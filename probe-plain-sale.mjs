import { computeOrder, emptyDraft } from '/workspace/Warsha/model.js';
const settings = {
  profileSystems: { p1: { name: 'p1', plainPricePerM2: 0, finishes: [{ key: 'white', name: 'white', kind: 'plain', pricePerM2: 0 }],
    rules: { sliding: { 1: { sashW: 60, sashH: 60, glassW: 40, glassH: 40 } } } } },
  systems: { sliding: { name: 'sliding' } },
  pricing: { salePerM2: 1000 }
};
const out = [];
for (const plain of [0, 25, 500]) {
  settings.profileSystems.p1.plainPricePerM2 = plain;
  const d = emptyDraft({ id: 'c1', name: 'c' });
  d.units = [{ id: 'u1', profileSystem: 'p1', system: 'sliding', color: 'white', width: 200, height: 200, leaves: 1 }];
  try {
    const r = computeOrder(d, settings);
    out.push({ plain, total: r.total, units: (r.units || []).map((u) => ({ pricePerM2: u.pricePerM2, source: u.source, total: u.total })) });
  } catch (e) { out.push({ plain, error: String(e.message).slice(0, 120) }); }
}
console.log(JSON.stringify(out, null, 1));
