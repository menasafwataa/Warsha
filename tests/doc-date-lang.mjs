// مستند إنجليزي لازم يطلع إنجليزي: التاريخ اللي جاي متنسّق بالعربي من الشاشة
// كان بيطلع زي ما هو جوه ورقة إنجليزية («Date: 26 ديسمبر 2026»).
import { docDateAny, printDocument } from '../branding.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

ok(docDateAny('2026-12-26', 'en') === '26 December 2026', 'ISO في الإنجليزي', docDateAny('2026-12-26', 'en'));
ok(docDateAny('26 ديسمبر 2026', 'en') === '26 December 2026', 'تاريخ عربي متنسّق في الإنجليزي', docDateAny('26 ديسمبر 2026', 'en'));
ok(docDateAny('٢٦ ديسمبر ٢٠٢٦', 'en') === '26 December 2026', 'تاريخ عربي بأرقام عربية', docDateAny('٢٦ ديسمبر ٢٠٢٦', 'en'));
ok(docDateAny('26 ديسمبر 2026', 'ar') === '26 ديسمبر 2026', 'العربي زي ما هو', docDateAny('26 ديسمبر 2026', 'ar'));
ok(docDateAny('2026-12-26', 'ar') === '26 ديسمبر 2026', 'ISO في العربي', docDateAny('2026-12-26', 'ar'));
ok(docDateAny('26/12/2026', 'en') === '26 December 2026', 'تاريخ بالأرقام', docDateAny('26/12/2026', 'en'));

const doc = printDocument({
  kind: 'quote',
  lang: 'en',
  title: 'Quotation',
  settings: { branding: { name: 'Warshati' } },
  meta: [{ label: 'Date', value: '26 ديسمبر 2026' }],
  head: ['Item', 'Total'],
  rows: [{ cells: ['Window', '100'] }]
});
ok(/26 December 2026/.test(doc.html), 'التاريخ في الورقة الإنجليزية إنجليزي');
ok(!/ديسمبر/.test(doc.html), 'مفيش شهر عربي في الورقة الإنجليزية');

const docAr = printDocument({
  kind: 'quote',
  lang: 'ar',
  title: 'عرض سعر',
  settings: { branding: { name: 'ورشتي' } },
  meta: [{ label: 'التاريخ', value: '2026-12-26' }]
});
ok(/26 ديسمبر 2026/.test(docAr.html), 'الورقة العربية لسه بالعربي');

if (fails.length) {
  console.log('✗ فشل ' + fails.length + ' اختبار (تاريخ المستند بلغة المستند)');
  for (const f of fails) console.log('  - ' + f);
  process.exit(1);
}
console.log('✓ ' + pass + ' اختبار ناجح (تاريخ المستند بلغة المستند)');
