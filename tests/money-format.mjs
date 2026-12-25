// كل الأرقام المعروضة (فلوس ونسب) بتعدي على دالة واحدة في model.js، والسالب بيتعرض
// بين قوسين — علامة الطرح في نص عربي بتطلع في آخر الرقم («860-») وبتتقري غلط.
import { readFileSync } from 'node:fs';
import { egp, egpDigits, pctLabel, egpMinus } from '../model.js';

const plain = (s) => String(s).replace(/[\u2066-\u2069]/g, '').replace(/\u00A0/g, ' ');

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

ok(plain(egp(14300)) === '14,300 ج.م', 'موجب');
ok(plain(egp(-860)) === '−860 ج.م', 'السالب بعلامة الطرح مش أقواس');
ok(plain(egp(0)) === '0 ج.م', 'الصفر من غير علامة');
ok(plain(egp(-0)) === '0 ج.م', 'سالب صفر = صفر');
// القروش بتظهر: مفيش تقريب صامت في العرض (الورق لازم يساوي اللي بيتحصل)
ok(plain(egp(16006.95)) === '16,006.95 ج.م', 'القروش بتظهر في العرض', plain(egp(16006.95)));
ok(plain(egp(16007)) === '16,007 ج.م', 'الرقم الصح بيفضل صح', plain(egp(16007)));
ok(plain(egp(9528.571428)) === '9,528.57 ج.م', 'أكتر من قرصين بيتقرّب', plain(egp(9528.571428)));
ok(plain(egpDigits(16006.95)) === '16,006.95', 'نسخة من غير جنيه بنفس الدقة', plain(egpDigits(16006.95)));
ok(!plain(egp(-860)).endsWith('-'), 'مفيش شرطة في الآخر');
ok(plain(egpDigits(-1200)) === '(1,200)', 'نسخة من غير جنيه');
ok(plain(egpDigits(0)) === '0', 'صفر من غير جنيه');
ok(pctLabel(-32.2) === '\u2066−32.2٪\u2069', 'نسبة سالبة بإشارة سالب');
ok(pctLabel(0) === '0٪', 'نسبة صفر');
ok(pctLabel(15) === '15٪', 'نسبة موجبة');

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

// مفيش مسافة بين العلامة والأرقام: الناتج الخام (من غير تحويل) ما فيهوش فاصل
ok(!/\u2212[\s\u00A0]/.test(egp(-30000)), 'مفيش مسافة بعد علامة الطرح', JSON.stringify(egp(-30000)));
ok(!/\u2212[\s\u00A0]/.test(egpMinus(2000)), 'ومفيش مسافة في سطر الخصم', JSON.stringify(egpMinus(2000)));
ok(egp(-30000).includes('−30,000'), 'العلامة ملزوقة في الرقم', JSON.stringify(egp(-30000)));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تنسيق الأرقام)`);
