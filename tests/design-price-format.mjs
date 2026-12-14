// سعر التصميم بيتكتب بنفس تنسيق الفلوس في البرنامج: أرقام لاتينية و«ج» ملزوقة.
// Intl بـar-EG كان بيطلع «١٦٬٠٠٦٫٩٦ ج» على شاشة واحدة بس.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/designPriceAmount/.test(app), 'عنصر سعر التصميم موجود');
ok(!/Intl\.NumberFormat\('ar-EG'|getLang\(\) === 'ar' \? 'ar-EG'/.test(app), 'مفيش Intl بصيغة ar-EG (أرقام عربية-هندية)');
const line = (app.match(/\$\('#designPriceAmount'[^\n]*/) || [''])[0];
ok(/egp\(amount\)/.test(line), 'السعر بيتكتب بـegp', line.slice(0, 80));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تنسيق سعر التصميم)`);
