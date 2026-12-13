// العدد المتكرر: وحدة واحدة × ٥ لازم تضاعف المساحة والسعر والقص.
import { computeOrder } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

const S = DEFAULT_SETTINGS;
const ps = Object.keys(S.profileSystems || {})[0];
const base = {
  material: 'aluminium',
  customer: { name: 'ورشة النور' },
  pricePerM2: 5500,
  units: [{ id: 'u1', system: 'sliding', widthCm: 100, heightCm: 100, leaves: 2, profileSystem: ps, color: 'أبيض', count: 1 }],
  extras: []
};
const one = computeOrder(base, S);
const five = computeOrder({ ...base, units: [{ ...base.units[0], count: 5 }] }, S);
ok('الوحدة الواحدة بتتحسب', one.total > 0, String(one.total));
ok('المساحة × ٥', Math.abs((five.areaM2 || 0) - (one.areaM2 || 0) * 5) < 0.05, `${one.areaM2} → ${five.areaM2}`);
ok('الإجمالي × ٥', Math.abs((five.total || 0) - (one.total || 0) * 5) < 0.05, `${one.total} → ${five.total}`);
ok('العدد بيتحفظ على البند', (five.lines[0] || {}).count === 5, JSON.stringify((five.lines[0] || {}).count));

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
