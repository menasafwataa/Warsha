// الخانات: مفيش type="number" في السورس، وكل خانة تاريخ بتقول للمتصفح إنها عربية (يوم/شهر/سنة).
// والخانة بتعرض لاتيني زي كل رقم في البرنامج، واللي بيتكتب عربي لسه بيتفهم.
import { readFileSync } from 'node:fs';
import { displayValue } from '../digits.js';
import { num } from '../pricemeta.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const files = ['app.js', 'wizard.js', 'design.js', 'invoice.js', 'purchases.js', 'treasury.js', 'payroll.js', 'reports.js', 'stock.js', 'returns.js', 'statement.js', 'suppliersearch.js', 'reservations.js'];
let numbers = 0;
let dateless = 0;
for (const f of files) {
  let src = '';
  try { src = readFileSync(new URL('../' + f, import.meta.url), 'utf8'); } catch (e) { continue; }
  numbers += (src.match(/type="number"/g) || []).length;
  for (const m of src.matchAll(/<input[^>]*type="(date|time|datetime-local|month)"[^>]*>/g)) {
    if (!/lang="ar-EG"/.test(m[0])) { dateless++; fails.push(`${f}: خانة ${m[1]} من غير lang`); }
  }
}
ok(numbers === 0, 'مفيش type="number" في السورس', String(numbers));
ok(dateless === 0, 'كل خانة تاريخ/وقت بتحدد اللغة', String(dateless));

// العرض لاتيني والقيمة لاتيني
ok(displayValue('٤٢٠٠') === '4200', 'خانة فيها ٤٢٠٠ بتتعرض 4200', displayValue('٤٢٠٠'));
ok(displayValue('16,007.50') === '16,007.50', 'الفاصلة الآلاف زي ما هي');
ok(num('٤٢٠٠') === 4200, 'والقارئ بيفهم العربي', String(num('٤٢٠٠')));
ok(num(displayValue('٤٢٠٠')) === 4200, 'اللي بيتعرض واللي بيتقري نفس الرقم');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails.slice(0, 8)) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (خانات لاتينية وتواريخ عربية)`);
