// شريط شاشة التصميم ثابت تحت — المحتوى لازم ياخد مساحة بقدره.
// الشريط القديم كان بغطّي آخر ١٢ بكسل من المحتوى؛ الشريط الجديد فوق شريط التابات
// والمقاس اللي تحته ليه مساحة تحته مباشرة، فمفيش حاجة مستخبية.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const bar = (css.match(/\.d3bar \{[^}]*\}/) || [''])[0];
const size = (css.match(/\.d3size \{[^}]*\}/) || [''])[0];
ok(/position: fixed/.test(bar), 'شريط التصميم ثابت تحت');
ok(/bottom: calc\(var\(--tab-h\)/.test(bar), 'الشريط فوق شريط التابات مش فوقه');
ok(/margin: 12px 0 10px/.test(size), 'المقاس مش لازق في الشريط');
ok(/\.d3bar input\[type=file\] \{ display: none; \}/.test(css), 'زر الصورة مش بيعرض input خام');
ok(!/<div style="height:68px"><\/div>/.test(app), 'الرقم الثابت القديم اتشال');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مساحة شريط التصميم)`);
