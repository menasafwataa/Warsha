// شاشة التصميم بقت بسيطة: مفيش شريط سعر عليها خلاص — السعر في شاشة الأمر.
// والفلوس اللي بتتعرض في البرنامج بتتكتب بـegp (أرقام لاتينية و«ج» ملزوقة).
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(!/designPriceAmount/.test(app), 'شاشة التصميم مالهاش شريط سعر');
ok(!/designPriceSpacer/.test(app), 'مفيش سبيسر سعر قديم فاضل');
ok(!/Intl\.NumberFormat\('ar-EG'|getLang\(\) === 'ar' \? 'ar-EG'/.test(app), 'مفيش Intl بصيغة ar-EG (أرقام عربية-هندية)');
ok(/egp\(/.test(app), 'الفلوس بتتكتب بـegp');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (شاشة التصميم من غير سعر + تنسيق الفلوس)`);
