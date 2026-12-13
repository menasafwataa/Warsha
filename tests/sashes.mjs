// عدد الحوايز: الحويز الزيادة بياخد قايم فاصل في القص.
import { computeOrder } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

const S = DEFAULT_SETTINGS;
const prof = Object.keys(S.profileSystems).find((k) => (S.profileSystems[k].basis || 'frame') === 'frame') || Object.keys(S.profileSystems)[0];
const mk = (sashes) => computeOrder({
  material: 'aluminium', customer: { name: 'ع' }, pricePerM2: 5500, extras: [],
  units: [{ id: 'u1', system: 'sliding', widthCm: 200, heightCm: 120, leaves: 2, sashes, profileSystem: prof, color: 'أبيض', count: 1 }]
}, S);

const one = mk(1), two = mk(2), three = mk(3);
const frameRows = (r) => ((r.cut && r.cut.rows) || []).filter((x) => /حلق|قايم|frame/i.test(String(x.role)));
const frameCount = (r) => frameRows(r).reduce((a, x) => a + (Number(x.count) || 0), 0);

ok('القص بيتحسب للحويز الواحد', frameCount(one) > 0, String(frameCount(one)));
ok('حويزين = قايم فاصل زيادة', frameCount(two) - frameCount(one) === 1, `${frameCount(one)} → ${frameCount(two)}`);
ok('٣ حوايز = قايمين زيادة', frameCount(three) - frameCount(one) === 2, `${frameCount(one)} → ${frameCount(three)}`);

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
