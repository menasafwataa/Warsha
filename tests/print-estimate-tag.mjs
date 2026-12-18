// «تقديري — محسوب من التكلفة + X٪» لصاحب الورشة على الشاشة بس. الورق اللي بيطلع للعميل
// ما يقولش إزاي السعر اتحدد ولا الهامش كام — كلمة «تقديري» لوحدها.
import { readFileSync } from 'node:fs';
import { priceEstimateTag, priceEstimateShort } from '../steps.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };
const est = { priceEstimate: { pct: 30, amount: 0 } };

ok(priceEstimateTag(est) === 'تقديري — محسوب من التكلفة + 30٪', 'الشاشة: الوسم الكامل زي ما هو');
ok(priceEstimateShort(est) === 'تقديري', 'الورق: كلمة «تقديري» بس');
ok(priceEstimateTag(null) === null && priceEstimateShort(null) === null, 'من غير سعر تقديري مفيش وسم خالص');

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(app.includes('<div class="muted no-print" style="font-size:12px;color:#8a4b00;margin:2px 0 6px">${esc(priceEstimateTag(inv))}'),
  'الوسم الكامل متحوَّط بـ no-print (مش بيطلع على الورق)');
ok(app.includes('class="muted print-only"') && app.includes('priceEstimateShort(inv)'),
  'على الورق بيظهر «تقديري» بس');

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
ok(css.includes('.print-only { display: none; }') && css.includes('@media print { .print-only { display: block !important; } }'),
  'CSS: print-only مخفي على الشاشة وظاهر في الطباعة');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
