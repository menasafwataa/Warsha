// فحص نصّي لشاشة المخزون: العلامات في عمودي داخل/خارج، وخانة التاريخ الأصلية، وكارت الإجمالي.
// كل واحدة من دول كانت عيب شافه مينا بعينه في اللقطة.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i = app.indexOf('سجل الحركة (${mv.rows.length - 1})');
const box = app.slice(i, i + 4000);

ok(i > 0, 'بلوك سجل الحركة موجود');
// ١) مفيش علامة موجب/سالب في عمودي داخل/خارج — العمود نفسه بيقول الاتجاه
ok(!/داخل \$\{x\.in \? esc\(moveSigned/.test(box), 'عمود «داخل» من غير علامة');
ok(!/moveSigned/.test(app), 'moveSigned اتشالت خلاص');
ok(/داخل \$\{x\.in \? esc\(String\(x\.in\)\) : '—'\}/.test(box), 'السطر بيعرض «داخل 100» بالنص');
// ٢) مفيش خانة تاريخ أصلية في فلتر الفترة
ok(!/type="date" data-m/.test(box), 'فلتر الفترة مش خانة تاريخ أصلية');
ok(/dmyField\('from'\)/.test(box) && /dmyField\('to'\)/.test(box), 'خانة يوم/شهر/سنة بتاعتنا');
ok(/function dmyISO/.test(app), 'تجميع يوم/شهر/سنة في تاريخ واحد');
// ٣) كارت إجمالي المخزون: قيمة + عدد أصناف + كمية، والتفصيل جوّه
ok(/عدد الأصناف/.test(app), 'كارت الإجمالي فيه عدد الأصناف');
ok(/إجمالي الكمية/.test(app), 'كارت الإجمالي فيه إجمالي الكمية');
const val = app.indexOf("t('cost.title')");
const vbox = app.slice(val, val + 3000);
ok(/<details/.test(vbox), 'تفصيل القطاعات جوّه كارت يتفتح');
// جدول الأرصدة: السالب بـ«−» (U+2212) مش hyphen
ok(/function moveNum\(n\)/.test(app), 'moveNum موجودة لتنسيق الأعداد بالاتجاه الصح');
ok(!/<b>\$\{r\.barsLeft\}<\/b>/.test(app), 'رصيد الجدول مش بيتطبع خام');
ok(/<b>\$\{moveNum\(r\.barsLeft\)\}<\/b>/.test(app), 'رصيد الجدول بيتطبع بـmoveNum');

// ٤) طول العود: اختياري ومكتوب كده، وفيه مثال في الخانة
ok(/طول العود مم \(اختياري\)/.test(app), 'الليبل بيقول (اختياري)');
ok(/name="barLengthMm"[^>]*placeholder="مثال:/.test(app), 'فيه مثال في خانة طول العود');

// تحذير الخزنة: سطور صريحة، مفيش التفاف، و«ج» ملزوقة برقمها بـNBSP
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const short = /'dlv\.cashShort': '([^']+)'/.exec(i18n);
ok(!!short, 'مفتاح تحذير الخزنة موجود');
ok(short && short[1].split('\\n').length === 4, 'التحذير أربع سطور صريحة', short && String(short[1].split('\\n').length));
ok(!/ · /i.test(short ? short[1] : ''), 'مفيش فواصل بتخلي النص يتكسر', short && short[1]);
ok(/termsNote\.innerHTML = lines\.map/.test(app), 'الشاشة بتحوّل السطور لـdivs مش نص طويل');
ok(/white-space:nowrap/.test(app), 'كل سطر ما يتكسرش');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (شاشة سجل الحركة وكارت الإجمالي)`);
