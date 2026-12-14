// شريط السعر التقديري في شاشة التصميم ثابت تحت — المحتوى لازم ياخد مساحة بقدره.
// الرقم الثابت كان 68 والشريط 80، فآخر 12 بكسل من المحتوى كانت تحته.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/id="designPriceSpacer"/.test(app), 'فيه سبيسر مسمّى لشريط السعر');
ok(/function fitPriceSpacer\(/.test(app), 'فيه دالة بتظبط المساحة على ارتفاع الشريط');
ok(/spacer\.style\.height = `\$\{h \+ 12\}px`/.test(app), 'المساحة = ارتفاع الشريط + 12');
ok(/fitPriceSpacer\(\);\n/.test(app), 'بتتنادي مع رسم السعر');
ok(!/<div style="height:68px"><\/div>/.test(app), 'الرقم الثابت القديم اتشال');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مساحة شريط السعر)`);
