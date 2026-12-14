// «4 صنف» غلط — الصح «4 أصناف». القاعدة: 1 مفرد · 2 مثنى · 3–10 جمع · 11+ مفرد.
import { arPlural } from '../model.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const bars = ['عود', 'عودين', 'أعواد', 'عود'];
const kinds = ['صنف', 'صنفين', 'أصناف', 'صنف'];
ok(arPlural(1, bars) === 'عود', '1 عود');
ok(arPlural(2, bars) === 'عودين', '2 عودين');
ok(arPlural(3, bars) === 'أعواد', '3 أعواد');
ok(arPlural(4, bars) === 'أعواد', '4 أعواد');
ok(arPlural(10, bars) === 'أعواد', '10 أعواد');
ok(arPlural(11, bars) === 'عود', '11 عود');
ok(arPlural(100, bars) === 'عود', '100 عود');
ok(arPlural(0, bars) === 'عود', '0 عود');
ok(arPlural(4, kinds) === 'أصناف', '4 أصناف');
ok(arPlural(6, kinds) === 'أصناف', '6 أصناف');
ok(arPlural(196, kinds) === 'صنف', '196 صنف');
ok(arPlural(2, kinds) === 'صنفين', '2 صنفين');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (جمع عربي)`);
