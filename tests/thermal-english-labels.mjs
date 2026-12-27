// الإيصال الحراري بيتبع لغة المستند زي A4: العربي زي ما هو بالحرف، والإنجليزي كله إنجليزي.
// كان فيه ~٢٠ تسمية مكتوبة بالإيد جوه thermal.js، فورقة إنجليزية كانت بتطلع عربي بالكامل.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { THERMAL_LABELS, thermalLabel, workOrderRows } from '../thermal.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const AR = /[\u0600-\u06FF]/;

// ١) كل مفتاح ليه عربي وإنجليزي، ومفيش حرف عربي في النص الإنجليزي
const keys = Object.keys(THERMAL_LABELS);
assert.ok(keys.length >= 25, 'عدد التسميات ' + keys.length);
for (const k of keys) {
  assert.ok(THERMAL_LABELS[k].ar, 'مفتاح من غير عربي: ' + k);
  assert.ok(THERMAL_LABELS[k].en, 'مفتاح من غير إنجليزي: ' + k);
  assert.ok(!AR.test(THERMAL_LABELS[k].en), 'إنجليزي فيه حرف عربي: ' + k + ' = ' + THERMAL_LABELS[k].en);
}
ok(`${keys.length} تسمية، كلها بالعربي والإنجليزي، ومفيش عربي في الإنجليزي`);

// ٢) العربي زي ما كان بالحرف (النصوص اللي كانت مكتوبة في الورق)
const SAME = {
  workshop: 'الورشة', invoice: 'فاتورة', workOrder: 'أمر شغل', customer: 'العميل', qty: 'عدد',
  stage: 'المرحلة', colour: 'اللون', area: 'مساحة', m2: 'م²', tax: 'ضريبة',
  beforeDiscount: 'الشغل قبل الخصم', beforeDiscountShort: 'قبل الخصم', discount: 'الخصم',
  total: 'الإجمالي', totalWithTax: 'الإجمالي شامل الضريبة', wsTaxNo: 'رقم ضريبي للورشة',
  custTaxNo: 'رقم ضريبي للعميل', custTaxMissing: 'الرقم الضريبي للعميل مش متسجل',
  returns: 'المرتجعات', net: 'الصافي', paid: 'المدفوع', due: 'الباقي', deposit: 'المقدم',
  cashBack: 'كاش اترد للعميل', incl: 'منها', delivery: 'التسليم', note: 'ملاحظة'
};
for (const [k, v] of Object.entries(SAME)) assert.equal(thermalLabel(k, 'ar'), v, 'العربي اتغيّر: ' + k);
ok('العربي بالحرف زي الأول');

// ٣) الافتراضي عربي (أي نداء قديم من غير لغة ما يتغيّرش)
assert.equal(thermalLabel('total'), 'الإجمالي', 'الافتراضي لازم يكون عربي');
ok('الافتراضي عربي');

// ٤) سطور أمر الشغل: عربي فيه التسميات العربية، إنجليزي مفيهوش حرف عربي غير بيانات العميل/الصنف
const order = {
  number: 7, date: '2026-12-27', stage: 'making',
  customer: { name: 'وليد عادل', phone: '01001234567' },
  lines: [{ name: 'شباك سحّاب 2 درفة', size: '200 × 120', count: 1, areaM2: 2.4, total: 7200 }],
  total: 7200, deposit: 3000, deliveryDate: '2026-12-30'
};
const arRows = workOrderRows(order, { workshop: { name: 'ورشتي' } }, 'ar').map((r) => r.text || '').join(' | ');
assert.ok(arRows.includes('أمر شغل 7'), 'أمر الشغل العربي: ' + arRows.slice(0, 80));
assert.ok(arRows.includes('المرحلة: تصنيع'), 'المرحلة العربي');
assert.ok(arRows.includes('الإجمالي') && arRows.includes('المقدم') && arRows.includes('الباقي'), 'تسميات المبالغ العربي');
ok('سطور أمر الشغل بالعربي زي الأول');

const enRows = workOrderRows(order, { workshop: { name: 'My workshop' } }, 'en');
const enText = enRows.map((r) => r.text || '').join(' | ');
for (const want of ['Work order 7', 'Stage: Making', 'Customer:', 'Total', 'Deposit', 'Due', 'Delivery: 30 December 2026', 'Area']) {
  assert.ok(enText.includes(want), 'ناقص في الإنجليزي: ' + want + ' — ' + enText.slice(0, 120));
}
// اللي بيفضل عربي هو بيانات المستخدم بس (اسم العميل واسم البند) — مش تسمية
const stripped = enText
  .replace('وليد عادل', '').replace('شباك سحّاب 2 درفة', '');
assert.ok(!AR.test(stripped), 'فضل حرف عربي في الورقة الإنجليزية: ' + (stripped.match(/[\u0600-\u06FF]+/g) || []).join(','));
ok('أمر الشغل الإنجليزي كله إنجليزي غير بيانات العميل والبند');

// ٥) التطبيق بيمرّر لغة المستند للورقتين
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/receiptCanvas\(minv, state\.settings, paperMm === 58 \? 384 : 576, paperLangInv\)/.test(app), 'الإيصال مش بياخد لغة المستند');
assert.ok(/workOrderPreview\(oPaper, state\.settings, \{ paperMm, lang: paperLang \}\)/.test(app), 'أمر الشغل مش بياخد لغة المستند');
assert.ok(/name: docItemName\(l, paperLangInv\)/.test(app), 'بنود الإيصال مش بتتترجم');
assert.ok(/name: docItemName\(l, paperLang\)/.test(app), 'بنود أمر الشغل مش بتتترجم');
assert.ok(/printThermal\(minv, state\.settings, \{ paperMm, lang: paperLangInv \}\)/.test(app), 'الطباعة الحرارية مش بتاخد اللغة');
ok('الشاشة بتمرّر لغة المستند للورقة الحرارية');

console.log(`${n} اختبار ناجح (الورقة الحرارية بلغة المستند)`);
