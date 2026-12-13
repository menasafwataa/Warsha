// أسعار الموردين في Excel: تصدير ملف .xlsx حقيقي، وقراءته تاني، وفحص كل صف قبل الحفظ
import assert from 'node:assert/strict';
import { supplierPriceRows, supplierPricesXlsx, readFirstSheet, validateSupplierPriceRows, unzip } from '../supplierxlsx.js';

let pass = 0;
const t = async (n, f) => { await f(); pass++; console.log('  ✓', n); };

const suppliers = [{ id: 's1', name: 'مورد أرخص' }, { id: 's2', name: 'مورد أغلى' }];
const profiles = { mac: { name: 'جامبو ١٠٠' }, slim: { name: 'سليم' } };
const prices = [
  { supplierId: 's1', profileSystem: 'mac', role: 'frame', pricePerBar: 800 },
  { supplierId: 's2', profileSystem: 'mac', role: 'frame', pricePerBar: 1000 },
  { supplierId: 's1', profileSystem: 'slim', role: 'sash', pricePerKg: 210 }
];

await t('ملف xlsx حقيقي (zip فيه ورقة وترويسة)', async () => {
  const bytes = supplierPricesXlsx({ suppliers, prices, profiles });
  assert.ok(bytes.length > 500);
  const files = await unzip(bytes);
  assert.ok(files.has('xl/worksheets/sheet1.xml'));
  assert.ok(files.has('[Content_Types].xml'));
});

await t('التصدير ثم القراءة تاني = نفس الصفوف', async () => {
  const bytes = supplierPricesXlsx({ suppliers, prices, profiles });
  const rows = await readFirstSheet(bytes);
  assert.equal(rows[0][0], 'المورد');
  assert.equal(rows.length, 4);
  assert.equal(rows[1][0], 'مورد أرخص');
  assert.equal(rows[1][1], 'جامبو ١٠٠');
  assert.equal(rows[1][2], 'حلق');
  assert.equal(Number(rows[1][3]), 800);
  assert.equal(Number(rows[3][4]), 210);
});

await t('الفحص: صفوف سليمة بتعدي', () => {
  const rows = supplierPriceRows({ suppliers, prices, profiles });
  const r = validateSupplierPriceRows(rows, { suppliers, profiles });
  assert.deepEqual(r.errors, []);
  assert.equal(r.ok.length, 3);
  assert.equal(r.ok[0].supplierId, 's1');
  assert.equal(r.ok[0].role, 'frame');
});

await t('مورد مش مسجّل: بيقول رقم الصف والسبب', () => {
  const rows = supplierPriceRows({ suppliers, prices, profiles });
  rows[1][0] = 'مورد وهمي';
  const r = validateSupplierPriceRows(rows, { suppliers, profiles });
  assert.equal(r.errors.length, 1);
  assert.equal(r.errors[0].row, 2);
  assert.ok(r.errors[0].message.includes('مورد وهمي'));
});

await t('سعر مش رقم: بيقول رقم الصف', () => {
  const rows = supplierPriceRows({ suppliers, prices, profiles });
  rows[2][3] = 'غالي';
  const r = validateSupplierPriceRows(rows, { suppliers, profiles });
  assert.equal(r.errors.length, 1);
  assert.equal(r.errors[0].row, 3);
  assert.ok(r.errors[0].message.includes('غالي'));
});

await t('سطر مفيهوش سعر خالص: مرفوض', () => {
  const rows = supplierPriceRows({ suppliers, prices, profiles });
  rows[1][3] = '';
  rows[1][4] = '';
  const r = validateSupplierPriceRows(rows, { suppliers, profiles });
  assert.equal(r.errors.length, 1);
  assert.equal(r.errors[0].row, 2);
});

await t('القطاع مش مسجّل: مرفوض برقم الصف', () => {
  const rows = supplierPriceRows({ suppliers, prices, profiles });
  rows[1][1] = 'قطاع مجهول';
  const r = validateSupplierPriceRows(rows, { suppliers, profiles });
  assert.equal(r.errors.length, 1);
  assert.ok(r.errors[0].message.includes('قطاع مجهول'));
});

await t('ملف فاضي أو ترويسة غلط: رسالة واضحة مش حفظ', () => {
  assert.equal(validateSupplierPriceRows([], { suppliers, profiles }).errors[0].message, 'الملف فاضي');
  const bad = validateSupplierPriceRows([['اسم', 'حاجة']], { suppliers, profiles });
  assert.ok(bad.errors[0].message.includes('الترويسة'));
});

await t('الصفوف الفاضية بتتخطى', () => {
  const rows = supplierPriceRows({ suppliers, prices, profiles });
  rows.push(['', '', '', '', '']);
  const r = validateSupplierPriceRows(rows, { suppliers, profiles });
  assert.deepEqual(r.errors, []);
  assert.equal(r.ok.length, 3);
});

console.log(`\n${pass} اختبار ناجح (أسعار الموردين Excel)`);
