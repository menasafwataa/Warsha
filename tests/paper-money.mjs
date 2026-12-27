// فلوس الورق: عملة على كل مبلغ، وشكل واحد للسالب في الشاشة والورق.
// قبل الإصلاح: الإيصال الحراري كان بيطبع أرقام عريانة من غير «ج»، والمرتجعات كانت «(2,000)» على الورق و«−2,000» على الشاشة.
import { readFileSync } from 'node:fs';
import { egp, egpMinus } from '../model.js';


const plain = (s) => String(s).replace(/[\u2066-\u2069]/g, '').replace(/\u00A0/g, ' ');
let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

ok(plain(egpMinus(2000)) === '−2,000 ج.م', 'سطر الخصم بعلامة ناقص وعملة', plain(egpMinus(2000)));
ok(plain(egpMinus(0)) === '0 ج.م', 'سطر خصم صفر من غير «−0»');
ok(plain(egp(null)) === '—', 'قيمة مش موجودة بتطلع شرطة مش صفر');
ok(plain(egpMinus(-500)) === '−500 ج.م', 'سطر خصم مابيتحوّلش لموجب', plain(egpMinus(-500)));
ok(plain(egp(-500)) === '−500 ج.م', 'الرصيد السالب بعلامة الطرح', plain(egp(-500)));

const thermal = readFileSync(new URL('../thermal.js', import.meta.url), 'utf8');
const share = readFileSync(new URL('../share.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok(!/egpDigits as egp/.test(thermal), 'الإيصال الحراري بيطبع العملة مش أرقام عريانة');
ok(/egpMinus/.test(thermal), 'المرتجعات على الإيصال بشكل واحد');
ok(/egpMinus/.test(share), 'المرتجعات في صورة المشاركة بشكل واحد');
ok(/egpMinus\(returned\)/.test(app), 'المرتجعات في الفاتورة بشكل واحد');
// الكشف بقى بيتعرض بعملة مستندات العميل، فالمرتجع ليه نفس الشكل بس بعملة المستند
ok(/const money = \(code\) => \(n\) => egpIn\(\{ currency: code \}, n\)/.test(app), 'المرتجعات في كشف الحساب بشكل واحد');
ok(!/['"]−['"]\s*\+\s*egp\(/.test(app), 'مفيش سالب ملزوق بإيده جنب egp');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (فلوس الورق)`);
