// اختبارات الطباعة الحرارية: سطور أمر الشغل، عرض الورق، ورسائل الخطأ الواضحة.
// بتتشغل بـ: node tests/thermal.mjs
import { workOrderRows, paperMmOf, printerError, PAPER_WIDTHS } from '../thermal.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(String(a) === String(b), n, `متوقع ${b}، طلع ${a}`);

const settings = { workshop: { name: 'ورشة النور', phone: '01000000000' } };
const order = {
  id: 'o-abc123', code: 'O-12', date: '2026-12-13', stage: 'making',
  customer: { name: 'أحمد', phone: '01111111111', address: 'شارع ١' },
  lines: [
    { name: 'شباك', size: '150 × 100', count: 2, areaM2: 3, total: 9000, color: 'أبيض' },
    { name: 'باب', size: '90 × 220', count: 1, areaM2: 1.98, total: 12000, color: 'رمادي أنثراسيت', colourRef: { code: 'RAL 7016', name: 'رمادي أنثراسيت' } }
  ],
  extraLines: [{ name: 'تركيب', qty: 1, amount: 500 }],
  total: 21500, deposit: 5000, deliveryDate: '2026-12-20', note: 'التركيب بعد العصر'
};

// ===== ١) سطور أمر الشغل: ورشة، رقم، مرحلة، عميل، بنود، إجمالي =====
{
  const rows = workOrderRows(order, settings);
  const text = rows.filter((r) => !r.rule).map((r) => r.text || '').join(' | ');
  ok(text.includes('ورشة النور'), 'اسم الورشة');
  ok(text.includes('O-12'), 'رقم الأمر');
  ok(text.includes('تصنيع'), 'المرحلة بالعربي', text.slice(0, 120));
  ok(text.includes('أحمد'), 'اسم العميل');
  ok(text.includes('01111111111'), 'تليفون العميل');
  ok(text.includes('شباك') && text.includes('باب'), 'بنود الأمر');
  ok(text.includes('RAL 7016'), 'كود اللون على الورق');
  ok(text.includes('رمادي أنثراسيت'), 'اسم اللون على الورق');
  ok(rows.some((r) => r.text === 'الإجمالي' && r.amount), 'سطر الإجمالي بالمبلغ');
  ok(text.includes('المقدم'), 'المقدم');
  ok(text.includes('2026-12-20'), 'تاريخ التسليم');
  ok(text.includes('التركيب بعد العصر'), 'الملاحظة');
  ok(rows.filter((r) => r.rule).length >= 2, 'خطين فاصلين');
}

// ===== ٢) اللي مش متسجل يطلع «—» مش صفر =====
{
  const bare = workOrderRows({ lines: [{ name: 'شباك', size: '100 × 100' }], total: null }, settings);
  const text = bare.map((r) => r.text || '').join(' | ');
  ok(text.includes('—'), 'المساحة أو المبلغ مش معروف = —', text);
  ok(!/مساحة 0/.test(text), 'مفيش صفر متألّف');
  const noCustomer = workOrderRows({ lines: [], total: 0 }, settings).map((r) => r.text || '').join(' | ');
  ok(noCustomer.includes('العميل: —'), 'عميل مش معروف = —');
}

// ===== ٣) عرض الورق: ٥٨ و٨٠، والافتراضي ٨٠ زي المندوب =====
{
  eq(PAPER_WIDTHS.join(','), '58,80', 'العرضين المدعومين');
  eq(paperMmOf({}), 80, 'الافتراضي ٨٠ مم');
  eq(paperMmOf({ print: { paperMm: 58 } }), 58, 'المحفوظ ٥٨ مم');
  eq(paperMmOf({ print: { paperMm: 99 } }), 80, 'عرض غريب = الافتراضي');
  eq(paperMmOf({ print: { paperMm: '58' } }), 58, 'عرض محفوظ كنص');
}

// ===== ٤) رسائل الطابعة: مقفولة، مفيش اختيار، مش مدعوم =====
{
  ok(printerError({ name: 'NotFoundError' }).includes('مفيش طابعة'), 'إلغاء الاختيار');
  ok(printerError({ name: 'NetworkError' }).includes('مش شغالة'), 'الطابعة مقفولة أو بعيدة');
  ok(printerError(new Error('GATT operation failed')).includes('مش شغالة'), 'فشل اتصال GATT');
  ok(printerError({ name: 'SecurityError' }).includes('البلوتوث'), 'رفض صلاحية');
  ok(printerError(new Error('بلوتوث مش مدعوم في المتصفح')).includes('مابيدعمش'), 'متصفح مش داعم');
  ok(printerError(new Error('الطابعة مش بتقبل الكتابة — جرّب تطبيق الطابعة.')).includes('مش بتقبل الكتابة'), 'الطابعة مش بتقبل');
  ok(printerError(null).includes('ما تمّتش'), 'خطأ مش معروف = رسالة عامة واضحة');
  ok(!/[A-Za-z]{4,}/.test(printerError({ name: 'NetworkError' })), 'مفيش رسالة إنجليزي للورشة');
}

// ===== ٥) الفاتورة الحرارية بتاخد الفاتورة المحسوبة من المستندات، مش المخزّنة =====
{
  const { readFileSync } = await import('node:fs');
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  // النافذة ٢٤ ألف حرف: كود المعاينة/الطباعة في شاشة الفاتورة زاد، وكانت بتقطع قبل النداء
  // النافذة بتخلص عند أول دالة بعد viewInvoice — مش رقم ثابت بيقطع لما الشاشة تكبر
  const vStart = app.indexOf('function viewInvoice(');
  const vEnd = app.indexOf('\nfunction ', vStart + 10);
  const view = app.slice(vStart, vEnd > 0 ? vEnd : vStart + 24000);
  ok(/const inv = invPaid\(found\)/.test(view), 'شاشة الفاتورة بتحسب المدفوع/المرتجعات من المستندات');
  ok(/printThermal\((minv|inv), state\.settings/.test(view), 'الطباعة الحرارية بتاخد نفس الفاتورة المحسوبة');
  ok(/invoiceMoneyLines\(/.test(view), 'الحرارية بتاخد أرقام invoiceMoneyLines نفسها');
  const th = readFileSync(new URL('../thermal.js', import.meta.url), 'utf8');
  ok(/المرتجعات/.test(th) && /الصافي/.test(th), 'الإيصال الحراري فيه المرتجعات والصافي');
  ok(/الباقي/.test(th), 'والباقي');
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
