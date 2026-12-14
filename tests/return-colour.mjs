// الأعواد الراجعة بتتسجل بلونها — مش «أبيض» على طول.
// قبل الإصلاح: app.js كان بيحط color:'أبيض' ثابت، فمرتجع وحدة فضي كان بيزوّد رصيد الأبيض.
import { readFileSync } from 'node:fs';
import { saleReturnRecord } from '../returns.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok(!/color:'أبيض',bars\}/.test(app), 'مفيش لون ثابت في تسجيل المرتجع');
ok(/name="color"/.test(app), 'خانة اللون موجودة في شاشة المرتجع');
ok(/color:String\(fd\.get\('color'\)/.test(app), 'اللون بيتقرا من الخانة');

// الشاشة دي برة شاشة الأمر، وMS() معرّفة جوه viewOrder بس — استخدامها هنا بيكسر الشاشة وقت التشغيل
const iRet = app.indexOf('function viewSaleReturn(');
const jRet = app.indexOf('\nfunction ', iRet + 10);
const retBody = app.slice(iRet, jRet < 0 ? app.length : jRet);
ok(!/MS\(\)/.test(retBody), 'شاشة المرتجع مش بتستخدم MS() (معرّفة جوه شاشة الأمر بس)');
ok(/finishesOf\(S,/.test(retBody), 'ألوان المرتجع بتقرا من إعدادات الورشة');

// المستند بيحفظ اللون اللي جاله
const r = saleReturnRecord({ invoiceId: 'i1', lines: [{ name: 'x', qty: 1, amount: 500 }], restock: [{ profileSystem: 'ref', role: 'frame', color: 'فضي', bars: 3 }] });
ok(r.restock[0].color === 'فضي', 'اللون بيتحفظ زي ما هو', r.restock[0].color);
ok(r.restock[0].bars === 3, 'العدد بيتحفظ');

// ومن غير لون: بيرجع لأبيض (نفس الافتراضي القديم) بدل ما يبقى فاضي
const r2 = saleReturnRecord({ invoiceId: 'i1', lines: [{ name: 'x', qty: 1, amount: 500 }], restock: [{ profileSystem: 'ref', role: 'frame', bars: 2 }] });
ok(r2.restock[0].color === '', 'من غير لون بيفضل فاضي في المستند (الشاشة هي اللي بتحط أبيض)');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (لون الأعواد الراجعة)`);
