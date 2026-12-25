// «تقديري — محسوب من التكلفة + X٪» لصاحب الورشة على الشاشة بس. الورق اللي بيطلع للعميل
// ما يقولش إزاي السعر اتحدد ولا الهامش كام — كلمة «تقديري» لوحدها.
import { readFileSync } from 'node:fs';
import { priceEstimateTag, priceEstimateShort } from '../steps.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };
const est = { priceEstimate: { pct: 30, amount: 0 } };

ok(priceEstimateTag(est) === 'تقديري — محسوب من التكلفة + 30٪', 'الشاشة: الوسم الكامل زي ما هو');
ok(priceEstimateShort(est) === 'تقديري', 'الورق: كلمة «تقديري» بس');
ok(priceEstimateTag(null) === null && priceEstimateShort(null) === null, 'من غير سعر تقديري مفيش وسم خالص');

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
// قرار ١٩ ديسمبر: الوسم الكامل مكانه الشاشات الداخلية بس (شاشة الأمر).
// شاشة الفاتورة ورقة بتتسلّم للعميل — ممنوع فيها تكلفة أو هامش، وكلمة «تقديري» بس.
const invoiceStart = app.indexOf('function viewInvoice(');
const invoiceEnd = app.indexOf('\nfunction viewInvoices(', invoiceStart);
const invoiceView = app.slice(invoiceStart, invoiceEnd);
ok(!invoiceView.includes('priceEstimateTag('), 'شاشة الفاتورة مفيش فيها الوسم الكامل (تكلفة/هامش)');
ok(!invoiceView.includes('priceEstimateShort') && !invoiceView.includes('priceEstimateTag'), 'شاشة الفاتورة مفيش فيها أي وسم تقديري (قرار ٢٥ ديسمبر)');

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
ok(css.includes('.print-only { display: none; }') && css.includes('@media print { .print-only { display: block !important; } }'),
  'CSS: print-only مخفي على الشاشة وظاهر في الطباعة');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
