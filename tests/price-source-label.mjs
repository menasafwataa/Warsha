// مصدر السعر: «الورشة» وحدها مش كفاية — لازم يبان «سعر الورشة للمتر» على الشاشة والورق.
import { readFileSync } from 'node:fs';
import { quoteSheet, priceSourceText } from '../quote-sheet.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, g, e); process.exit(1); } };
eq('workshop', priceSourceText('الورشة'), 'سعر الورشة للمتر');
eq('colour', priceSourceText('اللون'), 'سعر اللون');
eq('customer', priceSourceText('العميل'), 'سعر العميل');
eq('unknown', priceSourceText(''), '—');
const order = {
  id: 'o1', total: 2000, discountAmount: 0,
  lines: [
    { name: 'A', size: '100 × 100', count: 1, pricePerM2: 500, total: 1000, source: 'الورشة' },
    { name: 'B', size: '100 × 100', count: 1, pricePerM2: 500, total: 1000, source: 'اللون' }
  ]
};
const sh = quoteSheet(order, { nameOf: (u) => u.name });
eq('sources', sh.sources, ['الورشة', 'اللون']);
eq('total', sh.total, 2000);
const one = quoteSheet({ ...order, lines: [order.lines[0], { ...order.lines[1], source: 'الورشة' }] }, {});
eq('single-source', one.sources, ['الورشة']);
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
// الشاشة بتستخدم الدالة، وبتقول لها اللغة (v1037) — الحارس على الاستخدام مش على عدد الوسائط
if (!/priceSourceText\(line\.source(?:,\s*getLang\(\))?\)/.test(app)) { console.log('FAIL screen-not-using-label'); process.exit(1); }
if (!/tl\('ord\.priceFrom'\)\} \$\{sheet\.sources\.map/.test(app)) { console.log('FAIL paper-source-line-missing'); process.exit(1); }
console.log('ok');
