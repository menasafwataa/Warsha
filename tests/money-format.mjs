// كل الأرقام المعروضة (فلوس ونسب) بتعدي على دالة واحدة في model.js، والسالب بيتعرض
// بين قوسين — علامة الطرح في نص عربي بتطلع في آخر الرقم («٨٦٠-») وبتتقري غلط.
import { readFileSync } from 'node:fs';
import { egp, egpDigits, pctLabel } from '../model.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

ok(egp(14300) === '١٤,٣٠٠ ج', 'موجب');
ok(egp(-860) === '(٨٦٠ ج)', 'سالب بين قوسين');
ok(egp(0) === '٠ ج', 'الصفر من غير علامة');
ok(egp(-0) === '٠ ج', 'سالب صفر = صفر');
ok(!egp(-860).endsWith('-'), 'مفيش شرطة في الآخر');
ok(egpDigits(-1200) === '(١,٢٠٠)', 'نسخة من غير جنيه');
ok(egpDigits(0) === '٠', 'صفر من غير جنيه');
ok(pctLabel(-32.2) === '(٣٢.٢٪)', 'نسبة سالبة');
ok(pctLabel(0) === '٠٪', 'نسبة صفر');
ok(pctLabel(15) === '١٥٪', 'نسبة موجبة');

// مفيش دالة تنسيق تانية برة model.js/i18n.js
const files = ['share.js', 'thermal.js', 'video.js', 'statement.js', 'reports.js', 'treasury.js', 'aging.js', 'invoice.js'];
for (const f of files) {
  const src = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  ok(!/Intl\.NumberFormat/.test(src), `مفيش تنسيق أرقام محلي في ${f}`);
  ok(!/['"]−['"]\s*\+|['"]−\s['"]\s*\+/.test(src), `مفيش سالب يدوي في ${f}`);
}

// ومفيش شاشة بتحط علامة الطرح بنفسها جنب رقم
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(!/['"]−['"]\s*\+\s*egp\(/.test(app), 'مفيش سالب يدوي جنب egp في app.js');
ok(!/['"]−\s['"]\s*\+\s*\$\{egp\(/.test(app), 'مفيش «− » قبل egp في app.js');
ok(!/['"]\+['"]\s*\+\s*egp\(/.test(app), 'مفيش موجب يدوي جنب egp في app.js');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تنسيق الأرقام)`);
