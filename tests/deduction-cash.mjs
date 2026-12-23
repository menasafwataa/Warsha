// ١) سطر خصم بشكل واحد «− 10,000 ج» مش أقواس. ٢) اختيار «نقدي» في التوريد بيوري أثره قبل الحفظ.
import { readFileSync } from 'node:fs';
import { egpMinus } from '../model.js';


const plain = (s) => String(s).replace(/[\u2066-\u2069]/g, '').replace(/\u00A0/g, ' ');
let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

ok(plain(egpMinus(10000)) === '−10,000 ج.م', 'سطر الخصم بعلامة ناقص', plain(egpMinus(10000)));
ok(/مرتجعات آجلة<\/span><span>\$\{egpMinus\(retEff\.credit\)\}/.test(app), 'مرتجعات المورد بشكل واحد');
ok(/egpMinus\(b\.returnsTax\)|egpMinus\(tot\.returnsTax\)/.test(app), 'مرتجعات الضريبة بشكل واحد');

// الرصيد السالب بيتقال بالكلام («لينا عنده 300») مش رقم سالب تحت كلمة ثابتة
ok(/supplierBalanceLabel\(b\)/.test(app) && !/egp\(-b\)/.test(app), 'الرصيد السالب بيتقال بالكلام');

ok(/dlv\.cashPreview/.test(app) && /dlv\.cashShort/.test(app), 'معاينة أثر «نقدي» موجودة');
ok(/dlv\.cashWarn/.test(app) && /confirmSheet\(t\('dlv\.cashWarn'/.test(app), 'تحذير قبل الحفظ لو الخزنة مش كفاية');
ok(/'dlv\.cashPreview'/.test(i18n) && /'dlv\.cashWarn'/.test(i18n), 'نصوص المعاينة في القاموس');

// القطاع المرجعي (مثال) ما يظهرش لمورد حقيقي لما الورشة أكدت قطاعاتها
ok(/k !== 'ref' \|\| !state\.settings\.profileChoicesConfirmed/.test(app), 'القطاع المرجعي مخفي بعد تأكيد القطاعات');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (خصم ونقدي)`);
