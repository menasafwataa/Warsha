// مفيش خانة تاريخ/شهر/وقت أصلية في البرنامج: دي بتفرض صيغة الجهاز،
// فمستخدم على موبايل إنجليزي بيشوف MM/DD/YYYY وعلى عربي بيشوف حاجة تانية.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
// الخانة الأصلية الوحيدة المسموحة هي سطر الفحص نفسه (querySelector) مش input
const tags = [...app.matchAll(/<input[^>]*type="(date|month|time|datetime-local)"/g)].map((m) => m[1]);
ok(tags.length === 0, 'مفيش input أصلي لتاريخ/شهر/وقت', tags.join(', '));
ok(/function dmyField\(/.test(app), 'فيه خانة يوم/شهر/سنة');
ok(/function monthField\(/.test(app), 'فيه اختيار شهر عربي');
ok(/function timeField\(/.test(app), 'فيه خانة وقت عربية');
ok(/function monthLabel\(/.test(app), 'فيه تسمية الشهر بالعربي');
ok(/يناير/.test(app) && /ديسمبر/.test(app), 'أسماء الشهور عربية');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مفيش خانات تاريخ أصلية)`);
