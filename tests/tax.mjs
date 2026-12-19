// الضريبة: على مستوى العميل، والنسبة والرقم الضريبي للورشة من الإعدادات.
import { DEFAULT_TAX_RATE, taxRate, workshopTaxNumber, isTaxRegistered, customerTaxNumber, taxApplies, computeTax, invoiceTax, returnTax, grossReturnTax, taxReport } from '../tax.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { validateCustomer } from '../model.js';
import { invoiceFromOrder } from '../invoice.js';
import { taxReport as rangeTaxReport, rangeReport } from '../reports.js';
import { readFileSync } from 'node:fs';
import { availableOffline } from './lib/offline.mjs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settingsWithNumber = { tax: { rate: 14, number: '300-123-456' } };

// ١) عميل مسجل + رقم ورشة: ١٠٠٠ ج بقت ١٤٠ ضريبة و١١٤٠ إجمالي
{
  const customer = { name: 'شركة', taxRegistered: true, taxId: '555-999' };
  const r = computeTax({ base: 1000, customer, settings: settingsWithNumber });
  ok(r.applies && r.rate === 14, 'الضريبة بتنطبق بنسبة ١٤');
  ok(r.amount === 140, 'الضريبة ١٤٠', String(r.amount));
  ok(r.total === 1140, 'الإجمالي شامل الضريبة ١١٤٠', String(r.total));
  ok(r.customerTaxNumber === '555-999' && r.workshopTaxNumber === '300-123-456', 'الرقمين موجودين');
}

// ٢) عميل مش مسجل: مفيش ضريبة خالص
{
  const r = computeTax({ base: 1000, customer: { name: 'فرد' }, settings: settingsWithNumber });
  ok(!r.applies && r.reason === 'customer-not-registered', 'مش مسجل: مفيش ضريبة', r.reason);
  ok(r.amount === 0 && r.total === 1000, 'الإجمالي زي ما هو');
  ok(!isTaxRegistered({}), 'الافتراضي مقفول');
  ok(!isTaxRegistered({ taxRegistered: 'no' }), 'أي حاجة غير true مقفولة');
}

// ٣) عميل مسجل بس رقم الورشة ناقص: مفيش ضريبة + السبب مكتوب
{
  const r = computeTax({ base: 1000, customer: { taxRegistered: true }, settings: { tax: { rate: 14, number: '  ' } } });
  ok(!r.applies && r.reason === 'no-workshop-number', 'رقم الورشة ناقص: مفيش سطر ضريبة', r.reason);
  ok(r.amount === 0 && r.total === 1000, 'الإجمالي من غير ضريبة');
  ok(taxApplies({ customer: { taxRegistered: true }, settings: { tax: { rate: 0, number: '1' } } }).reason === 'zero-rate', 'نسبة صفر: مفيش ضريبة');
  ok(taxRate({}) === DEFAULT_TAX_RATE && DEFAULT_TAX_RATE === 14, 'النسبة الافتراضية ١٤٪');
  ok(workshopTaxNumber({ tax: { number: ' 77 ' } }) === '77', 'الرقم بيتشال منه الفراغات');
}

// ٤) الفاتورة بتحمل ضريبتها، وقراءتها من الفاتورة
{
  const inv = { total: 1140, taxAmount: 140, taxRate: 14 };
  const t1 = invoiceTax(inv);
  ok(t1.applied && t1.amount === 140 && t1.rate === 14, 'ضريبة الفاتورة ١٤٠');
  const none = invoiceTax({ total: 1000 });
  ok(!none.applied && none.amount === 0, 'فاتورة من غير ضريبة');
  const legacy = invoiceTax({ total: 1000, taxAmount: 'خالص' });
  ok(!legacy.applied, 'قيمة مش رقم = مفيش ضريبة');
}

// ٥) المرتجع بنسبة الأصل، ومفيش ضريبة لو الأصل بلا ضريبة
{
  const inv = { total: 1140, taxAmount: 140, taxRate: 14 };
  const half = returnTax(inv, 500);
  ok(half.applied && Math.abs(half.amount - 70) < 0.01, 'نص القيمة = نص الضريبة ٧٠', String(half.amount));
  const all = returnTax(inv, 1140);
  ok(Math.abs(all.amount - 140) < 0.01, 'مرتجع كامل = ١٤٠', String(all.amount));
  const capped = returnTax(inv, 5000);
  ok(capped.amount === 140, 'مش بيعدي ضريبة الفاتورة');
  const plain = returnTax({ total: 1000 }, 500);
  ok(!plain.applied && plain.amount === 0, 'أصل بلا ضريبة: مرتجع بلا ضريبة');
  const zero = returnTax(inv, 0);
  ok(zero.amount === 0, 'مرتجع صفر: ضريبة صفر');
}

// ٦) تقرير الضريبة: سطر منفصل مش دخل
{
  const rep = taxReport([
    { total: 1140, taxAmount: 140, taxRate: 14 },
    { total: 1000 },
    { total: 2280, taxAmount: 280, taxRate: 14 }
  ]);
  ok(rep.taxTotal === 420, 'إجمالي الضريبة ٤٢٠', String(rep.taxTotal));
  ok(rep.taxableBase === 3000, 'الوعاء الخاضع قبل الضريبة ٣٠٠٠', String(rep.taxableBase));
  ok(rep.count === 2, 'فاتورتين عليهم ضريبة بس');
  ok(taxReport([]).taxTotal === 0, 'تقرير فاضي = صفر');
}

// ٧) الربط بالبرنامج: الإعدادات الافتراضية، العميل، والملف في كاش الأوف لاين
{
  ok(DEFAULT_SETTINGS.tax && DEFAULT_SETTINGS.tax.rate === 14 && DEFAULT_SETTINGS.tax.number === '', 'الإعدادات الافتراضية: ١٤٪ ورقم فاضي');
  const v = validateCustomer({ name: 'شركة النور', phone: '01001234567', taxId: '123-456', taxRegistered: 'on' });
  ok(v.ok && v.value.taxRegistered === true, 'العميل بيتحفظ مسجل');
  ok(v.value.taxId === '123-456', 'رقم العميل الضريبي محفوظ');
  const plain = validateCustomer({ name: 'فرد', phone: '01001234567' });
  ok(plain.value.taxRegistered === false, 'العميل الجديد افتراضيًا مقفول');
  ok(customerTaxNumber({ taxId: '9' }) === '9' && customerTaxNumber({}) === '', 'رقم العميل من taxId');
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  ok(/mergeMap\('tax', D\.tax\)/.test(app), 'الورش القديمة بتاخد إعدادات الضريبة');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  ok(availableOffline('tax.js'), 'tax.js متاح أوف لاين (جوه الحزمة أو في كاش الـsw)');
}

// ٨) الفاتورة نفسها: الإجمالي شامل الضريبة، والقيمة قبلها محفوظة
{
  const order = { id: 'o1', total: 1000, itemsTotal: 1000, extrasTotal: 0, lines: [], customer: { name: 'شركة' } };
  const inv = invoiceFromOrder(order, 7, { customer: { taxRegistered: true, taxId: '555' }, settings: settingsWithNumber });
  ok(inv.total === 1140 && inv.taxAmount === 140 && inv.taxBase === 1000, 'الفاتورة ١٠٠٠ + ١٤٠ = ١١٤٠', String(inv.total));
  ok(inv.taxRate === 14 && inv.taxWorkshopNumber === '300-123-456' && inv.taxCustomerNumber === '555', 'الرقمين على الفاتورة');
  const plain = invoiceFromOrder(order, 8, { customer: { name: 'فرد' }, settings: settingsWithNumber });
  ok(plain.total === 1000 && !plain.taxAmount && plain.taxApplies === false, 'عميل مش مسجل: الفاتورة زي ما هي');
  const noNum = invoiceFromOrder(order, 9, { customer: { taxRegistered: true }, settings: { tax: { rate: 14, number: '' } } });
  ok(noNum.total === 1000 && noNum.taxReason === 'no-workshop-number', 'بلا رقم ورشة: مفيش سطر ضريبة والسبب محفوظ');
}

// ٩) شاشة إعدادات الضريبة موجودة ومربوطة
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  ok(/\[\/\^\\\/settings\\\/tax\$\/, \(\) => viewTaxSettings\(\)\]/.test(app), 'المسار #/settings/tax متسجل');
  ok(/function viewTaxSettings\(\)/.test(app), 'شاشة الإعدادات موجودة');
  ok(/#taxRate/.test(app) && /#taxNumber/.test(app), 'خانة النسبة وخانة رقم الورشة');
  ok(/S\.tax\.number = String\(\$\('#taxNumber'\)\.value \|\| ''\)\.trim\(\)/.test(app), 'الرقم بيتحفظ من غير فراغات');
  ok(/href="#\/settings\/tax"/.test(app), 'الشاشة موصولة من الإعدادات');
  const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
  ok(/'tax\.missingNumber'/.test(i18n) && /'tax\.rules'/.test(i18n), 'نصوص الشاشة في القاموس');
}

// ١٠) التقارير: الضريبة مش دخل، وضريبة المرتجع بتتخصم
{
  const docs = {
    invoices: [
      { date: '2026-12-05', total: 1140, taxAmount: 140, taxRate: 14 },
      { date: '2026-12-06', total: 1000 }
    ],
    returns: [{ date: '2026-12-07', kind: 'sale', amount: 114, taxAmount: 14 }],
    payments: [], expenses: [], purchases: [], orders: []
  };
  const range = { from: '2026-12-01', to: '2026-12-31' };
  const rr = rangeReport(range, docs);
  ok(rr.salesGross === 2140, 'إجمالي الفواتير شامل الضريبة ٢١٤٠', String(rr.salesGross));
  ok(rr.salesTax === 140, 'الضريبة في الفواتير ١٤٠');
  ok(rr.sales === 2000, 'المبيعات قبل الضريبة ٢٠٠٠', String(rr.sales));
  ok(rr.returnsTax === 14 && rr.saleReturns === 100, 'المرتجع ١٠٠ قبل ضريبته ١٤', String(rr.saleReturns));
  ok(rr.netSales === 1900, 'صافي المبيعات ١٩٠٠', String(rr.netSales));

  const rep = rangeTaxReport(range, docs, { tax: { rate: 14, number: '1' } });
  ok(rep.output === 126, 'ضريبة المخرجات ١٢٦ (١٤٠ ناقص ١٤)', String(rep.output));
  ok(rep.salesTotal === 900, 'الوعاء الخاضع ٩٠٠', String(rep.salesTotal));
  ok(rep.invoicesWithTax === 1 && rep.invoicesWithoutTax === 1, 'فاتورة عليها ضريبة وواحدة من غيرها');
  ok(rep.inputEstimated === true && rep.input === 0, 'المدخلات تقديرية وصفر لو مفيش مشتريات');
  ok(rep.payable === 126, 'الصافي المستحق ١٢٦', String(rep.payable));

  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  ok(/row\.taxAmount=rt\.amount/.test(app), 'المرتجع بيتحفظ عليه ضريبته');
  ok(/taxAmount: inv\.taxAmount \|\| 0/.test(app), 'المشاركة بتاخد الضريبة');
  const share = readFileSync(new URL('../share.js', import.meta.url), 'utf8');
  ok(/الإجمالي شامل الضريبة/.test(share), 'صورة الفاتورة فيها سطر الإجمالي شامل الضريبة');
  const thermal = readFileSync(new URL('../thermal.js', import.meta.url), 'utf8');
  ok(/الإجمالي شامل الضريبة/.test(thermal), 'الطابعة الحرارية فيها سطر الضريبة');
}

// Entered amount is gross and uses the VAT saved on the original invoice.
{
  const inv={id:'i1', total:1140,taxAmount:140,taxRate:14};
  const first=grossReturnTax(inv,285);
  ok(first.base===250 && first.amount===35 && first.rate===14,'٢٨٥ رجوع = ٢٥٠ + ٣٥');
  const row={kind:'sale',invoiceId:inv.id,amount:first.gross,taxAmount:first.amount};
  const rest=grossReturnTax(inv,855,[row]);
  ok(rest.base===750 && rest.amount===105,'الباقي يكمّل الضريبة بالضبط');
  ok(!grossReturnTax(inv,855.01,[row]),'ممنوع الزيادة ولو قرش');
  ok(grossReturnTax(inv,1,[{...row,taxAmount:39.90}]).legacyMismatch,'تاريخ غلط: منع تعديل أو خصم صامت');
  const small={id:'tiny',total:0.08,taxAmount:0.01,taxRate:14};
  const history=[];
  for(let i=0;i<8;i++){const t=grossReturnTax(small,0.01,history);history.push({kind:'sale',invoiceId:small.id,amount:0.01,taxAmount:t.amount});}
  ok(history.reduce((n,r)=>n+r.taxAmount,0)===0.01,'التقريب التراكمي لحد آخر قرش');
  const plain=grossReturnTax({id:'blank',total:100},25);
  ok(!plain.applied && plain.base===25 && plain.amount===0,'أصل بلا ضريبة');
}

if (fails.length) {
  console.log('فشل ' + fails.length + ' من ' + (pass + fails.length));
  for (const f of fails) console.log(' - ' + f);
  process.exit(1);
}
console.log('نجح ' + pass + ' اختبار');
