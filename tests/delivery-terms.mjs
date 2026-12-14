// التوريد ما يحركش فلوس من الخزنة من غير ما المستخدم يقول: الافتراضي «آجل».
// قبل الإصلاح: «نقدي» كان أول اختيار، فتسجيل توريد بـ30,000 طلّعهم من الدرج في صمت.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i = app.indexOf('<label>الدفع</label>');
const seg = app.slice(i, i + 700);
ok(/t\.key === 'credit' \? ' selected'/.test(seg), 'الافتراضي في التوريد «آجل» مش «نقدي»');
ok(/dlv\.termsDefault/.test(seg), 'مكتوب جنبه إن الافتراضي آجل وليه');
ok(/tr\.negative/.test(app), 'في تحذير لما رصيد الخزنة يبقى سالب');
ok(/tr\.negative/.test(readFileSync(new URL('../i18n.js', import.meta.url), 'utf8')), 'نص التحذير في القاموس');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (دفع التوريد)`);
